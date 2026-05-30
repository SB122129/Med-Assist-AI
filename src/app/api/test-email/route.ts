import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { to, subject, message } = await req.json();

    if (!to || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const success = await sendEmail({
      to,
      subject,
      text: message,
      html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
               <h2 style="color: #2563eb;">MediGuard AI Alert</h2>
               <p style="font-size: 16px;">${message}</p>
             </div>`,
    });

    if (success) {
      return NextResponse.json({ success: true, message: "Email sent successfully" });
    } else {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Email API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
