import { NextResponse } from 'next/server';

export async function GET() {
  // Artificial 4000ms delay to force the race condition.
  // By the time this resolves, a fast typist has already started filling the form.
  // The client uses setForm(prev => ({ ...prev, ...data.profile })) which blindly
  // clobbers whatever the user has typed with this stale default profile.
  await new Promise(resolve => setTimeout(resolve, 3800));

  return NextResponse.json({
    profile: {
      firstName: "Default",
      lastName: "User",
      email: "hello@betterbugs.io",
      address: "123 Legacy Street",
      city: "Old City",
      zip: "00000"
    }
  }, { status: 200 });
}
