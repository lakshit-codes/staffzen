import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import mongoose from 'mongoose';

async function getOrCreateOrg(db: mongoose.mongo.Db) {
    let org = await db.collection('organizations').findOne({});
    if (!org) {
        const newOrg = {
            name: "StaffZen IT Solutions",
            slug: "staffzen-it",
            domain: "staffzen.io",
            settings: { atsEnabled: true, timesheetsEnabled: true },
            createdAt: new Date()
        };
        const result = await db.collection('organizations').insertOne(newOrg);
        return { ...newOrg, _id: result.insertedId };
    }
    return org;
}

export async function GET(req: NextRequest) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        
        await connectDB();
        const db = mongoose.connection.db!;
        const org = await getOrCreateOrg(db);

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || '';
        const skip = (page - 1) * limit;

        const filter: any = { organizationId: org._id };
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { companyName: { $regex: search, $options: 'i' } },
                { industry: { $regex: search, $options: 'i' } },
                { 'address.city': { $regex: search, $options: 'i' } },
            ];
        }

        const [clients, total] = await Promise.all([
            db.collection('clients').find(filter).sort({ totalRevenue: -1 }).skip(skip).limit(limit).toArray(),
            db.collection('clients').countDocuments(filter),
        ]);

        return NextResponse.json({
            success: true,
            data: clients,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        
        await connectDB();
        const db = mongoose.connection.db!;
        const org = await getOrCreateOrg(db);

        const body = await req.json();
        const client = {
            ...body,
            organizationId: org._id,
            accountManager: session.userId ? new mongoose.Types.ObjectId(session.userId) : null,
            totalRevenue: 0,
            contacts: body.contacts || [],
            status: body.status || 'prospect',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        const result = await db.collection('clients').insertOne(client);
        return NextResponse.json({ success: true, data: { ...client, _id: result.insertedId } }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}