import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";
import { copyObject, deleteObject, headObject, presignDownload, presignUpload, readBytes, writeBytes } from "./r2";

const PHOTO_LIMIT = 5 * 1024 * 1024;
const VIDEO_LIMIT = 50 * 1024 * 1024;
const PHOTO_QUOTA = 13;
const VIDEO_QUOTA = 1;

type ContentType = "image/jpeg" | "image/png" | "image/webp" | "video/mp4";
const ALLOWED: ContentType[] = ["image/jpeg", "image/png", "image/webp", "video/mp4"];

export const keysFor = (orderId: string, id: string) => {
  const base = `orders/${orderId}/${id}`;
  return {
    staging: `staging/${base}`,
    original: `${base}/original`,
    webp: `${base}/photo.webp`,
    og: `${base}/og.jpg`,
    video: `${base}/video.mp4`,
  };
};

// Magic-byte check so the declared Content-Type cannot be spoofed.
export function sniff(head: Buffer): ContentType | null {
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head.length >= 8 && head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (head.length >= 12 && head.subarray(0, 4).toString("ascii") === "RIFF" && head.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (head.length >= 12 && head.subarray(4, 8).toString("ascii") === "ftyp") return "video/mp4";
  return null;
}

// Order must belong to the customer and still be editable (ASSIGNED, invitation not LIVE/EXPIRED).
async function assertEditableOrder(customerId: string, orderId: string) {
  const order = await prisma.wedOrder.findUnique({
    where: { id: orderId },
    select: { customerId: true, status: true, invitation: { select: { status: true } } },
  });
  if (!order || order.customerId !== customerId) throw new ApiError(404, "ORDER_NOT_FOUND", "Order was not found");
  if (order.status !== "ASSIGNED" || order.invitation?.status === "LIVE") {
    throw new ApiError(409, "MEDIA_LOCKED", "Media cannot be changed after the invitation is published");
  }
  await prisma.wedMediaOrder.upsert({ where: { id: orderId }, update: {}, create: { id: orderId } });
}

export async function listMedia(customerId: string, orderId: string) {
  const order = await prisma.wedOrder.findUnique({ where: { id: orderId }, select: { customerId: true } });
  if (!order || order.customerId !== customerId) throw new ApiError(404, "ORDER_NOT_FOUND", "Order was not found");
  const assets = await prisma.wedMediaAsset.findMany({
    where: { orderId, status: { in: ["PENDING", "ATTACHED"] } },
    orderBy: { createdAt: "asc" },
  });
  return assets.map((asset) => ({
    id: asset.id,
    kind: asset.kind,
    status: asset.status,
    contentType: asset.contentType,
    sizeBytes: asset.sizeBytes,
    processed: asset.processedAt !== null,
  }));
}

export async function reserveUpload(customerId: string, orderId: string, contentType: string, sizeBytes: number) {
  if (!ALLOWED.includes(contentType as ContentType)) throw new ApiError(400, "UNSUPPORTED_TYPE", "File type is not supported");
  const kind = contentType === "video/mp4" ? "VIDEO" : "PHOTO";
  if (sizeBytes < 1 || sizeBytes > (kind === "VIDEO" ? VIDEO_LIMIT : PHOTO_LIMIT)) {
    throw new ApiError(413, "MEDIA_TOO_LARGE", "Upload exceeds the limit for this media type");
  }
  await assertEditableOrder(customerId, orderId);

  return prisma.$transaction(async (tx) => {
    // Lock the order's media row so concurrent reservations cannot exceed the quota.
    await tx.$queryRaw`SELECT id FROM "wed_media_order" WHERE id = ${orderId}::uuid FOR UPDATE`;
    const used = await tx.wedMediaAsset.count({
      where: { orderId, kind, status: { in: ["PENDING", "ATTACHED"] } },
    });
    const quota = kind === "VIDEO" ? VIDEO_QUOTA : PHOTO_QUOTA;
    if (used >= quota) throw new ApiError(409, "MEDIA_QUOTA_EXCEEDED", "Order media quota has been reached");

    const id = randomUUID();
    const asset = await tx.wedMediaAsset.create({
      data: { id, orderId, kind, contentType, sizeBytes, status: "PENDING" },
    });
    const url = await presignUpload(keysFor(orderId, id).staging, contentType, sizeBytes);
    return { id: asset.id, kind, uploadUrl: url, expiresIn: 900 };
  });
}

export async function confirmUpload(customerId: string, orderId: string, id: string) {
  await assertEditableOrder(customerId, orderId);
  const asset = await prisma.wedMediaAsset.findFirst({ where: { id, orderId } });
  if (!asset || asset.status === "ORPHANED") throw new ApiError(404, "MEDIA_NOT_FOUND", "Media was not found");
  if (asset.status !== "PENDING") return asset;
  if (asset.createdAt.getTime() < Date.now() - 24 * 60 * 60 * 1000) {
    throw new ApiError(410, "UPLOAD_EXPIRED", "Upload reservation has expired");
  }

  const keys = keysFor(orderId, id);
  const staged = await headObject(keys.staging).catch(() => {
    throw new ApiError(409, "UPLOAD_MISSING", "Upload was not received");
  });
  if (staged.size !== asset.sizeBytes) throw new ApiError(400, "SIZE_MISMATCH", "Uploaded size does not match");

  // Validate the first bytes of the real file, not the declared type.
  const head = await readBytes(keys.staging, "bytes=0-31");
  const detected = sniff(head);
  if (!detected || detected !== asset.contentType) {
    throw new ApiError(400, "INVALID_FILE", "File content does not match its type");
  }

  await copyObject(keys.staging, keys.original, asset.contentType);
  await deleteObject(keys.staging).catch(() => undefined);
  const updated = await prisma.wedMediaAsset.update({ where: { id }, data: { status: "ATTACHED" } });

  // Process in the background; the cron route retries anything that did not finish.
  await prisma.wedJob.create({ data: { type: "process-media", payload: { assetId: id } } });
  after(() => processMediaAsset(id).catch((error) => console.error("[wedding] media processing", id, error)));
  return updated;
}

export async function processMediaAsset(assetId: string) {
  const asset = await prisma.wedMediaAsset.findUnique({ where: { id: assetId } });
  if (!asset || asset.processedAt || asset.status !== "ATTACHED") return;
  const keys = keysFor(asset.orderId, asset.id);

  if (asset.kind === "PHOTO") {
    const original = await readBytes(keys.original);
    const webp = await sharp(original, { failOn: "error" }).rotate().resize({ width: 2000, withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer();
    const og = await sharp(original, { failOn: "error" }).rotate().resize(1200, 630, { fit: "cover" })
      .jpeg({ quality: 85 }).toBuffer();
    await writeBytes(keys.webp, webp, "image/webp");
    await writeBytes(keys.og, og, "image/jpeg");
  } else {
    // Videos are stored as-is (no transcode on Vercel).
    await copyObject(keys.original, keys.video, "video/mp4");
  }
  await prisma.wedMediaAsset.update({ where: { id: assetId }, data: { processedAt: new Date() } });
  await prisma.wedJob.deleteMany({ where: { type: "process-media", payload: { path: ["assetId"], equals: assetId } } });
}

// Cron: picks up unfinished media jobs with row locks so overlapping runs do not collide.
export async function runMediaJobs(limit = 5) {
  const jobs = await prisma.$queryRaw<{ id: string; payload: { assetId: string }; attempts: number }[]>`
    UPDATE "wed_job" SET "lockedUntil" = now() + interval '5 minutes', attempts = attempts + 1
    WHERE id IN (
      SELECT id FROM "wed_job"
      WHERE type = 'process-media' AND "runAt" <= now() AND ("lockedUntil" IS NULL OR "lockedUntil" < now())
      ORDER BY "runAt" LIMIT ${limit} FOR UPDATE SKIP LOCKED
    )
    RETURNING id, payload, attempts`;
  let done = 0;
  for (const job of jobs) {
    try {
      await processMediaAsset(job.payload.assetId);
      done += 1;
    } catch (error) {
      const backoffMs = Math.min(2 ** job.attempts * 60_000, 60 * 60_000);
      await prisma.wedJob.update({
        where: { id: job.id },
        data: { runAt: new Date(Date.now() + backoffMs), lockedUntil: null, lastError: String(error).slice(0, 500) },
      });
    }
  }
  return { picked: jobs.length, done };
}

export async function downloadUrl(customerId: string, orderId: string, id: string) {
  const order = await prisma.wedOrder.findUnique({ where: { id: orderId }, select: { customerId: true } });
  if (!order || order.customerId !== customerId) throw new ApiError(404, "ORDER_NOT_FOUND", "Order was not found");
  const asset = await prisma.wedMediaAsset.findFirst({ where: { id, orderId, status: "ATTACHED" } });
  if (!asset) throw new ApiError(404, "MEDIA_NOT_FOUND", "Media was not found");
  if (!asset.processedAt) throw new ApiError(503, "MEDIA_PROCESSING", "Media is still being processed");
  const keys = keysFor(orderId, id);
  return presignDownload(asset.kind === "PHOTO" ? keys.webp : keys.video);
}

// Public read for a LIVE invitation: resolves a media id of that invitation to a short-lived URL.
export async function publicMediaUrl(slug: string, id: string) {
  const invitation = await prisma.wedInvitation.findUnique({ where: { slug }, select: { orderId: true, status: true } });
  if (!invitation || invitation.status !== "LIVE") throw new ApiError(404, "MEDIA_NOT_FOUND", "Media was not found");
  const asset = await prisma.wedMediaAsset.findFirst({ where: { id, orderId: invitation.orderId, status: "ATTACHED" } });
  if (!asset || !asset.processedAt) throw new ApiError(404, "MEDIA_NOT_FOUND", "Media was not found");
  const keys = keysFor(invitation.orderId, id);
  return presignDownload(asset.kind === "PHOTO" ? keys.webp : keys.video);
}
