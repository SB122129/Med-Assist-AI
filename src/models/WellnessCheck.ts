import mongoose, { Schema, Document } from "mongoose";

export interface IWellnessCheck extends Document {
  patientId: mongoose.Types.ObjectId;
  date: Date;
  mood: "Excellent" | "Good" | "Average" | "Poor" | "Terrible";
  symptoms: string[];
  sleepQuality: "Excellent" | "Good" | "Average" | "Poor" | "Terrible";
  sideEffects?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WellnessCheckSchema: Schema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true, default: Date.now },
    mood: {
      type: String,
      enum: ["Excellent", "Good", "Average", "Poor", "Terrible"],
      required: true,
    },
    symptoms: [{ type: String }],
    sleepQuality: {
      type: String,
      enum: ["Excellent", "Good", "Average", "Poor", "Terrible"],
      required: true,
    },
    sideEffects: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.WellnessCheck || mongoose.model<IWellnessCheck>("WellnessCheck", WellnessCheckSchema);
