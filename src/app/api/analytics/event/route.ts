import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, sortBy, page } = body;

    const delay = Math.floor(Math.random() * 1800) + 100;
    await new Promise((resolve) => setTimeout(resolve, delay));

    const trendingIds = [1, 3, 6, 8, 10]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    return NextResponse.json({
      recorded: true,
      eventId: `EVT-${Date.now().toString(36).toUpperCase()}`,
      resolvedAfterMs: delay,
      trendingIds,
      context: { category, sortBy, page },
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
