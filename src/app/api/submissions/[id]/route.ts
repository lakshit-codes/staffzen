import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import mongoose from 'mongoose';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        await connectDB();
        const db = mongoose.connection.db!;
        const body = await req.json();
        const update: any = { ...body, updatedAt: new Date() };
        if (body.status === 'placed') update.placedAt = new Date();
        const result = await db.collection('submissions').findOneAndUpdate(
            { _id: new mongoose.Types.ObjectId(id) },
            { $set: update },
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
        await db.collection('submissions').deleteOne({ _id: new mongoose.Types.ObjectId(id) });
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}