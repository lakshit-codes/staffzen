"use client";

import { useState } from "react";
import { Plus, Search, Building2, Globe, Mail, Phone, MoreHorizontal, ArrowUpRight, Loader2, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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

export default function ClientsPage() {
  const { data: clients, loading, refetch } = useFetch<any[]>("/api/clients");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newClient, setNewClient] = useState({
    companyName: "",
    industry: "Technology",
    website: "",
    status: "active",
    contactEmail: "",
    contactPhone: "",
  });
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newClient,
          contacts: [{ email: newClient.contactEmail, phone: newClient.contactPhone, role: "Primary" }]
        }),
      });
      if (res.ok) {
        setNewClient({
          companyName: "",
          industry: "",
          website: "",
          status: "active",
          contactEmail: "",
          contactPhone: "",
        });
        refetch();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(true);
    try {
      const res = await fetch(`/api/clients/${editingClient._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingClient,
          contacts: [{ email: editingClient.contactEmail, phone: editingClient.contactPhone, role: "Primary" }]
        }),
      });
      if (res.ok) {
        setEditingClient(null);
        refetch();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEditing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this client?")) return;
    try {
      const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
      if (res.ok) refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge variant="success">Active</Badge>;
      case 'prospect': return <Badge variant="secondary">Prospect</Badge>;
      default: return <Badge variant="outline">Inactive</Badge>;
    }
  };

  const filteredClients = clients?.filter(c => 
    c.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground mt-1">Manage client partnerships and business revenue.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add Client
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
              <DialogDescription>
                Create a new client profile. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddClient} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="companyName" className="text-right">Company</Label>
                <Input id="companyName" value={newClient.companyName} onChange={e => setNewClient({...newClient, companyName: e.target.value})} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="industry" className="text-right">Industry</Label>
                <Input id="industry" value={newClient.industry} onChange={e => setNewClient({...newClient, industry: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="website" className="text-right">Website</Label>
                <Input id="website" value={newClient.website} onChange={e => setNewClient({...newClient, website: e.target.value})} className="col-span-3" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select value={newClient.status} onValueChange={val => setNewClient({...newClient, status: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="prospect">Prospect</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactEmail" className="text-right">Contact Email</Label>
                <Input id="contactEmail" type="email" value={newClient.contactEmail} onChange={e => setNewClient({...newClient, contactEmail: e.target.value})} className="col-span-3" placeholder="email@example.com" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactPhone" className="text-right">Contact Phone</Label>
                <Input id="contactPhone" value={newClient.contactPhone} onChange={e => setNewClient({...newClient, contactPhone: e.target.value})} className="col-span-3" placeholder="+1..." />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isAdding}>
                  {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Client"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 border rounded-xl">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search clients..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 text-sm font-medium">
          <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">
            Active: {clients?.filter(c => c.status === 'active').length || 0}
          </Badge>
          <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200">
            Total: {clients?.length || 0}
          </Badge>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client: any) => (
            <Card key={client._id} className="overflow-hidden group hover:border-primary/50 transition-all">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-muted-foreground" />
                    </div>
                    {getStatusBadge(client.status)}
                  </div>
                  <h3 className="font-bold text-xl mb-1">{client.companyName}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{client.industry}</p>
                  
                  <div className="space-y-3 border-t pt-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Globe className="mr-2 h-4 w-4" /> {client.website || "N/A"}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <span className="font-medium text-foreground mr-2 text-xs">Industry:</span> {client.industry}
                    </div>
                  </div>
                </div>
                <div className="bg-muted/30 px-6 py-3 border-t flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="h-8 group-hover:text-primary" onClick={() => setSelectedClient(client)}>
                    View Profile <ArrowUpRight className="ml-1 h-3 w-3" />
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(client._id)} className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    <a href={`tel:${client.contacts?.[0]?.phone || ""}`} className={!client.contacts?.[0]?.phone ? "pointer-events-none opacity-50" : ""}>
                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!client.contacts?.[0]?.phone}><Phone className="h-4 w-4" /></Button>
                    </a>
                    <a href={`mailto:${client.contacts?.[0]?.email || ""}`} className={!client.contacts?.[0]?.email ? "pointer-events-none opacity-50" : ""}>
                      <Button variant="ghost" size="icon" className="h-8 w-8" disabled={!client.contacts?.[0]?.email}><Mail className="h-4 w-4" /></Button>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredClients.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground bg-card border rounded-xl">
              No clients found. Start by adding a new client partnership.
            </div>
          )}
        </div>
      )}

      <Dialog open={!!selectedClient} onOpenChange={(open) => !open && setSelectedClient(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Client Profile</DialogTitle>
            <DialogDescription>
              Detailed information about the client partnership.
            </DialogDescription>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedClient.companyName}</h2>
                  <p className="text-muted-foreground">{selectedClient.industry}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase">Status</p>
                  <div>{getStatusBadge(selectedClient.status)}</div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase">Website</p>
                  <a href={selectedClient.website} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
                    {selectedClient.website || "N/A"} <Globe className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="border-t pt-4 space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <User className="h-4 w-4" /> Primary Contact
                </h4>
                {selectedClient.contacts?.[0] ? (
                  <div className="grid grid-cols-2 gap-4 text-sm bg-muted/50 p-3 rounded-lg">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase">Email</p>
                      <a href={`mailto:${selectedClient.contacts[0].email}`} className="text-primary hover:underline block truncate">
                        {selectedClient.contacts[0].email || "N/A"}
                      </a>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase">Phone</p>
                      <a href={`tel:${selectedClient.contacts[0].phone}`} className="text-primary hover:underline block">
                        {selectedClient.contacts[0].phone || "N/A"}
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground italic text-center">
                    No contact information available.
                  </div>
                )}
                
                <h4 className="font-semibold mt-4">Business Context</h4>
                <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                  This client is currently in {selectedClient.status} status. They are part of the {selectedClient.industry} industry. 
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedClient(null)}>Close</Button>
            <Button onClick={() => { 
                setEditingClient({
                    ...selectedClient,
                    contactEmail: selectedClient.contacts?.[0]?.email || "",
                    contactPhone: selectedClient.contacts?.[0]?.phone || "",
                }); 
                setSelectedClient(null); 
            }}>Edit Profile</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingClient} onOpenChange={(open) => !open && setEditingClient(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
            <DialogDescription>
              Update client profile details. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          {editingClient && (
            <form onSubmit={handleEditClient} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-companyName" className="text-right">Company</Label>
                <Input id="edit-companyName" value={editingClient.companyName} onChange={e => setEditingClient({...editingClient, companyName: e.target.value})} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-industry" className="text-right">Industry</Label>
                <Input id="edit-industry" value={editingClient.industry} onChange={e => setEditingClient({...editingClient, industry: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-website" className="text-right">Website</Label>
                <Input id="edit-website" value={editingClient.website} onChange={e => setEditingClient({...editingClient, website: e.target.value})} className="col-span-3" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-status" className="text-right">Status</Label>
                <Select value={editingClient.status} onValueChange={val => setEditingClient({...editingClient, status: val})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="prospect">Prospect</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-contactEmail" className="text-right">Contact Email</Label>
                <Input id="edit-contactEmail" type="email" value={editingClient.contactEmail} onChange={e => setEditingClient({...editingClient, contactEmail: e.target.value})} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-contactPhone" className="text-right">Contact Phone</Label>
                <Input id="edit-contactPhone" value={editingClient.contactPhone} onChange={e => setEditingClient({...editingClient, contactPhone: e.target.value})} className="col-span-3" />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isEditing}>
                  {isEditing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
