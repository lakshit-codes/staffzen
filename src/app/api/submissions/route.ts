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
        const status = searchParams.get('status') || '';
        const clientId = searchParams.get('clientId') || '';
        const jobId = searchParams.get('jobId') || '';
        const skip = (page - 1) * limit;

        const filter: any = { organizationId: org._id };
        if (status) filter.status = status;
        if (clientId) filter.clientId = new mongoose.Types.ObjectId(clientId);
        if (jobId) filter.jobId = new mongoose.Types.ObjectId(jobId);

        const [submissions, total] = await Promise.all([
            db.collection('submissions').aggregate([
                { $match: filter },
                { $lookup: { from: 'candidates', localField: 'candidateId', foreignField: '_id', as: 'candidate' } },
                { $lookup: { from: 'jobs', localField: 'jobId', foreignField: '_id', as: 'job' } },
                { $lookup: { from: 'clients', localField: 'clientId', foreignField: '_id', as: 'client' } },
                { $lookup: { from: 'users', localField: 'submittedBy', foreignField: '_id', as: 'recruiter' } },
                { $unwind: { path: '$candidate', preserveNullAndEmptyArrays: true } },
                { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
                { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } },
                { $unwind: { path: '$recruiter', preserveNullAndEmptyArrays: true } },
                { $addFields: { 
                    candidateId: '$candidate',
                    jobId: '$job',
                    clientId: '$client',
                    recruiter: '$recruiter'
                } },
                { $sort: { submittedAt: -1 } },
                { $skip: skip },
                { $limit: limit },
            ]).toArray(),
            db.collection('submissions').countDocuments(filter),
        ]);

        return NextResponse.json({
            success: true,
            data: submissions,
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

        if (!body.candidateId || !body.jobId) {
            return NextResponse.json({ success: false, error: 'Candidate ID and Job ID are required' }, { status: 400 });
        }

        if (!mongoose.Types.ObjectId.isValid(body.candidateId) || !mongoose.Types.ObjectId.isValid(body.jobId)) {
            return NextResponse.json({ success: false, error: 'Invalid Candidate ID or Job ID' }, { status: 400 });
        }

        // Check for duplicate submission
        const existing = await db.collection('submissions').findOne({
            candidateId: new mongoose.Types.ObjectId(body.candidateId),
            jobId: new mongoose.Types.ObjectId(body.jobId),
        });
        if (existing) return NextResponse.json({ success: false, error: 'Candidate already submitted for this job' }, { status: 400 });

        let clientId = body.clientId;
        if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
            const job = await db.collection('jobs').findOne({ _id: new mongoose.Types.ObjectId(body.jobId) });
            if (job) {
                clientId = job.clientId;
            }
        }

        const submission = {
            organizationId: org._id,
            candidateId: new mongoose.Types.ObjectId(body.candidateId),
            jobId: new mongoose.Types.ObjectId(body.jobId),
            clientId: clientId && mongoose.Types.ObjectId.isValid(clientId.toString()) 
                ? new mongoose.Types.ObjectId(clientId.toString()) 
                : null,
            submittedBy: session.userId && mongoose.Types.ObjectId.isValid(session.userId) 
                ? new mongoose.Types.ObjectId(session.userId) 
                : null,
            status: body.status || 'submitted',
            score: body.score || 0,
            submittedAt: new Date(),
            interviews: [],
            feedback: body.feedback || '',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await db.collection('submissions').insertOne(submission);
        return NextResponse.json({ success: true, data: { ...submission, _id: result.insertedId } }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}