import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Anna sent us this data:", body);

    // This is a temporary "fake" guard while we wait for Ali and Fitri
    return NextResponse.json({
      action: "CHALLENGE",
      riskScore: 0.9,
      challengeQuestion: "Security Check: What is your favorite football team?"
    });

  } catch (error) {
    return NextResponse.json({ error: "Bridge broken" }, { status: 500 });
  }
}