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
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status') || '';

        const filter: any = { organizationId: org._id };
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { designation: { $regex: search, $options: 'i' } },
            ];
        }

        const employees = await db.collection('employees').find(filter).sort({ createdAt: -1 }).toArray();

        // Map to common structure for frontend
        const formatted = employees.map(emp => ({
            ...emp,
            name: emp.firstName + ' ' + emp.lastName,
            role: emp.designation
        }));

        return NextResponse.json({ success: true, data: formatted });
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
        
        // Handle name splitting if only 'name' is provided
        let firstName = body.firstName;
        let lastName = body.lastName;
        if (body.name && !firstName) {
            const parts = body.name.split(' ');
            firstName = parts[0];
            lastName = parts.slice(1).join(' ') || '';
        }

        const employee = {
            ...body,
            firstName,
            lastName,
            organizationId: org._id,
            status: body.status || 'active',
            designation: body.role || body.designation,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await db.collection('employees').insertOne(employee);
        return NextResponse.json({ success: true, data: { ...employee, _id: result.insertedId } }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}
