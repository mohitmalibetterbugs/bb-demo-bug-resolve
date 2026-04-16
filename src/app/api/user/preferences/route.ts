import { NextResponse } from "next/server";

export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, 280));

  return NextResponse.json(
    {
      error: "Preference service temporarily unavailable",
      code: "PREF_SERVICE_DOWN",
      retry_after_ms: 150,
    },
    { status: 503 }
  );
}
