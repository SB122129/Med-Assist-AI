import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  role: "Patient" | "Family Member" | "Caregiver" | "Healthcare Provider" | "Administrator";
  DOB?: Date;
  emergencyContact?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String }, // Can be empty if using Google OAuth
    role: {
      type: String,
      enum: ["Patient", "Family Member", "Caregiver", "Healthcare Provider", "Administrator"],
      required: true,
      default: "Patient",
    },
    DOB: { type: Date },
    emergencyContact: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
