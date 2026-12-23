"use client";
export class ApiError extends Error {
  constructor(message: string, public status: number, public body: Record<string, unknown>) { super(message); }
}
/** Talks to the backend through /api and turns failures into one readable message. */
export async function call<T = unknown>(path: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
  let r: Response;
  try {
    r = await fetch("/api" + path, { method, signal, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError("No connection. Check your internet and try again.", 0, {});
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(j.message ?? "Something went wrong. Please try again.", r.status, j);
  return j as T;
}
