import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code')?.toUpperCase();

  const VALID_COUPONS = ['SAVE10', 'SAVE20', 'HALFOFF'];

  if (!code || !VALID_COUPONS.includes(code)) {
    return NextResponse.json({ valid: false }, { status: 400 });
  }

  const delay = code === 'HALFOFF' ? 4000 : 200;

  await new Promise(resolve => setTimeout(resolve, delay));

  return NextResponse.json({ valid: true, code }, { status: 200 });
}
