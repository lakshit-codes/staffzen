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
        const priority = searchParams.get('priority') || '';
        const clientId = searchParams.get('clientId') || '';
        const skip = (page - 1) * limit;

        const baseFilter: any = { organizationId: org._id };
        if (status) baseFilter.status = status;
        if (priority) baseFilter.priority = priority;
        if (clientId) baseFilter.clientId = new mongoose.Types.ObjectId(clientId);

        // Use Mongoose model for better ORM consistency
        const Job = mongoose.models.Job || require('@/models/Job').default;

        const aggregationPipeline: any[] = [
            { $match: baseFilter }, // Initial match for organization and other direct fields
            {
                $lookup: {
                    from: 'clients',
                    localField: 'clientId',
                    foreignField: '_id',
                    as: 'client'
                }
            },
            { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } },
            { $addFields: { clientId: "$client" } }, // Replace clientId with the populated client object
        ];

        if (search) {
            aggregationPipeline.push({
                $match: {
                    $or: [
                        { title: { $regex: search, $options: 'i' } },
                        { description: { $regex: search, $options: 'i' } },
                        { 'clientId.companyName': { $regex: search, $options: 'i' } },
                    ],
                }
            });
        }

        const totalDocs = await Job.aggregate([
            ...aggregationPipeline,
            { $count: 'total' }
        ]);
        const total = totalDocs.length > 0 ? totalDocs[0].total : 0;

        aggregationPipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: isNaN(skip) ? 0 : skip },
            { $limit: isNaN(limit) ? 10 : limit },
        );

        const jobs = await Job.aggregate(aggregationPipeline);

        return NextResponse.json({
            success: true,
            data: jobs,
            pagination: { 
                page: isNaN(page) ? 1 : page, 
                limit: isNaN(limit) ? 10 : limit, 
                total, 
                totalPages: Math.ceil(total / (isNaN(limit) ? 10 : limit)) 
            }
        });
    } catch (e: any) {
        console.error('Jobs GET Error:', e);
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
        
        if (!body.title) return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 });

        const jobData = {
            ...body,
            organizationId: org._id,
            clientId: body.clientId && mongoose.Types.ObjectId.isValid(body.clientId) 
                ? new mongoose.Types.ObjectId(body.clientId) 
                : null,
            filledPositions: 0,
            status: body.status || 'open',
            priority: body.priority || 'medium',
            positions: body.openings || body.positions || 1,
            requiredSkills: body.requiredSkills || [],
            createdBy: session.userId && mongoose.Types.ObjectId.isValid(session.userId) 
                ? new mongoose.Types.ObjectId(session.userId) 
                : null,
            assignedRecruiters: (body.assignedRecruiters || [])
                .filter((id: string) => mongoose.Types.ObjectId.isValid(id))
                .map((id: string) => new mongoose.Types.ObjectId(id)),
            deadline: body.deadline ? new Date(body.deadline) : null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const Job = mongoose.models.Job || require('@/models/Job').default;
        const newJobInstance = new Job(jobData);
        await newJobInstance.save();
        
        return NextResponse.json({ success: true, data: newJobInstance }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}