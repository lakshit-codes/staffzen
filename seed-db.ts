import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { fullSeedData } from './src/lib/seed-data-full';

dotenv.config({ path: '.env.local' });

async function seed() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;
  
  try {
    console.log('Connecting to DB:', uri?.split('@')[1]);
    const conn = await mongoose.connect(uri!, {
      serverSelectionTimeoutMS: 10000,
      dbName: dbName
    });
    console.log('Connected to:', conn.connection.name);
    const db = conn.connection.db!;

    let org = await db.collection('organizations').findOne({});
    if (!org) {
        console.log('Creating organization...');
        const newOrg = {
            name: "StaffZen IT Solutions",
            slug: "staffzen-it",
            domain: "staffzen.io",
            settings: { atsEnabled: true, timesheetsEnabled: true },
            createdAt: new Date()
        };
        const result = await db.collection('organizations').insertOne(newOrg);
        org = { ...newOrg, _id: result.insertedId };
    }

    console.log('Seeding employees...');
    for (const emp of fullSeedData.employees) {
        await db.collection('employees').updateOne(
            { email: emp.email },
            { $setOnInsert: { ...emp, organizationId: org._id, createdAt: new Date(), updatedAt: new Date() } },
            { upsert: true }
        );
    }

    console.log('Seeding candidates...');
    for (const cand of fullSeedData.candidates) {
        await db.collection('candidates').updateOne(
            { email: cand.email },
            { $setOnInsert: { ...cand, organizationId: org._id, createdAt: new Date(), updatedAt: new Date() } },
            { upsert: true }
        );
    }

    console.log('Seeding clients...');
    for (const client of fullSeedData.clients) {
        await db.collection('clients').updateOne(
            { companyName: client.companyName },
            { $setOnInsert: { ...client, organizationId: org._id, createdAt: new Date(), updatedAt: new Date() } },
            { upsert: true }
        );
    }

    console.log('Seeding jobs...');
    const techCorp = await db.collection('clients').findOne({ companyName: "TechCorp" });
    for (const job of fullSeedData.jobs) {
        await db.collection('jobs').updateOne(
            { title: job.title },
            { $setOnInsert: { ...job, organizationId: org._id, clientId: techCorp?._id, createdAt: new Date(), updatedAt: new Date() } },
            { upsert: true }
        );
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err: any) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
}

seed();
