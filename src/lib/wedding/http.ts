import { NextResponse } from "next/server";
import type { z } from "zod";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const noStore = { "cache-control": "no-store" };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status, headers: noStore });
}

export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "INVALID_INPUT", "Invalid request input");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "INVALID_INPUT", "Invalid request input");
  return parsed.data;
}

// Wraps a route handler so ApiError becomes a JSON response and unknown errors become 500.
export function route<A extends unknown[]>(handler: (request: Request, ...args: A) => Promise<Response>) {
  return async (request: Request, ...args: A): Promise<Response> => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json(
          { success: false, error: { code: error.code, message: error.message } },
          { status: error.status, headers: noStore },
        );
      }
      console.error("[wedding] unhandled error", error);
      return NextResponse.json(
        { success: false, error: { code: "INTERNAL", message: "Internal error" } },
        { status: 500, headers: noStore },
      );
    }
  };
}
