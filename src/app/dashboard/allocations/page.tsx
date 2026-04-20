"use client";

import { useState } from "react";
import { Plus, Search, Calendar, User, Building2, Clock, CheckCircle2, BarChart3, PieChart, Loader2, Trash2 } from "lucide-react";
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

export default function AllocationsPage() {
  const { data: allocations, loading, refetch } = useFetch<any[]>("/api/allocations");
  const { data: employees } = useFetch<any[]>("/api/employees");
  const { data: clients } = useFetch<any[]>("/api/clients");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newAllocation, setNewAllocation] = useState({
    employeeId: "",
    clientId: "",
    project: "",
    percentage: 100,
    billRate: "$100/hr",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
  });

  const handleAddAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const res = await fetch("/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAllocation),
      });
      if (res.ok) {
        setNewAllocation({ employeeId: "", clientId: "", project: "", percentage: 100, billRate: "$100/hr", startDate: "2024-01-01", endDate: "2024-12-31" });
        refetch();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const filteredAllocations = allocations?.filter(a => 
    a.employeeId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.clientId?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.project?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Allocations</h1>
          <p className="text-muted-foreground mt-1">Manage project assignments and billable resource utilization.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline"><BarChart3 className="mr-2 h-4 w-4" /> Reports</Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> New Allocation</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create Allocation</DialogTitle>
                <DialogDescription>
                  Assign an employee to a client project.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddAllocation} className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="employee" className="text-right">Employee</Label>
                  <Select value={newAllocation.employeeId} onValueChange={val => setNewAllocation({...newAllocation, employeeId: val})}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees?.map((e: any) => (
                        <SelectItem key={e._id} value={e._id}>{e.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="client" className="text-right">Client</Label>
                  <Select value={newAllocation.clientId} onValueChange={val => setNewAllocation({...newAllocation, clientId: val})}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients?.map((c: any) => (
                        <SelectItem key={c._id} value={c._id}>{c.companyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="project" className="text-right">Project</Label>
                  <Input id="project" value={newAllocation.project} onChange={e => setNewAllocation({...newAllocation, project: e.target.value})} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="percentage" className="text-right">Usage %</Label>
                  <Input id="percentage" type="number" value={newAllocation.percentage} onChange={e => setNewAllocation({...newAllocation, percentage: parseInt(e.target.value)})} className="col-span-1" />
                  <Label htmlFor="billRate" className="text-right">Rate</Label>
                  <Input id="billRate" value={newAllocation.billRate} onChange={e => setNewAllocation({...newAllocation, billRate: e.target.value})} className="col-span-1" />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isAdding}>
                    {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Confirm Allocation"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAllocations.map((alloc: any) => (
            <Card key={alloc._id} className="p-6 relative group border-l-4 border-l-primary hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <Badge variant={alloc.status === 'active' ? 'success' : 'secondary'} className="capitalize">{alloc.status}</Badge>
              </div>
              <h3 className="font-bold text-lg mb-1">{alloc.employeeId?.name || "Unknown"}</h3>
              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm">
                  <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{alloc.clientId?.companyName || "N/A"}</span>
                </div>
                <div className="px-2 py-1 bg-muted rounded text-xs text-muted-foreground inline-block">
                  Project: {alloc.project}
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {alloc.percentage}% Usage
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {alloc.billRate}
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
                <span>{new Date(alloc.startDate).toLocaleDateString()} - {new Date(alloc.endDate).toLocaleDateString()}</span>
                <Button variant="ghost" size="sm" className="h-7 text-xs">Edit</Button>
              </div>
            </Card>
          ))}
          {filteredAllocations.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground bg-card border rounded-xl">
              No allocations found. Assign resources to client projects.
            </div>
          )}
        </div>
      )}

      <Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/20 border-none relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-2">Resource Utilization</h3>
          <p className="text-muted-foreground max-w-lg mb-6">
            Your agency currently has <span className="text-foreground font-bold italic underline">88% utilization</span>. 
            There are {employees?.filter(e => e.status === 'bench').length || 0} resources on bench available for project allocation.
          </p>
          <div className="flex gap-4">
            <div className="h-16 w-16 text-primary flex items-center justify-center">
              <PieChart className="h-full w-full opacity-20 absolute scale-150 rotate-12 -right-4 -bottom-4" />
              <span className="text-3xl font-black">88<span className="text-sm">%</span></span>
            </div>
            <Button>Optimize Allocation</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
