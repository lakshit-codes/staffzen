import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(req: NextRequest) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        const org = await db.collection('organizations').findOne({});
        if (!org) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status') || '';
        const filter: any = { organizationId: org._id };
        if (status) filter.status = status;

        const allocations = await db.collection('allocations').aggregate([
            { $match: filter },
            { $lookup: { from: 'employees', localField: 'employeeId', foreignField: '_id', as: 'employee' } },
            { $lookup: { from: 'clients', localField: 'clientId', foreignField: '_id', as: 'client' } },
            { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
            { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } },
            { $addFields: { 
                employeeId: '$employee', 
                clientId: '$client',
                project: { $ifNull: ['$project', '$projectName'] } 
            } },
            { $sort: { createdAt: -1 } },
        ]).toArray();

        return NextResponse.json({ success: true, data: allocations });
    } catch (e: any) {
        console.error('Allocations GET Error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        const org = await db.collection('organizations').findOne({});
        if (!org) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

        const body = await req.json();
        const allocation = {
            organizationId: org._id,
            employeeId: new mongoose.Types.ObjectId(body.employeeId),
            clientId: new mongoose.Types.ObjectId(body.clientId),
            jobId: body.jobId ? new mongoose.Types.ObjectId(body.jobId) : null,
            project: body.project || body.projectName,
            projectName: body.projectName || body.project,
            allocationPercentage: body.allocationPercentage || 100,
            startDate: new Date(body.startDate),
            endDate: body.endDate ? new Date(body.endDate) : null,
            status: 'active',
            billingRate: body.billingRate,
            billingModel: body.billingModel || 'monthly',
            notes: body.notes || '',
            createdBy: new mongoose.Types.ObjectId(session.userId),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // Update employee status to assigned
        await db.collection('employees').updateOne(
            { _id: new mongoose.Types.ObjectId(body.employeeId) },
            { $set: { status: 'assigned', updatedAt: new Date() } }
        );

        const result = await db.collection('allocations').insertOne(allocation);
        return NextResponse.json({ success: true, data: { ...allocation, _id: result.insertedId } }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}