import mongoose, { Schema, Document } from "mongoose";

export interface IAlert extends Document {
  patientId: mongoose.Types.ObjectId;
  alertType: "Missed Dose" | "Low Inventory" | "Emergency SOS" | "Dangerous Interaction" | "High Risk";
  message: string;
  status: "Active" | "Resolved";
  resolvedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema: Schema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    alertType: {
      type: String,
      enum: ["Missed Dose", "Low Inventory", "Emergency SOS", "Dangerous Interaction", "High Risk"],
      required: true,
    },
    message: { type: String, required: true },
    status: { type: String, enum: ["Active", "Resolved"], default: "Active" },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.Alert || mongoose.model<IAlert>("Alert", AlertSchema);
