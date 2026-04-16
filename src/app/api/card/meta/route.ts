import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bin = searchParams.get('bin');

  if (!bin || bin.length !== 6) {
    return NextResponse.json({ error: "Invalid BIN format" }, { status: 400 });
  }

  await new Promise(resolve => setTimeout(resolve, 600));

  return NextResponse.json(
    { 
      upstream_error: "UPSTREAM_BIN_DATA_TIMEOUT", 
      message: "External bin-lookup.net enrichment service is currently unreachable.",
      fatal: false
    }, 
    { status: 503 }
  );
}
