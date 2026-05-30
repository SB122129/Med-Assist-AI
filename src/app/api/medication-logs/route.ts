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
    const { medicationId, status } = body;

    if (!medicationId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    const log = await MedicationLog.create({
      patientId,
      medicationId,
      scheduledTime: new Date(),
      takenTime: status === "Taken" ? new Date() : undefined,
      status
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
