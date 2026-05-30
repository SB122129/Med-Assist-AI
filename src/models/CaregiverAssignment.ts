import mongoose, { Schema, Document } from "mongoose";

export interface ICaregiverAssignment extends Document {
  caregiverId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  relationship: string;
  accessLevel: "Read-Only" | "Full Access";
  createdAt: Date;
  updatedAt: Date;
}

const CaregiverAssignmentSchema: Schema = new Schema(
  {
    caregiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    patientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    relationship: { type: String, required: true },
    accessLevel: {
      type: String,
      enum: ["Read-Only", "Full Access"],
      default: "Read-Only",
    },
  },
  { timestamps: true }
);

// Ensure a unique assignment per caregiver-patient pair
CaregiverAssignmentSchema.index({ caregiverId: 1, patientId: 1 }, { unique: true });

export default mongoose.models.CaregiverAssignment || mongoose.model<ICaregiverAssignment>("CaregiverAssignment", CaregiverAssignmentSchema);
