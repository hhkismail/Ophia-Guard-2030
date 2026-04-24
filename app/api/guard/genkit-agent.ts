import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the lightweight SDK directly
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function runNexusGuard(transactionData: any) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("API Key is missing!");
  }

  // Set up Ali's exact model and prompt
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: `You are Nexus-Guard, an autonomous financial security agent for Malaysian users.
    You will receive a transaction object with: amount, recipient_name, recipient_account, user_note, and recipient_flags.
    
    Your job:
    1. Compare the user's stated purpose vs. the recipient's profile.
    2. Generate a risk_score from 0-100.
    3. If risk_score > 60, generate a single, specific challenge_question in plain English.
    
    ALWAYS respond in this exact JSON format and nothing else:
    {
      "risk_score": number,
      "action": "pass" or "challenge",
      "reason": "string",
      "challenge_question": "string"
    }`
  });

  const prompt = `Analyze this transaction: ${JSON.stringify(transactionData)}`;
  
  // Call the AI directly
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  
  // Clean the response just in case Gemini adds ```json to the output
  const cleanText = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
  
  return JSON.parse(cleanText);
}