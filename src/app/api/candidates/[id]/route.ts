import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        const candidate = await db.collection('candidates').findOne({ _id: new mongoose.Types.ObjectId(id) });
        if (!candidate) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        // Get submissions for this candidate
        const submissions = await db.collection('submissions').aggregate([
            { $match: { candidateId: new mongoose.Types.ObjectId(id) } },
            { $lookup: { from: 'jobs', localField: 'jobId', foreignField: '_id', as: 'job' } },
            { $lookup: { from: 'clients', localField: 'clientId', foreignField: '_id', as: 'client' } },
            { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
            { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } },
        ]).toArray();
        return NextResponse.json({ success: true, data: { ...candidate, submissions } });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        let body = await req.json();
        const { _id, organizationId, ...updateData } = body; // Strip _id and organizationId to prevent errors
        
        const result = await db.collection('candidates').findOneAndUpdate(
            { _id: new mongoose.Types.ObjectId(id) },
            { $set: { ...updateData, updatedAt: new Date() } },
            { returnDocument: 'after' }
        );
        if (!result) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        return NextResponse.json({ success: true, data: result });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        await db.collection('candidates').deleteOne({ _id: new mongoose.Types.ObjectId(id) });
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}