"use client";

import { Users, Briefcase, UserCheck, TrendingUp, Clock, AlertCircle, Loader2 } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function DashboardPage() {
  const { data: dashboardData, loading } = useFetch<any>("/api/dashboard");
  const { data: jobs } = useFetch<any[]>("/api/jobs");

  const stats = [
    { name: "Total Employees", value: dashboardData?.stats?.employees || "0", icon: Users, change: "+4%", changeType: "increase" },
    { name: "Active Jobs", value: dashboardData?.stats?.activeJobs || "0", icon: Briefcase, change: "+2", changeType: "increase" },
    { name: "New Candidates", value: dashboardData?.stats?.candidates || "0", icon: UserCheck, change: "+12%", changeType: "increase" },
    { name: "Placement Rate", value: dashboardData?.stats?.placementRate || "0%", icon: TrendingUp, change: "+5%", changeType: "increase" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back! Here's what's happening across your agency today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="p-6 bg-card border rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-primary/10 rounded-lg">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
              <span className={stat.changeType === 'increase' ? 'text-green-500 text-sm font-medium' : 'text-red-500 text-sm font-medium'}>
                {stat.change}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Recent Submissions</h3>
            <Link href="/dashboard/submissions" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-4">
            {dashboardData?.recentSubmissions?.slice(0, 5).map((sub: any) => (
              <div key={sub._id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center font-bold">
                    {sub.candidateId?.firstName?.[0] || "?"}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{sub.candidateId?.firstName} {sub.candidateId?.lastName}</p>
                    <p className="text-xs text-muted-foreground">{sub.jobId?.title || "Unknown Job"}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {sub.status}
                </Badge>
              </div>
            ))}
            {(!dashboardData?.recentSubmissions || dashboardData?.recentSubmissions.length === 0) && !loading && (
              <p className="text-sm text-center py-8 text-muted-foreground">No recent submissions found.</p>
            )}
            {loading && (
               <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            )}
          </div>
        </div>

        <div className="bg-card border rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Urgent Requirements</h3>
            <Link href="/dashboard/jobs" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-4">
            {jobs?.filter(j => j.priority === 'high').slice(0, 5).map((job: any) => (
              <div key={job._id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="p-2 bg-destructive/10 rounded-full">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{job.title}</p>
                  <p className="text-xs text-muted-foreground">{job.clientId?.companyName} • {job.openings} positions left</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-destructive">High Priority</p>
                </div>
              </div>
            ))}
            {jobs?.filter(j => j.priority === 'high').length === 0 && (
              <p className="text-sm text-center py-8 text-muted-foreground">No urgent requirements.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
