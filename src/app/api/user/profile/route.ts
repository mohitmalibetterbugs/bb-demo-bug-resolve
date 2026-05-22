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
    },
    preferences: {
      savedQuantities: {
        "1": 1, "2": 1, "3": 1, "4": 1, "5": 1,
        "6": 1, "7": 1, "8": 1, "9": 1, "10": 1,
        "11": 1, "12": 1
      }
    }
  }, { status: 200 });
}
