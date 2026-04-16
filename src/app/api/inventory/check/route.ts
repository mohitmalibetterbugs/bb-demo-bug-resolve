import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sku = searchParams.get('sku');
  const qty = parseInt(searchParams.get('qty') || "0");

  if (!sku) {
    return NextResponse.json({ error: "SKU parameter missing" }, { status: 400 });
  }

  await new Promise(resolve => setTimeout(resolve, 400));

  if (sku === "SKU-3") {
    return NextResponse.json(
      { 
        status: "NOT_FOUND",
        message: "Item missing from distribution center manifest. Catalog un-sync detected.",
        sku
      }, 
      { status: 404 }
    );
  }

  if (qty > 10) {
    return NextResponse.json(
      { 
        status: "CONFLICT",
        message: "Requested quantity exceeds available on-hand stock limit."
      }, 
      { status: 409 }
    );
  }

  return NextResponse.json(
    { 
      status: "VERIFIED",
      stockAvailable: true,
      sku,
      lockedQty: qty
    }, 
    { status: 200 }
  );
}
