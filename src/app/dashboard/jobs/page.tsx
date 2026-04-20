"use client";

import { useState } from "react";
import { Plus, Search, Filter, Briefcase, MapPin, Building2, Loader2, Trash2, BadgeCheck, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/hooks/useFetch";
import { Job } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function JobsPage() {
  const { data: jobs, loading, error, refetch } = useFetch<Job[]>("/api/jobs");
  const { data: clients } = useFetch<any[]>("/api/clients");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newJob, setNewJob] = useState({
    title: "",
    clientId: "",
    location: "Remote",
    status: "open",
    priority: "medium",
    openings: 1,
  });

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJob),
      });
      if (res.ok) {
        setNewJob({ title: "", clientId: "", location: "Remote", status: "open", priority: "medium", openings: 1 });
        refetch();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (res.ok) refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return <Badge variant="destructive" className="capitalize">High</Badge>;
      case 'medium': return <Badge variant="warning" className="capitalize">Medium</Badge>;
      default: return <Badge variant="secondary" className="capitalize">Low</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open': return <Badge variant="success" className="capitalize">Open</Badge>;
      case 'on-hold': return <Badge variant="warning" className="capitalize">On Hold</Badge>;
      default: return <Badge variant="outline" className="capitalize">Closed</Badge>;
    }
  };

  const filteredJobs = Array.isArray(jobs) ? jobs.filter(j => 
    (j.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (typeof j.clientId === 'object' ? j.clientId.companyName : "").toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground mt-1">Manage active job requirements and client needs.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create Job Opening
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Job</DialogTitle>
              <DialogDescription>
                Fill in the details for the new job requisition.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddJob} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">Job Title</Label>
                <Input id="title" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="client" className="text-right">Client</Label>
                <Select value={newJob.clientId} onValueChange={val => setNewJob({...newJob, clientId: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map((client: any) => (
                      <SelectItem key={client._id} value={client._id}>{client.companyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">Location</Label>
                <Input id="location" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="priority" className="text-right">Priority</Label>
                <Select value={newJob.priority} onValueChange={val => setNewJob({...newJob, priority: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="openings" className="text-right">Openings</Label>
                <Input id="openings" type="number" value={newJob.openings} onChange={e => setNewJob({...newJob, openings: parseInt(e.target.value)})} className="col-span-3" />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isAdding}>
                  {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Job"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search jobs, clients..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" /> Filter
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400" role="alert">
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job: any) => (
              <div key={job._id} className="group relative bg-card border rounded-xl p-6 transition-all hover:shadow-md hover:border-primary/50">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                    <Briefcase className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex gap-2">
                    {getPriorityBadge(job.priority)}
                    {getStatusBadge(job.status)}
                  </div>
                </div>
                
                <h3 className="font-bold text-lg mb-2 group-hover:underline cursor-pointer">{job.title}</h3>
                
                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Building2 className="mr-2 h-4 w-4" /> {typeof job.clientId === 'object' ? job.clientId.companyName : "Unknown Client"}
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="mr-2 h-4 w-4" /> {job.location}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  <div className="text-sm">
                    <span className="font-semibold text-primary">{job.openings}</span>
                    <span className="text-muted-foreground ml-1 text-xs">Positions</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(job._id)} className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedJob(job)}>Details</Button>
                  </div>
                </div>
              </div>
            ))}
            {filteredJobs.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No jobs found. Start by creating a new job opening.
              </div>
            )}
          </div>
        )}
      </Card>

      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-start pr-8">
              <div>
                <DialogTitle className="text-2xl">{selectedJob?.title}</DialogTitle>
                <DialogDescription className="text-base mt-1">
                  {typeof selectedJob?.clientId === 'object' ? selectedJob.clientId.companyName : ""} • {selectedJob?.location}
                </DialogDescription>
              </div>
              <div className="flex gap-2">
                {selectedJob && getPriorityBadge(selectedJob.priority)}
                {selectedJob && getStatusBadge(selectedJob.status)}
              </div>
            </div>
          </DialogHeader>
          
          {selectedJob && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground mb-1">Department</p>
                  <p className="font-semibold">{selectedJob.department || "N/A"}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground mb-1">Open Positions</p>
                  <p className="font-semibold">{selectedJob.openings || selectedJob.positions || 1}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold mb-2 flex items-center">
                  <Briefcase className="mr-2 h-4 w-4" /> Description
                </h4>
                <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {selectedJob.description || "No description provided."}
                </div>
              </div>

              {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                <div>
                  <h4 className="font-bold mb-2 flex items-center">
                    <BadgeCheck className="mr-2 h-4 w-4" /> Required Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.requiredSkills.map((skill: string) => (
                      <Badge key={skill} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedJob.deadline && (
                <div className="flex items-center text-sm text-muted-foreground pt-4 border-t">
                  <Calendar className="mr-2 h-4 w-4" />
                  Deadline: {new Date(selectedJob.deadline).toLocaleDateString()}
                </div>
              )}
            </div>
          )}
          
          <DialogFooter className="flex justify-between items-center border-t pt-4">
             <div className="text-xs text-muted-foreground">
               Posted on {selectedJob && new Date(selectedJob.createdAt).toLocaleDateString()}
             </div>
             <Button onClick={() => setSelectedJob(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
