import mongoose from "mongoose";
import * as dotenv from "dotenv";
import Organization from "../models/Organization";
import User from "../models/User";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/staffzen";

async function seed() {
  console.log("🚀 Starting database seed...");
  
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Create Organization
    const org = await Organization.findOneAndUpdate(
      { slug: "staffzen-it" },
      {
        name: "StaffZen IT Solutions",
        slug: "staffzen-it",
        domain: "staffzen.io",
        settings: { atsEnabled: true, timesheetsEnabled: true }
      },
      { upsert: true, new: true }
    );
    console.log(`🏢 Organization created: ${org.name}`);

    // Create Admin User
    const admin = await User.findOneAndUpdate(
      { email: "admin@staffzen.com" },
      {
        organizationId: org._id,
        name: "Admin User",
        email: "admin@staffzen.com",
        passwordHash: "admin123", // In real app, this MUST be hashed
        role: "Admin"
      },
      { upsert: true, new: true }
    );
    console.log(`👤 Admin user created: ${admin.email}`);

    console.log("✨ Seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}

seed();
