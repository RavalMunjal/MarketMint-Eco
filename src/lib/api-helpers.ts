import { NextResponse } from "next/server";

export async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data: unknown = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      ),
    };
  }
}

export function parsePositiveNumberParam(
  value: string | null
): number | undefined {
  if (value === null || value.trim() === "") {
    return undefined;
  }
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    return undefined;
  }
  return num;
}
