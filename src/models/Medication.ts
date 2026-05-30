import mongoose, { Schema, Document } from "mongoose";

export interface IMedication extends Document {
  patientId: mongoose.Types.ObjectId;
  name: string;
  dosage: string;
  frequency: string;
  schedule: string[]; // e.g., ["08:00", "20:00"]
  startDate: Date;
  endDate?: Date;
  specialInstructions?: string;
  inventoryCount?: number;
  totalPrescribed?: number;
  status: "Active" | "Completed" | "Discontinued";
  createdAt: Date;
  updatedAt: Date;
  voiceReminderUrl?: string;
  pillProofEnabled?: boolean;
  pillDescription?: string; // e.g. "small round white tablet"
}

const MedicationSchema: Schema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    schedule: [{ type: String, required: true }],
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    specialInstructions: { type: String },
    inventoryCount: { type: Number },
    totalPrescribed: { type: Number },
    status: {
      type: String,
      enum: ["Active", "Completed", "Discontinued"],
      default: "Active",
    },
    voiceReminderUrl: { type: String },
    pillProofEnabled: { type: Boolean, default: false },
    pillDescription: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Medication || mongoose.model<IMedication>("Medication", MedicationSchema);
