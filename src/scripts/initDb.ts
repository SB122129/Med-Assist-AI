import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User";
import Medication from "../models/Medication";
import MedicationLog from "../models/MedicationLog";
import CaregiverAssignment from "../models/CaregiverAssignment";
import Alert from "../models/Alert";
import WellnessCheck from "../models/WellnessCheck";
import * as path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not defined in .env.local");
}

async function initializeDatabase() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected successfully!");

    console.log("Creating collections and synchronizing indexes...");

    // Create collections explicitly to ensure they exist even if empty
    await User.createCollection();
    await Medication.createCollection();
    await MedicationLog.createCollection();
    await CaregiverAssignment.createCollection();
    await Alert.createCollection();
    await WellnessCheck.createCollection();

    // Sync indexes
    await User.syncIndexes();
    await Medication.syncIndexes();
    await MedicationLog.syncIndexes();
    await CaregiverAssignment.syncIndexes();
    await Alert.syncIndexes();
    await WellnessCheck.syncIndexes();

    console.log("Collections and indexes created successfully!");

    // Check if we have at least one user
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log("No users found. Creating a sample Admin user...");
      await User.create({
        name: "Admin User",
        email: "admin@medassist.ai",
        role: "Administrator",
      });
      console.log("Sample Admin user created.");
    }

    console.log("Database initialization complete.");
  } catch (error) {
    console.error("Error initializing database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

initializeDatabase();
