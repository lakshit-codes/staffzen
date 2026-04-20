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
        const client = await db.collection('clients').findOne({ _id: new mongoose.Types.ObjectId(id) });
        if (!client) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        const [jobs, submissions] = await Promise.all([
            db.collection('jobs').find({ clientId: new mongoose.Types.ObjectId(id) }).sort({ createdAt: -1 }).toArray(),
            db.collection('submissions').countDocuments({ clientId: new mongoose.Types.ObjectId(id) }),
        ]);
        return NextResponse.json({ success: true, data: { ...client, jobs, submissionsCount: submissions } });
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
        
        const result = await db.collection('clients').findOneAndUpdate(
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
        await db.collection('clients').deleteOne({ _id: new mongoose.Types.ObjectId(id) });
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}