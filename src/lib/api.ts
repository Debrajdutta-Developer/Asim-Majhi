import { NextResponse } from "next/server";
import { z } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function parseBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
): Promise<z.infer<T> | NextResponse> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail("Request body must be valid JSON");
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    return fail(
      result.error.issues[0]?.message ?? "Validation failed",
      422,
      result.error.flatten().fieldErrors,
    );
  }
  return result.data;
}

export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error("[api]", error);
      return fail("The server could not complete that request. Try again.", 500);
    }
  };
}
