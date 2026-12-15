import { createHash, randomUUID } from "node:crypto";
import { parseBuffer } from "music-metadata";
import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";
import { deleteObject, headObject, presignDownload, presignUpload, readBytes } from "./r2";

// MVP: MP3 is stored as uploaded (no re-encode, no malware scan).
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_SECONDS = 300;

export const trackKey = (id: string) => `music/${id}.mp3`;

type Status = "ACTIVE" | "ARCHIVED" | "BLOCKED";

// Validates the actual bytes: MP3 frame or ID3 header, MPEG Layer III codec, and duration.
export async function validateMp3(bytes: Buffer) {
  const hasId3 = bytes.subarray(0, 3).toString("ascii") === "ID3";
  const hasFrameSync = bytes.length > 1 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  if (!hasId3 && !hasFrameSync) throw new ApiError(422, "MUSIC_FORMAT", "The file is not a readable MP3");

  let meta;
  try {
    meta = await parseBuffer(bytes, { mimeType: "audio/mpeg", size: bytes.length }, { duration: true, skipCovers: true });
  } catch {
    throw new ApiError(422, "MUSIC_FORMAT", "The file is not a readable MP3");
  }
  const codec = meta.format.codec ?? "";
  if (!codec.startsWith("MPEG") || !codec.includes("Layer 3")) {
    throw new ApiError(422, "MUSIC_FORMAT", "The file is not a readable MP3");
  }
  const duration = meta.format.duration ?? 0;
  if (duration <= 0) throw new ApiError(422, "MUSIC_DECODE", "MP3 audio could not be read");
  if (duration > MAX_SECONDS) throw new ApiError(422, "MUSIC_DURATION", "MP3 must be at most five minutes");
}

// Step 1: admin reserves a track and receives a presigned PUT to R2.
export async function reserveTrack(title: string, license: string, sizeBytes: number) {
  if (sizeBytes < 1 || sizeBytes > MAX_BYTES) throw new ApiError(413, "MEDIA_TOO_LARGE", "MP3 must be at most 5 MB");
  const id = randomUUID();
  await prisma.wedMusicTrack.create({
    data: { id, title, license, uploadHash: "0".repeat(64), storageKey: trackKey(id), status: "PENDING" },
  });
  const uploadUrl = await presignUpload(trackKey(id), "audio/mpeg", sizeBytes);
  return { id, uploadUrl, expiresIn: 900 };
}

// Step 2: after the PUT, validate the stored bytes and move the track to DRAFT.
export async function confirmTrack(id: string) {
  const track = await prisma.wedMusicTrack.findUnique({ where: { id } });
  if (!track) throw new ApiError(404, "MUSIC_NOT_FOUND", "Track was not found");
  if (track.status !== "PENDING") return track;

  const key = trackKey(id);
  const head = await headObject(key).catch(() => {
    throw new ApiError(409, "UPLOAD_MISSING", "Upload was not received");
  });
  if (head.size < 1 || head.size > MAX_BYTES) throw new ApiError(413, "MEDIA_TOO_LARGE", "MP3 must be at most 5 MB");

  const bytes = await readBytes(key);
  try {
    await validateMp3(bytes);
  } catch (error) {
    await prisma.wedMusicTrack.update({ where: { id }, data: { status: "REJECTED" } });
    await deleteObject(key).catch(() => undefined);
    throw error;
  }
  const hash = createHash("sha256").update(bytes).digest("hex");
  return prisma.wedMusicTrack.update({ where: { id }, data: { status: "DRAFT", uploadHash: hash } });
}

// Admin moves a track between states. ARCHIVED stops new selection; BLOCKED stops playback.
export async function setTrackStatus(id: string, next: Status) {
  const track = await prisma.wedMusicTrack.findUnique({ where: { id }, select: { status: true, demos: { select: { themeId: true } } } });
  if (!track) throw new ApiError(404, "MUSIC_NOT_FOUND", "Track was not found");
  if (track.status === "PENDING" || track.status === "REJECTED") {
    throw new ApiError(409, "MUSIC_STATE", "Track is not ready");
  }
  if (next === "ARCHIVED" && track.demos.length > 0) {
    throw new ApiError(409, "MUSIC_IN_USE", "Remove the track from demo themes before archiving");
  }
  return prisma.wedMusicTrack.update({ where: { id }, data: { status: next } });
}

export function listTracks() {
  return prisma.wedMusicTrack.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, license: true, status: true, createdAt: true } });
}

export function activeCatalog() {
  return prisma.wedMusicTrack.findMany({
    where: { status: "ACTIVE" }, orderBy: { title: "asc" }, select: { id: true, title: true },
  });
}

// Playback: ACTIVE and ARCHIVED tracks play (live invitations keep their music); BLOCKED does not.
export async function playbackUrl(id: string) {
  const track = await prisma.wedMusicTrack.findUnique({ where: { id }, select: { status: true, storageKey: true } });
  if (!track || !track.storageKey || (track.status !== "ACTIVE" && track.status !== "ARCHIVED")) {
    throw new ApiError(404, "MUSIC_NOT_FOUND", "Track was not found");
  }
  return presignDownload(track.storageKey);
}
