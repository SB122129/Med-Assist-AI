import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/db";
import Medication from "@/models/Medication";
import CaregiverAssignment from "@/models/CaregiverAssignment";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    console.log("Session in API:", session);
    
    if (!session || !(session.user as any).id) {
      console.log("Unauthorized request. Session:", session);
      return NextResponse.json({ error: "Unauthorized. Please log in again." }, { status: 401 });
    }

    const patientId = (session.user as any).id;
    const body = await req.json();
    console.log("Received medications payload:", body);
    
    const { medications } = body;

    if (!medications || !Array.isArray(medications)) {
      return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
    }

    await connectToDatabase();
    console.log("Connected to MongoDB successfully for saving.");

    const savedMedications = await Promise.all(
      medications.map(async (med) => {
        // Handle duplication/re-prescription: Archive any existing active medication with the same name
        await Medication.updateMany(
          { patientId, name: med.name, status: "Active" },
          { $set: { status: "Completed", updatedAt: new Date() } }
        );

        return await Medication.create({
          patientId,
          name: med.name || "Unknown Medication",
          dosage: med.dosage || "Unknown Dosage",
          frequency: med.frequency || "As prescribed",
          schedule: ["08:00"], // Default 8 AM schedule, user can edit later
          startDate: med.startDate ? new Date(med.startDate) : new Date(),
          endDate: med.endDate ? new Date(med.endDate) : undefined,
          specialInstructions: med.instructions || "",
          inventoryCount: 30, // Mock initial inventory
          totalPrescribed: 30,
          status: "Active",
          pillProofEnabled: med.pillProofEnabled,
          pillDescription: med.pillDescription,
          voiceReminderUrl: med.voiceReminderUrl,
        });
      })
    );

    console.log("Saved medications count:", savedMedications.length);
    return NextResponse.json({ success: true, count: savedMedications.length });
  } catch (error: any) {
    console.error("Error saving medications:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(req.url);
    const targetPatientId = searchParams.get("patientId");

    await connectToDatabase();

    let queryPatientId = userId;

    // If a target patient ID is provided, check if the requester is an authorized caregiver
    if (targetPatientId && targetPatientId !== userId) {
      const isCaregiver = await CaregiverAssignment.findOne({
        patientId: targetPatientId,
        caregiverId: userId
      });

      if (!isCaregiver) {
        return NextResponse.json({ error: "Forbidden: You are not a caregiver for this patient." }, { status: 403 });
      }
      queryPatientId = targetPatientId;
    }

    // Fetch medications belonging to the target patient
    const medications = await Medication.find({ patientId: queryPatientId }).sort({ status: 1, createdAt: -1 });

    return NextResponse.json({ success: true, medications });
  } catch (error: any) {
    console.error("Error fetching medications:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// CRUD Operations: Allow users to edit mutable fields
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const patientId = (session.user as any).id;
    const body = await req.json();
    const { id, updates } = body; // fields allowed: inventoryCount, schedule, endDate, status, specialInstructions

    if (!id || !updates) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    const allowedUpdates = {
      inventoryCount: updates.inventoryCount,
      schedule: updates.schedule,
      endDate: updates.endDate,
      status: updates.status,
      specialInstructions: updates.specialInstructions,
      pillProofEnabled: updates.pillProofEnabled,
      pillDescription: updates.pillDescription,
      voiceReminderUrl: updates.voiceReminderUrl,
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(key => allowedUpdates[key as keyof typeof allowedUpdates] === undefined && delete allowedUpdates[key as keyof typeof allowedUpdates]);

    const updatedMedication = await Medication.findOneAndUpdate(
      { _id: id, patientId }, // Ensure patient owns the medication
      { $set: allowedUpdates },
      { new: true }
    );

    if (!updatedMedication) {
      return NextResponse.json({ error: "Medication not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, medication: updatedMedication });
  } catch (error: any) {
    console.error("Error updating medication:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
