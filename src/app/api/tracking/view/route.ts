import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    
    if (typeof body.productId !== "number") {
      return NextResponse.json(
        { 
          code: "VALIDATION_ERROR", 
          message: "Type mismatch on field 'productId'. Expected integer, received string.",
          receivedSchema: {
            productId: typeof body.productId,
            sessionId: typeof body.sessionId,
            ts: typeof body.ts
          }
        }, 
        { status: 422 }
      );
    }

    return NextResponse.json({ success: true, trackingId: `TRK-${Date.now()}` }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
