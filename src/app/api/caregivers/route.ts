import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/db";
import CaregiverAssignment from "@/models/CaregiverAssignment";
import User from "@/models/User";
import { sendEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    await connectToDatabase();

    const asPatient = await CaregiverAssignment.find({ patientId: userId }).populate("caregiverId", "name email role emergencyContact createdAt");
    const asCaregiver = await CaregiverAssignment.find({ caregiverId: userId }).populate("patientId", "name email role emergencyContact createdAt");

    return NextResponse.json({ success: true, asPatient, asCaregiver });
  } catch (error: any) {
    console.error("Error fetching caregivers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const patientId = (session.user as any).id;
    const patientName = session.user?.name || "A patient";
    const { email, relationship } = await req.json();

    if (!email || !relationship) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    // Check if the user trying to be invited is actually the patient themself
    if (session.user?.email === email) {
      return NextResponse.json({ error: "You cannot assign yourself as a caregiver." }, { status: 400 });
    }

    // Find or create caregiver user stub
    let caregiver = await User.findOne({ email });
    if (!caregiver) {
      caregiver = await User.create({
        name: "Pending Caregiver",
        email,
        role: "Caregiver"
      });
    }

    // Check if assignment already exists
    const existing = await CaregiverAssignment.findOne({ patientId, caregiverId: caregiver._id });
    if (existing) {
      return NextResponse.json({ error: "This caregiver is already assigned to you." }, { status: 400 });
    }

    const assignment = await CaregiverAssignment.create({
      patientId,
      caregiverId: caregiver._id,
      relationship,
      accessLevel: "Read-Only" // Future proofing
    });

    // Send the email invite
    await sendEmail({
      to: email,
      subject: "You have been invited to MediGuard AI",
      text: `${patientName} has invited you to be their caregiver on MediGuard AI. Log in to view their medication adherence.`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
          <h2 style="color: #059669;">MediGuard AI Invite</h2>
          <p><strong>${patientName}</strong> has assigned you as their Caregiver (${relationship}).</p>
          <p>Please log in using this email address to access their dashboard and monitor their medication adherence in real-time.</p>
          <a href="${process.env.NEXTAUTH_URL}/login" style="display: inline-block; padding: 10px 20px; background-color: #059669; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 10px;">Log in to MediGuard AI</a>
        </div>
      `
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error: any) {
    console.error("Error adding caregiver:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
