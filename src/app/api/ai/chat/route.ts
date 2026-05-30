import { NextRequest, NextResponse } from "next/server";
import { ai, getLatestGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { message, medicationContext } = await req.json();

    const prompt = `You are MediGuard AI, a helpful and empathetic medical assistant. 
    The user is asking about their medication. 
    Context: ${medicationContext || "No specific medication provided yet."}
    
    User question: ${message}
    
    Please explain safely in simple language. Remind them to consult their doctor for professional medical advice.`;

    const modelName = await getLatestGeminiModel();

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });

    return NextResponse.json({ result: response.text });
  } catch (error: any) {
    console.error("Error in AI Chat:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
