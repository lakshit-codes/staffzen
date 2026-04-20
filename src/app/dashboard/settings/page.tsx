"use client";

import { useState } from "react";
import { UserCircle, Settings as SettingsIcon, Bell, Lock, Shield, CreditCard, Palette, ArrowLeft, Check, Globe, Building2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const sections = [
  { id: "general", name: "General Settings", icon: SettingsIcon, description: "Manage company profile and branding" },
  { id: "account", name: "My Account", icon: UserCircle, description: "Update personal profile and preferences" },
  { id: "notifications", name: "Notifications", icon: Bell, description: "Configure system and email alerts" },
  { id: "security", name: "Security", icon: Shield, description: "Setup 2FA and password policies" },
  { id: "billing", name: "Billing", icon: CreditCard, description: "Manage subscription and invoices" },
  { id: "ui", name: "UI Customization", icon: Palette, description: "Configure themes and layout tokens" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1000);
  };

  if (!activeTab) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
          <p className="text-muted-foreground mt-2 text-lg">Configure and customize your StaffZen platform experience.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <Card 
              key={section.id} 
              className="hover:border-primary/50 cursor-pointer transition-all hover:bg-muted/50 group border-white/5 bg-slate-900/50 backdrop-blur-sm"
              onClick={() => setActiveTab(section.id)}
            >
              <CardHeader className="flex flex-row items-center gap-4 pb-4">
                <div className="p-3 bg-slate-800 rounded-xl group-hover:bg-primary/20 group-hover:text-primary transition-all duration-300">
                  <section.icon className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-100">{section.name}</CardTitle>
                  <CardDescription className="text-xs text-slate-400">{section.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="border-white/5 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
          <div className="h-2 w-full bg-primary" />
          <CardHeader>
            <CardTitle className="text-xl text-slate-100">Quick Configuration</CardTitle>
            <CardDescription className="text-slate-400">Common actions frequently used by administrators.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 pb-8">
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-slate-300">Quick Toggle alerts</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                  <div className="space-y-0.5">
                    <Label className="text-sm text-slate-200">Email Alerts</Label>
                    <p className="text-[10px] text-slate-500">Enable system reports via email</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                  <div className="space-y-0.5">
                    <Label className="text-sm text-slate-200">Browser Pings</Label>
                    <p className="text-[10px] text-slate-500">Live desktop notifications</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </div>
            {/* Additional quick settings can go here */}
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeSection = sections.find(s => s.id === activeTab);

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setActiveTab(null)} className="rounded-full hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{activeSection?.name || "Settings"}</h1>
          <p className="text-muted-foreground mt-1">{activeSection?.description || ""}</p>
        </div>
      </div>

      <div className="max-w-4xl">
        {activeTab === "general" && (
          <Card className="border-white/5 bg-slate-900/50 backdrop-blur-sm shadow-xl">
            <CardHeader className="border-b border-white/5 p-6">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" /> Organization Profile
              </CardTitle>
              <CardDescription>Update your recruitment agency's primary details.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-slate-300">Organization Name</Label>
                  <Input defaultValue="StaffZen Recruitment" className="bg-slate-800/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Official Domain</Label>
                  <div className="flex">
                    <div className="flex items-center px-3 rounded-l-md border border-r-0 border-white/10 bg-slate-800/80 text-slate-400 text-sm italic">https://</div>
                    <Input defaultValue="staffzen.io" className="rounded-l-none bg-slate-800/50 border-white/10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Primary Industry</Label>
                  <Input defaultValue="Global Human Resources" className="bg-slate-800/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Tax ID / Registration</Label>
                  <Input placeholder="RE-90210-SZ" className="bg-slate-800/50 border-white/10" />
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h4 className="font-semibold text-slate-200">Communication Preferences</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-slate-800/30">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">Automatic Invoicing</Label>
                      <p className="text-xs text-slate-500">Send PDF to clients on milestone</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-slate-800/30">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">Marketing Emails</Label>
                      <p className="text-xs text-slate-500">Updates about platform features</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6 gap-3 border-t border-white/5">
                <Button variant="outline" className="border-white/10 hover:bg-white/5" onClick={() => setActiveTab(null)}>Cancel</Button>
                <Button onClick={handleSave} disabled={isSaving} className="min-w-[140px]">
                  {isSaving ? "Saving..." : <span className="flex items-center gap-2"><Check className="h-4 w-4" /> Save Changes</span>}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab !== "general" && (
          <Card className="border-white/5 bg-slate-900/50 backdrop-blur-sm shadow-xl flex flex-col items-center justify-center p-12 text-center">
            <div className="p-6 bg-slate-800 rounded-full mb-6">
              {activeSection?.icon && <activeSection.icon className="h-12 w-12 text-slate-500" />}
            </div>
            <CardTitle className="text-2xl mb-2 text-slate-200">{activeSection?.name || "Module"} Module</CardTitle>
            <CardDescription className="max-w-md text-slate-400">
              The {(activeSection?.name || "module").toLowerCase()} configuration interface is currently being optimized for high-performance recruitment workflows. 
              Full controls will be available in the next version update.
            </CardDescription>
            <Button variant="outline" className="mt-8 border-white/10" onClick={() => setActiveTab(null)}>Back to Overview</Button>
          </Card>
        )}
      </div>
    </div>
  );
}
