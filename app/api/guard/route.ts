import { NextResponse } from 'next/server';
import { runNexusGuard } from './genkit-agent';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. THE SHIELD: Input Validation
    // This stops bad data from Anna's UI before it even reaches the AI
    if (!body.amount || body.amount <= 0) {
      return NextResponse.json({ error: "Invalid transaction amount" }, { status: 400 });
    }
    if (!body.recipient_name) {
      return NextResponse.json({ error: "Missing recipient name" }, { status: 400 });
    }

    // 2. THE MEMORY: Fitri's Database 
    // We leave this empty array until she finishes the Supabase tables
    // Example: const { data } = await supabase.from('blacklist').eq('name', body.recipient_name);
    const recipient_flags: string[] = []; 

    // 3. ASSEMBLE THE EVIDENCE
    // We clean up the data so the AI gets a perfect package
    const transactionData = {
      amount: body.amount,
      recipient_name: body.recipient_name,
      recipient_account: body.recipient_account || "Unknown",
      user_note: body.user_note || "No note provided",
      recipient_flags: recipient_flags 
    };

    // 4. CALL THE BRAIN
    const verdict = await runNexusGuard(transactionData);

    // 5. SEND BACK TO ANNA
    return NextResponse.json(verdict);

  } catch (error) {
    // If the AI fails (like the API key error), we fail gracefully
    console.error("Nexus-Guard Error:", error);
    return NextResponse.json(
      { error: "Security engine temporarily unavailable" }, 
      { status: 500 }
    );
  }
}