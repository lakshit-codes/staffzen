"use client";

import { useState } from "react";
import { Plus, Search, Filter, Send, Download, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/hooks/useFetch";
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

export default function SubmissionsPage() {
  const { data: submissions, loading, refetch } = useFetch<any[]>("/api/submissions");
  const { data: candidates } = useFetch<any[]>("/api/candidates");
  const { data: jobs } = useFetch<any[]>("/api/jobs");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newSubmission, setNewSubmission] = useState({
    candidateId: "",
    jobId: "",
    status: "submitted",
    score: 0,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSubmission),
      });
      const data = await res.json();
      if (res.ok) {
        setNewSubmission({ candidateId: "", jobId: "", status: "submitted", score: 0 });
        refetch();
      } else {
        setErrorMsg(data.error || "Failed to create submission");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      const res = await fetch(`/api/submissions/${id}`, { method: "DELETE" });
      if (res.ok) refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'placed': return <Badge variant="success">Placed</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'interview': return <Badge variant="warning">Interview</Badge>;
      case 'offered': return <Badge className="bg-blue-500 hover:bg-blue-600">Offered</Badge>;
      default: return <Badge variant="outline">Submitted</Badge>;
    }
  };

  const filteredSubmissions = submissions?.filter(s => 
    s.candidateId?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.jobId?.title?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Submissions</h1>
          <p className="text-muted-foreground mt-1">Track candidate submittals and recruitment pipeline.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Send className="mr-2 h-4 w-4" /> New Submission
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Submission</DialogTitle>
              <DialogDescription>
                Link a candidate to an active job opening.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddSubmission} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="candidate" className="text-right">Candidate</Label>
                <Select value={newSubmission.candidateId} onValueChange={val => setNewSubmission({...newSubmission, candidateId: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select candidate" />
                  </SelectTrigger>
                  <SelectContent>
                    {candidates?.map((c: any) => (
                      <SelectItem key={c._id} value={c._id}>{c.firstName} {c.lastName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="job" className="text-right">Job</Label>
                <Select value={newSubmission.jobId} onValueChange={val => setNewSubmission({...newSubmission, jobId: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select job" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobs?.map((j: any) => (
                      <SelectItem key={j._id} value={j._id}>{j.title} ({j.clientId?.companyName || "N/A"})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select value={newSubmission.status} onValueChange={val => setNewSubmission({...newSubmission, status: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="submitted">Submitted</SelectItem>
                    <SelectItem value="screening">Screening</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="offered">Offered</SelectItem>
                    <SelectItem value="placed">Placed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {errorMsg && (
                <div className="text-sm font-medium text-destructive mt-2 text-center">
                  {errorMsg}
                </div>
              )}
              <DialogFooter>
                <Button type="submit" disabled={isAdding}>
                  {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Submit Talent"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search submissions..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" /> Download Report
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b text-sm font-medium text-muted-foreground bg-muted/30">
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Job Title</th>
                <th className="px-4 py-3">Agency Score</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {filteredSubmissions.map((sub: any) => (
                <tr key={sub._id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-4">
                    <div className="font-medium text-primary underline underline-offset-4 cursor-pointer">
                      {sub.candidateId?.firstName} {sub.candidateId?.lastName}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-bold">{sub.jobId?.title || "N/A"}</div>
                    <div className="text-xs text-muted-foreground">{sub.jobId?.clientId?.companyName || "Unknown Client"}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${sub.score || 0}%` }} />
                      </div>
                      <span className="text-xs font-medium">{sub.score || 0}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(sub.status)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(sub._id)} className="text-destructive h-8 w-8">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">Evaluate</Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSubmissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No submittals found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
