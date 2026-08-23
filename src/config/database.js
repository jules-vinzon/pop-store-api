import mongoose from "mongoose";

export async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("[DB CONFIG]: CONNECTED TO MONGODB");
  } catch (error) {
    console.error("[DB CONFIG]: MONGODB CONNECTION FAILED:", error);
    process.exit(1);
  }
}