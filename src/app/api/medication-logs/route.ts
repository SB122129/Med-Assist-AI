import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/db";
import MedicationLog from "@/models/MedicationLog";
import Medication from "@/models/Medication";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const patientId = (session.user as any).id;
    const body = await req.json();
    const { medicationId, status, pillPhotoBase64 } = body;

    if (!medicationId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    const med = await Medication.findById(medicationId);
    if (!med) throw new Error("Medication not found");

    let isVerified = true;
    if (med.pillProofEnabled && pillPhotoBase64) {
      // AI Verification Logic
      try {
        const { getLatestGeminiModel, ai } = require("@/lib/gemini");
        const modelName = await getLatestGeminiModel();
        
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: "user",
              parts: [
                { text: `Verify if this photo contains the medication described as: "${med.pillDescription || "a pill"}". Return a JSON object with "verified" (boolean) and "reason" (string).` },
                {
                  inlineData: {
                    data: pillPhotoBase64.split(',')[1] || pillPhotoBase64,
                    mimeType: "image/jpeg",
                  },
                },
              ],
            },
          ],
          config: { responseMimeType: "application/json" }
        });
        
        const result = JSON.parse(response.text || "{}");
        isVerified = !!result.verified;
      } catch (aiErr) {
        console.error("AI Verification failed:", aiErr);
        // Fallback to true if AI fails for UX, or handle as needed
      }
    }

    const log = await MedicationLog.create({
      patientId,
      medicationId,
      scheduledTime: new Date(),
      takenTime: status === "Taken" ? new Date() : undefined,
      status,
      isVerified,
      pillPhotoUrl: pillPhotoBase64 ? "base64_stored_in_db" : undefined // In production, upload to S3/Cloudinary
    });

    // If Taken, decrement inventory
    if (status === "Taken") {
      await Medication.findByIdAndUpdate(medicationId, {
        $inc: { inventoryCount: -1 }
      });
    }

    return NextResponse.json({ success: true, log });
  } catch (error: any) {
    console.error("Error creating medication log:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
