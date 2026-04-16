import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, action } = body;

    if (!productId || !action) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    await new Promise((resolve) => setTimeout(resolve, 300));

    return new Response("Sync complete. Wishlist updated.", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });

  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
