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

        const filter = { organizationId: org._id };

        const [employeesCount, activeJobsCount, candidatesCount, submissions, totalSubmissions, placedSubmissions] = await Promise.all([
            db.collection('employees').countDocuments(filter),
            db.collection('jobs').countDocuments({ ...filter, status: 'open' }),
            db.collection('candidates').countDocuments(filter),
            db.collection('submissions').find(filter).sort({ submittedAt: -1 }).limit(10).toArray(),
            db.collection('submissions').countDocuments(filter),
            db.collection('submissions').countDocuments({ ...filter, status: 'placed' })
        ]);

        const placementRate = totalSubmissions > 0 
            ? Math.round((placedSubmissions / totalSubmissions) * 100) + '%' 
            : '0%';

        // Fetch related data for submissions
        const submissionsWithDetails = await Promise.all(submissions.map(async (sub) => {
            const candidate = await db.collection('candidates').findOne({ _id: sub.candidateId });
            const job = await db.collection('jobs').findOne({ _id: sub.jobId });
            return {
                ...sub,
                candidateId: candidate ? { firstName: candidate.firstName, lastName: candidate.lastName } : null,
                jobId: job ? { title: job.title } : null
            };
        }));

        return NextResponse.json({
            success: true,
            data: {
                stats: {
                    employees: employeesCount,
                    activeJobs: activeJobsCount,
                    candidates: candidatesCount,
                    placementRate: placementRate
                },
                recentSubmissions: submissionsWithDetails
            }
        });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}
