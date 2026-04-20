import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Organization from "@/models/Organization";
import User from "@/models/User";
import { mockData } from "@/lib/seed-data";

export async function GET() {
  try {
    await connectDB();
    
    // Clear existing data (use with caution!)
    // await Organization.deleteMany({});
    // await User.deleteMany({});
    
    // Check if organization exists
    let org = await Organization.findOne({ slug: "staffzen-it" });
    if (!org) {
      org = await Organization.create({
        name: "StaffZen IT Solutions",
        slug: "staffzen-it",
        domain: "staffzen.io",
        settings: { atsEnabled: true, timesheetsEnabled: true }
      });
    }

    // Check if admin user exists
    let admin = await User.findOne({ email: "admin@staffzen.com" });
    if (!admin) {
      admin = await User.create({
        organizationId: org._id,
        name: "Admin User",
        email: "admin@staffzen.com",
        passwordHash: "admin123", // In real app, this MUST be hashed
        role: "Admin"
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: "Database seeded successfully", 
      data: { org: org.name, admin: admin.email } 
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
