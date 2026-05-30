import { NextRequest, NextResponse } from "next/server";
import { ai, getLatestGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { medications } = await req.json();

    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return NextResponse.json({ error: "Please provide a list of medications." }, { status: 400 });
    }

    const prompt = `Analyze the following list of medications for potential drug interactions, duplicate medications, or dangerous combinations.
    Medications: ${medications.join(", ")}
    
    Please return a JSON response with the following structure:
    {
      "safe": boolean,
      "interactions": [
        {
          "drugs": ["drug1", "drug2"],
          "severity": "Low" | "Medium" | "High",
          "description": "Description of the interaction"
        }
      ],
      "recommendation": "General advice"
    }`;

    const modelName = await getLatestGeminiModel();

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return NextResponse.json({ result: JSON.parse(response.text || "{}") });
  } catch (error: any) {
    console.error("Error in AI Interaction Checker:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
