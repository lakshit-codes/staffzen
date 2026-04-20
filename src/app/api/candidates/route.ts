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
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || '';
        const source = searchParams.get('source') || '';
        const skip = (page - 1) * limit;

        const filter: any = { organizationId: org._id };
        if (status) filter.status = status;
        if (source) filter.source = source;
        if (search) {
            filter.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { 'skills.name': { $regex: search, $options: 'i' } },
                { currentLocation: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } },
            ];
        }

        const [candidates, total] = await Promise.all([
            db.collection('candidates')
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .toArray(),
            db.collection('candidates').countDocuments(filter),
        ]);

        return NextResponse.json({
            success: true,
            data: candidates,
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

        // Check duplicate email within org
        const existing = await db.collection('candidates').findOne({
            organizationId: org._id,
            email: body.email?.toLowerCase(),
        });
        if (existing) return NextResponse.json({ success: false, error: 'Candidate with this email already exists' }, { status: 400 });

        const candidate = {
            ...body,
            email: body.email?.toLowerCase(),
            organizationId: org._id,
            avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${body.firstName}%20${body.lastName}`,
            skills: body.skills || [],
            experience: body.experience || [],
            tags: body.tags || [],
            status: body.status || 'applied',
            assignedRecruiter: session.userId ? new mongoose.Types.ObjectId(session.userId) : null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await db.collection('candidates').insertOne(candidate);
        return NextResponse.json({ success: true, data: { ...candidate, _id: result.insertedId } }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}