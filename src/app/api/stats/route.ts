import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/db";
import MedicationLog from "@/models/MedicationLog";
import CaregiverAssignment from "@/models/CaregiverAssignment";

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

    if (targetPatientId && targetPatientId !== userId) {
      const isCaregiver = await CaregiverAssignment.findOne({
        patientId: targetPatientId,
        caregiverId: userId
      });

      if (!isCaregiver) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      queryPatientId = targetPatientId;
    }

    const logs = await MedicationLog.find({ patientId: queryPatientId }).sort({ scheduledTime: -1 });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentLogs = logs.filter(l => new Date(l.scheduledTime) >= sevenDaysAgo);

    const missedDoses = recentLogs.filter(l => l.status === "Missed" || l.status === "Skipped").length;
    
    // Compute simple streak: consecutive unique days backwards from now where status was "Taken" and no "Missed"/"Skipped" broke the chain
    let currentStreak = 0;
    const uniqueDays = new Set<string>();

    for (let log of logs) {
      if (log.status === "Taken") {
        uniqueDays.add(new Date(log.scheduledTime).toDateString());
      } else if (log.status === "Missed" || log.status === "Skipped") {
        break;
      }
    }
    currentStreak = uniqueDays.size;

    return NextResponse.json({ 
      success: true, 
      streak: currentStreak, 
      missedDoses,
      riskScore: missedDoses >= 3 ? "High" : missedDoses > 0 ? "Medium" : "Low" 
    });
  } catch (error: any) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
