import { NextRequest, NextResponse } from "next/server";
import { ai, getLatestGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File;

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const modelName = await getLatestGeminiModel();

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          role: "user",
          parts: [
            { text: "Extract ALL the medication details from this image. Please return a JSON array of objects. Each object must have exactly these keys: 'name', 'dosage', 'frequency', 'instructions', 'warnings'. Do not return markdown, just the raw JSON array." },
            {
              inlineData: {
                data: buffer.toString("base64"),
                mimeType: image.type,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    let jsonStr = response.text || "[]";
    // Safely parse JSON in case Gemini wraps it in markdown code blocks despite the config
    jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();

    let parsed = JSON.parse(jsonStr);
    
    // Ensure we always return an array for the UI to map over
    if (!Array.isArray(parsed)) {
      parsed = [parsed];
    }

    return NextResponse.json({ result: parsed });
  } catch (error: any) {
    console.error("Error in AI Scanner:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
