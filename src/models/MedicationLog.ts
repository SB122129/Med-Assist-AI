import mongoose, { Schema, Document } from "mongoose";

export interface IMedicationLog extends Document {
  medicationId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  scheduledTime: Date;
  takenTime?: Date;
  status: "Taken" | "Skipped" | "Snoozed" | "Missed";
  snoozeDuration?: number; // in minutes
  reasonForSkipping?: string;
  notes?: string;
  location?: string;
  pillPhotoUrl?: string;
  isVerified?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MedicationLogSchema: Schema = new Schema(
  {
    medicationId: { type: Schema.Types.ObjectId, ref: "Medication", required: true },
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    scheduledTime: { type: Date, required: true },
    takenTime: { type: Date },
    status: {
      type: String,
      enum: ["Taken", "Skipped", "Snoozed", "Missed"],
      required: true,
    },
    snoozeDuration: { type: Number },
    reasonForSkipping: { type: String },
    notes: { type: String },
    location: { type: String },
    pillPhotoUrl: { type: String },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.MedicationLog || mongoose.model<IMedicationLog>("MedicationLog", MedicationLogSchema);
