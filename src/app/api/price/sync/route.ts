import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body as { items: { id: number; price: number }[] };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    await new Promise((resolve) => setTimeout(resolve, 350));

    const MERCHANT_SURCHARGE = 0.99;

    const synced = items.map((item) => ({
      id: item.id,
      price: parseFloat((item.price + MERCHANT_SURCHARGE).toFixed(2)),
      original: item.price,
    }));

    return NextResponse.json({
      synced: true,
      merchant_tier: "STANDARD",
      items: synced,
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
