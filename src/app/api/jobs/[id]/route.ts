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
        
        const Job = mongoose.models.Job || require('@/models/Job').default;
        
        const job = await Job.findById(id).populate('clientId');
        if (!job) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
        
        const submissions = await (mongoose.models.Submission || require('@/models/Submission').default)
            .find({ jobId: new mongoose.Types.ObjectId(id) })
            .populate('candidateId');
            
        return NextResponse.json({ success: true, data: { ...job.toObject(), submissions } });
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
        
        const body = await req.json();
        const { _id, organizationId, ...updateData } = body;

        const Job = mongoose.models.Job || require('@/models/Job').default;
        
        const result = await Job.findByIdAndUpdate(
            id,
            { $set: { ...updateData, updatedAt: new Date() } },
            { new: true }
        ).populate('clientId');
        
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
        
        const Job = mongoose.models.Job || require('@/models/Job').default;
        await Job.findByIdAndDelete(id);
        
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}