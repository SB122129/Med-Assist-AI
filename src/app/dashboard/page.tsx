"use client";

import React, { useState, useRef, useEffect } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { ShieldCheck, LogOut, LayoutDashboard, Pill, Users, Bell, Settings, Activity, BrainCircuit, CheckCircle2, Menu, TrendingUp, AlertCircle, CheckCircle, Info, Flame, Mic, Play, Square, Video, Volume2, ShieldCheck as ShieldIcon, Camera } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

import { signOut, useSession } from "next-auth/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Dashboard() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState("overview");
  const dashboardRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const [medications, setMedications] = useState<any[]>([]);
  const [caregivers, setCaregivers] = useState({ asPatient: [], asCaregiver: [] });
  const [stats, setStats] = useState({ streak: 0, riskScore: "Low", missedDoses: 0 });
  const [alerts, setAlerts] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loadingMeds, setLoadingMeds] = useState(true);

  // Caregiver Context State
  const [viewingPatientId, setViewingPatientId] = useState<string | null>(null);
  const [viewingPatientName, setViewingPatientName] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    if (session) {
      try {
        setLoadingMeds(true);
        const patientParam = viewingPatientId ? `?patientId=${viewingPatientId}` : "";
        
        const [medRes, statsRes, cgRes, alertRes] = await Promise.all([
          fetch(`/api/medications${patientParam}`),
          fetch(`/api/stats${patientParam}`),
          fetch("/api/caregivers"),
          fetch(`/api/alerts${patientParam}`)
        ]);
        
        const medData = await medRes.json();
        const statsData = await statsRes.json();
        const cgData = await cgRes.json();
        const alertData = await alertRes.json();

        if (medData.success) setMedications(medData.medications);
        if (statsData.success) {
          setStats({
            streak: statsData.streak,
            riskScore: statsData.riskScore,
            missedDoses: statsData.missedDoses
          });
        }
        if (cgData.success) {
          setCaregivers({
            asPatient: cgData.asPatient,
            asCaregiver: cgData.asCaregiver
          });
        }
        if (alertData.success) {
          setAlerts(alertData.alerts);
        }

        // Process Analytics (Mocking some trend data based on medications)
        const weeklyTrends = [
          { name: 'Mon', adherence: 85 },
          { name: 'Tue', adherence: 90 },
          { name: 'Wed', adherence: 70 },
          { name: 'Thu', adherence: 95 },
          { name: 'Fri', adherence: 100 },
          { name: 'Sat', adherence: 92 },
          { name: 'Sun', adherence: 88 },
        ];
        setAnalyticsData({ weeklyTrends });

      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoadingMeds(false);
      }
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [session, viewingPatientId]); // Refetch when patient context changes

  useGSAP(() => {
    // Initial Load Animations
    gsap.from(sidebarRef.current, {
      x: -50,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
    });

    gsap.from(headerRef.current, {
      y: -20,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      delay: 0.2
    });
  }, { scope: dashboardRef });

  return (
    <div ref={dashboardRef} className="flex min-h-screen bg-muted/20">
      {/* Desktop Sidebar */}
      <aside ref={sidebarRef} className="hidden w-64 flex-col border-r bg-background md:flex">
        <div className="flex h-16 items-center border-b px-6">
          <ShieldCheck className="h-6 w-6 text-primary mr-2" />
          <span className="font-bold text-lg">MediGuard AI</span>
        </div>
        <nav className="flex-1 space-y-2 p-4">
          <NavItem icon={<LayoutDashboard size={20} />} label={viewingPatientId ? "Patient Overview" : "Overview"} active={activeTab === "overview"} onClick={() => { setActiveTab("overview"); }} />
          <NavItem icon={<Pill size={20} />} label={viewingPatientId ? "Patient Medications" : "Medications"} active={activeTab === "medications"} onClick={() => { setActiveTab("medications"); }} />
          <NavItem icon={<Users size={20} />} label="Caregiver Network" active={activeTab === "caregivers"} onClick={() => { setActiveTab("caregivers"); }} />
          {!viewingPatientId && (
            <>
              <NavItem icon={<Activity size={20} />} label="Analytics" active={activeTab === "analytics"} onClick={() => { setActiveTab("analytics"); }} />
              <NavItem icon={<Bell size={20} />} label="Alerts" active={activeTab === "alerts"} onClick={() => { setActiveTab("alerts"); }} />
            </>
          )}
        </nav>
        {viewingPatientId && (
          <div className="p-4 border-t bg-primary/5 mx-4 mb-4 rounded-lg">
            <p className="text-xs font-semibold text-primary uppercase mb-1">Viewing Patient</p>
            <p className="text-sm font-bold truncate">{viewingPatientName}</p>
            <Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground hover:text-primary mt-2" onClick={() => { setViewingPatientId(null); setViewingPatientName(null); setActiveTab("overview"); }}>
              Exit Patient View
            </Button>
          </div>
        )}
        <div className="border-t p-4">
          <NavItem icon={<Settings size={20} />} label="Settings" active={activeTab === "settings"} onClick={() => { setActiveTab("settings"); }} />
          <div onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted transition-colors cursor-pointer mt-2">
            <LogOut size={20} />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Trigger (Header) */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header ref={headerRef} className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger className={`p-2 hover:bg-muted rounded-md ${buttonVariants({ variant: "ghost", size: "icon" })}`}>
                  <Menu className="h-6 w-6" />
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64">
                  <div className="flex h-16 items-center border-b px-6">
                    <ShieldCheck className="h-6 w-6 text-primary mr-2" />
                    <span className="font-bold text-lg text-primary">MediGuard AI</span>
                  </div>
                  <nav className="flex-1 space-y-2 p-4">
                    <NavItem icon={<LayoutDashboard size={20} />} label={viewingPatientId ? "Patient Overview" : "Overview"} active={activeTab === "overview"} onClick={() => { setActiveTab("overview"); }} />
                    <NavItem icon={<Pill size={20} />} label={viewingPatientId ? "Patient Medications" : "Medications"} active={activeTab === "medications"} onClick={() => { setActiveTab("medications"); }} />
                    <NavItem icon={<Users size={20} />} label="Caregiver Network" active={activeTab === "caregivers"} onClick={() => { setActiveTab("caregivers"); }} />
                    <NavItem icon={<Activity size={20} />} label="Analytics" active={activeTab === "analytics"} onClick={() => { setActiveTab("analytics"); }} />
                    <NavItem icon={<Bell size={20} />} label="Alerts" active={activeTab === "alerts"} onClick={() => { setActiveTab("alerts"); }} />
                  </nav>
                  {viewingPatientId && (
                    <div className="p-4 border-t bg-primary/5 mx-4 mb-4 rounded-lg">
                      <p className="text-xs font-semibold text-primary uppercase mb-1">Viewing Patient</p>
                      <p className="text-sm font-bold truncate">{viewingPatientName}</p>
                      <Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground hover:text-primary mt-2" onClick={() => { setViewingPatientId(null); setViewingPatientName(null); setActiveTab("overview"); }}>
                        Exit Patient View
                      </Button>
                    </div>
                  )}
                  <div className="border-t p-4 absolute bottom-0 w-full bg-background">
                    <NavItem icon={<Settings size={20} />} label="Settings" active={activeTab === "settings"} onClick={() => { setActiveTab("settings"); }} />
                    <div onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted transition-colors cursor-pointer mt-2">
                      <LogOut size={20} />
                      <span>Logout</span>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            <h1 className="text-xl font-semibold capitalize hidden md:block text-primary">
              {viewingPatientId ? `Monitoring: ${viewingPatientName}` : activeTab}
            </h1>
            <div className="md:hidden flex items-center gap-2">
               <ShieldCheck className="h-5 w-5 text-primary" />
               <span className="font-bold text-sm text-primary">
                 {viewingPatientId ? "Monitoring" : "MediGuard"}
               </span>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            {viewingPatientId && (
              <Button 
                variant="outline" 
                size="sm" 
                className="border-primary/50 text-primary hover:bg-primary/10 animate-in fade-in zoom-in duration-300"
                onClick={() => { setViewingPatientId(null); setViewingPatientName(null); setActiveTab("overview"); }}
              >
                Exit View
              </Button>
            )}
            {!viewingPatientId && (session?.user as any)?.role && (
              <Badge variant="outline" className="hidden sm:flex border-primary/20 text-primary bg-primary/5 px-3 py-1">
                {(session?.user as any).role}
              </Badge>
            )}
            <ModeToggle />
            <Button variant="outline" size="sm" className="hidden sm:flex text-red-500 border-red-500 hover:bg-red-500/10">
              SOS
            </Button>
            <Avatar className="h-8 w-8 md:h-10 md:w-10">
              <AvatarImage src={session?.user?.image || "https://github.com/shadcn.png"} />
              <AvatarFallback>{session?.user?.name?.charAt(0) || "U"}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 p-6 overflow-auto">
          {activeTab === "overview" && <OverviewTab medications={medications} stats={stats} loading={loadingMeds} onLogAdded={fetchDashboardData} isReadOnly={!!viewingPatientId} />}
          {activeTab === "medications" && <MedicationsTab medications={medications} loading={loadingMeds} onUpdate={fetchDashboardData} isReadOnly={!!viewingPatientId} />}
          {activeTab === "caregivers" && <CaregiversTab 
            caregivers={caregivers} 
            loading={loadingMeds} 
            onUpdate={fetchDashboardData} 
            onViewPatient={(id: string, name: string) => {
              setViewingPatientId(id);
              setViewingPatientName(name);
              setActiveTab("overview");
            }}
          />}
          {activeTab === "analytics" && <AnalyticsTab data={analyticsData} stats={stats} meds={medications} />}
          {activeTab === "alerts" && <AlertsTab alerts={alerts} loading={loadingMeds} onUpdate={fetchDashboardData} />}
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors cursor-pointer ${
        active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"
      }`}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

function OverviewTab({ medications, stats, loading, onLogAdded, isReadOnly }: { medications: any[], stats: any, loading: boolean, onLogAdded: () => void, isReadOnly: boolean }) {
  const { data: session } = useSession();
  const tabRef = useRef<HTMLDivElement>(null);

  // Compute dynamic stats based on database medications
  const activeMeds = medications.filter(m => !m.status || m.status === "Active");
  const completedMeds = medications.filter(m => m.status === "Completed");
  
  // Find medications with low inventory (< 10 pills)
  const lowInventoryCount = activeMeds.filter(m => (m.inventoryCount || 0) < 10).length;

  useGSAP(() => {
    gsap.from(".stat-card", {
      y: 20,
      opacity: 0,
      duration: 0.5,
      stagger: 0.1,
      ease: "power2.out",
    });
    
    gsap.from(".dashboard-card", {
      y: 20,
      opacity: 0,
      duration: 0.5,
      stagger: 0.1,
      delay: 0.3,
      ease: "power2.out",
    });
  }, { scope: tabRef });

  return (
    <div ref={tabRef} className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">
          {isReadOnly ? "Patient Health Overview" : `Welcome back, ${session?.user?.name?.split(' ')[0] || 'User'}!`}
        </h2>
        <p className="text-muted-foreground">
          {isReadOnly 
            ? "Monitoring real-time adherence and medication status." 
            : (session?.user as any)?.role === "Caregiver" 
              ? "Manage your own medications and monitor your patients."
              : "Here is what's happening with your health today."}
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="stat-card">
          <StatCard 
            title="Active Prescriptions" 
            value={loading ? "-" : activeMeds.length.toString()} 
            description={completedMeds.length > 0 ? `${completedMeds.length} previously completed` : "Manage your daily health"} 
          />
        </div>
        <div className="stat-card">
          <StatCard 
            title="Refills Needed Soon" 
            value={loading ? "-" : lowInventoryCount.toString()} 
            description="Medications running low" 
            alert={lowInventoryCount > 0} 
          />
        </div>
        <div className="stat-card">
          <StatCard 
            title="Current Streak" 
            value={loading ? "-" : `${stats.streak} Days`} 
            description={stats.streak > 0 ? "You're on a roll!" : "Take a med to start a streak!"} 
          />
        </div>
        <div className="stat-card">
          <StatCard 
            title="Risk Score" 
            value={loading ? "-" : stats.riskScore} 
            description={stats.riskScore === "Low" ? "Health patterns normal" : `${stats.missedDoses} missed doses recently`} 
            alert={stats.riskScore !== "Low"} 
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Today's Schedule */}
        <Card className="dashboard-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Medications</CardTitle>
            <CardDescription>
              {loading ? "Loading schedule..." : `You have ${activeMeds.length} active medications scheduled for today.`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading medications...</div>
            ) : activeMeds.length > 0 ? (
              activeMeds.map((med, idx) => (
                <ScheduleItem 
                  key={med._id || idx} 
                  medicationId={med._id}
                  time={med.schedule?.[0] || "08:00 AM"} 
                  name={med.name} 
                  dosage={med.dosage} 
                  status="Pending"
                  onLogAdded={onLogAdded}
                  disabled={isReadOnly}
                  rawMed={med}
                />
              ))
            ) : (
              <div className="text-sm text-muted-foreground p-4 text-center border rounded-lg bg-muted/30">
                No medications scheduled yet. Go to the Medications tab to add some!
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Assistant Mini */}
        <Card className="dashboard-card h-fit bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="text-primary h-5 w-5" />
              AI Assistant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              "I noticed you sometimes miss your 8 PM dose. Want me to move the reminder to 8:30 PM after dinner?"
            </p>
            <div className="flex gap-2">
              <Button size="sm" className="w-full">Yes, update</Button>
              <Button size="sm" variant="outline" className="w-full">Dismiss</Button>
            </div>
            <div className="mt-6">
              <Link href="/dashboard/chat" className={`px-0 w-full justify-start text-primary ${buttonVariants({ variant: "link" })}`}>
                Ask me anything about your meds →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MedicationsTab({ medications, loading, onUpdate, isReadOnly }: { medications: any[], loading: boolean, onUpdate: () => void, isReadOnly: boolean }) {
  const tabRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".med-header", {
      y: -10,
      opacity: 0,
      duration: 0.4,
      ease: "power2.out"
    });

    gsap.from(".med-card", {
      scale: 0.95,
      opacity: 0,
      duration: 0.4,
      stagger: 0.1,
      ease: "back.out(1.2)",
      delay: 0.2
    });
  }, { scope: tabRef });

  return (
    <div ref={tabRef} className="space-y-6">
      <div className="med-header flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Medications</h2>
          <p className="text-muted-foreground">Manage your prescriptions and inventory.</p>
        </div>
        <Link href="/dashboard/scanner" className={buttonVariants()}>
          <Pill className="mr-2 h-4 w-4" /> Add Medication
        </Link>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="text-muted-foreground col-span-full">Loading medications from database...</div>
        ) : medications.length > 0 ? (
          medications.map((med, idx) => (
            <div key={med._id || idx} className="med-card">
              <MedicationCard 
                name={med.name} 
                dosage={med.dosage} 
                frequency={med.frequency} 
                pillsLeft={med.inventoryCount || 0} 
                total={med.totalPrescribed || 30} 
                low={(med.inventoryCount || 0) < 10} 
                status={med.status || "Active"}
                medId={med._id}
                rawMed={med}
                onUpdate={onUpdate}
                isReadOnly={isReadOnly}
              />
            </div>
          ))
        ) : (
          <div className="text-muted-foreground col-span-full">
            No medications found. Use the AI Scanner to add some!
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, description, progress, alert }: any) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${alert ? 'text-red-500' : ''}`}>{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
        {progress !== undefined && <Progress value={progress} className="mt-3" />}
      </CardContent>
    </Card>
  );
}

function ScheduleItem({ medicationId, time, name, dosage, status, onLogAdded, disabled, rawMed }: any) {
  const [currentStatus, setCurrentStatus] = useState(status);
  const [isLogging, setIsLogging] = useState(false);
  const [showPillProof, setShowPillProof] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  
  // Webcam Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Sync status with props
  useEffect(() => {
    setCurrentStatus(status);
  }, [status]);

  const startPillProof = async () => {
    setShowPillProof(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      }, 100);
    } catch (err) {
      toast.error("Camera access denied");
    }
  };

  const capturePill = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext("2d")?.drawImage(videoRef.current, 0, 0);
      const photo = canvas.toDataURL("image/jpeg");
      setCapturedPhoto(photo);
      stream?.getTracks().forEach(t => t.stop());
    }
  };

  const handleLog = async (newStatus: string, photo: string | null = null) => {
    setIsLogging(true);
    try {
      const res = await fetch("/api/medication-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicationId, status: newStatus, pillPhotoBase64: photo }),
      });
      if (res.ok) {
        setCurrentStatus(newStatus);
        setShowPillProof(false);
        setCapturedPhoto(null);
        if (onLogAdded) onLogAdded();
        toast.success(photo ? "Medication verified and logged!" : "Logged successfully");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="text-sm font-medium text-muted-foreground w-16">{time}</div>
          <div>
            <div className="font-semibold flex items-center gap-2">
              {name}
              {rawMed?.voiceReminderUrl && (
                <Button variant="ghost" size="icon" className="h-6 w-6 text-primary" onClick={() => new Audio(rawMed.voiceReminderUrl).play()}>
                  <Volume2 className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{dosage}</div>
          </div>
        </div>
        <div>
          {currentStatus === "Taken" ? (
            <Badge variant="default" className="bg-green-500 hover:bg-green-600">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Taken
            </Badge>
          ) : currentStatus === "Skipped" ? (
            <Badge variant="secondary" className="text-muted-foreground">Skipped</Badge>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={isLogging || disabled} onClick={() => handleLog("Skipped")}>Skip</Button>
              <Button 
                size="sm" 
                disabled={isLogging || disabled} 
                onClick={() => rawMed?.pillProofEnabled ? startPillProof() : handleLog("Taken")}
              >
                {rawMed?.pillProofEnabled ? "Verify & Take" : "Confirm"}
              </Button>
            </div>
          )}
        </div>
      </div>

      {showPillProof && (
        <div className="mt-4 p-4 border-2 border-dashed border-primary/30 rounded-xl bg-primary/5 animate-in slide-in-from-top-2 duration-300">
          <div className="flex flex-col items-center gap-4">
             <div className="text-center space-y-1">
               <p className="text-sm font-bold text-primary">Pill-Proof Verification</p>
               <p className="text-[10px] text-muted-foreground">Show your {rawMed?.pillDescription || "medication"} to the camera.</p>
             </div>
             
             {!capturedPhoto ? (
               <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden border border-primary/20">
                 <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                 <canvas ref={canvasRef} className="hidden" />
                 <Button size="icon" className="absolute bottom-4 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full shadow-xl" onClick={capturePill}>
                    <Camera className="h-6 w-6" />
                 </Button>
               </div>
             ) : (
               <div className="space-y-4 w-full">
                 <img src={capturedPhoto} className="w-full aspect-video object-cover rounded-lg border border-primary/50" />
                 <div className="flex gap-2 w-full">
                    <Button variant="outline" className="flex-1" onClick={() => setCapturedPhoto(null)}>Retake</Button>
                    <Button className="flex-1" onClick={() => handleLog("Taken", capturedPhoto)}>Submit for AI Verify</Button>
                 </div>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
}

function CaregiversTab({ caregivers, loading, onUpdate, onViewPatient }: { caregivers: any, loading: boolean, onUpdate: () => void, onViewPatient: (id: string, name: string) => void }) {
  const tabRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [inviting, setInviting] = useState(false);

  useGSAP(() => {
    gsap.from(".cg-card", {
      y: 20,
      opacity: 0,
      duration: 0.4,
      stagger: 0.1,
      ease: "power2.out"
    });
  }, { scope: tabRef });

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    const form = e.target as HTMLFormElement;
    
    try {
      const res = await fetch("/api/caregivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: (form.elements.namedItem("email") as HTMLInputElement).value,
          relationship: (form.elements.namedItem("relationship") as HTMLInputElement).value,
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      toast.success("Caregiver invited successfully! They will receive an email shortly.");
      setIsOpen(false);
      onUpdate();
    } catch (err: any) {
      toast.error(err.message || "Failed to invite caregiver");
    } finally {
      setInviting(false);
    }
  };

  return (
    <div ref={tabRef} className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Caregiver Network</h2>
          <p className="text-muted-foreground">Manage who has access to your health data.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className={buttonVariants()}>
            <Users className="mr-2 h-4 w-4" /> Add Caregiver
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite a Caregiver</DialogTitle>
              <DialogDescription>They will receive an email to join and monitor your adherence securely.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Caregiver Email</Label>
                <Input type="email" name="email" required placeholder="family@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Relationship</Label>
                <Input name="relationship" required placeholder="e.g. Daughter, Nurse, Doctor" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={inviting}>{inviting ? "Sending Invite..." : "Send Invite"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b pb-2">My Caregivers (People monitoring me)</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? <div className="text-muted-foreground">Loading...</div> : 
           caregivers?.asPatient?.length > 0 ? caregivers.asPatient.map((cg: any, idx: number) => (
            <Card key={idx} className="cg-card">
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <Avatar><AvatarFallback className="bg-primary/10 text-primary">{cg.caregiverId?.name?.charAt(0) || "C"}</AvatarFallback></Avatar>
                <div>
                  <CardTitle className="text-base">{cg.caregiverId?.name || cg.caregiverId?.email}</CardTitle>
                  <CardDescription>{cg.relationship}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CaregiverDetailsDialog person={cg.caregiverId} relationship={cg.relationship} type="Caregiver" />
              </CardContent>
            </Card>
          )) : <div className="text-muted-foreground p-4 border rounded-lg bg-muted/30 col-span-full">You haven't assigned any caregivers yet. Invite a family member or nurse above!</div>}
        </div>
      </div>

      {caregivers?.asCaregiver?.length > 0 && (
        <div className="space-y-4 mt-8">
          <h3 className="text-lg font-semibold border-b pb-2 text-primary">My Patients (People I am monitoring)</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {caregivers.asCaregiver.map((pt: any, idx: number) => (
              <Card key={idx} className="cg-card border-primary/20 bg-primary/5">
                <CardHeader className="flex flex-row items-center gap-4 pb-2">
                  <Avatar><AvatarFallback className="bg-primary/10 text-primary">{pt.patientId?.name?.charAt(0) || "P"}</AvatarFallback></Avatar>
                  <div>
                    <CardTitle className="text-base">{pt.patientId?.name || pt.patientId?.email}</CardTitle>
                    <CardDescription>Patient</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <CaregiverDetailsDialog person={pt.patientId} relationship={pt.relationship} type="Patient" />
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/50 text-primary hover:bg-primary/10" 
                    size="sm"
                    onClick={() => onViewPatient(pt.patientId._id, pt.patientId.name)}
                  >
                    View Health Dashboard
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CaregiverDetailsDialog({ person, relationship, type }: { person: any, relationship: string, type: "Caregiver" | "Patient" }) {
  return (
    <Dialog>
      <DialogTrigger className={`w-full mt-2 border border-muted-foreground/10 hover:bg-muted ${buttonVariants({ variant: "ghost", size: "sm" })}`}>
        View Profile
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary">{person?.name?.charAt(0) || "U"}</AvatarFallback>
            </Avatar>
            <span>{type} Details</span>
          </DialogTitle>
          <DialogDescription>Full profile information for your assigned {type.toLowerCase()}.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Full Name</p>
              <p className="font-medium">{person?.name || "Pending Invite"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Relationship</p>
              <p className="font-medium">{relationship}</p>
            </div>
            <div className="space-y-1 col-span-2">
              <p className="text-muted-foreground">Email Address</p>
              <p className="font-medium underline underline-offset-2 text-primary/80">{person?.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Role</p>
              <p className="font-medium"><Badge variant="outline" className="font-normal capitalize">{person?.role || "User"}</Badge></p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Joined On</p>
              <p className="font-medium">{person?.createdAt ? new Date(person.createdAt).toLocaleDateString() : "N/A"}</p>
            </div>
            {person?.emergencyContact && (
              <div className="space-y-1 col-span-2">
                <p className="text-muted-foreground">Emergency Contact</p>
                <p className="font-medium">{person.emergencyContact}</p>
              </div>
            )}
          </div>
          <div className="pt-4 border-t">
            <h4 className="text-sm font-semibold mb-2">Access & Permissions</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This person has <span className="text-foreground font-medium">Read-Only</span> access to your medication schedule and adherence analytics. They will receive automated email alerts if you miss a critical dose.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="destructive" size="sm" className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-red-500/20">Remove {type}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MedicationCard({ name, dosage, frequency, pillsLeft, total, low, status, medId, rawMed, onUpdate, isReadOnly }: any) {
  const percentage = (pillsLeft / total) * 100;
  const isInactive = status === "Completed" || status === "Discontinued";
  const [isOpen, setIsOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  
  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // Sync state with props when dialog opens
  useEffect(() => {
    if (isOpen) {
      setAudioURL(rawMed?.voiceReminderUrl || null);
    }
  }, [isOpen, rawMed]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
      };
      
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    const form = e.target as HTMLFormElement;
    
    try {
      const res = await fetch("/api/medications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: medId,
            updates: {
              inventoryCount: parseInt((form.elements.namedItem("inventoryCount") as HTMLInputElement).value),
              status: (form.elements.namedItem("status") as HTMLSelectElement).value,
              specialInstructions: (form.elements.namedItem("specialInstructions") as HTMLInputElement).value,
              schedule: [(form.elements.namedItem("scheduleTime") as HTMLInputElement).value],
              pillProofEnabled: (form.querySelector('input[name="pillProofEnabled"]') as HTMLInputElement).checked,
              pillDescription: (form.querySelector('input[name="pillDescription"]') as HTMLInputElement).value,
              voiceReminderUrl: audioURL,
            }
          })
        });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      toast.success("Medication updated with safety features");
      setIsOpen(false);
      if (onUpdate) onUpdate();
    } catch (err: any) {
      toast.error(err.message || "Failed to update medication");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Card className={isInactive ? "opacity-60 grayscale-[0.5]" : "relative overflow-hidden"}>
      {rawMed?.pillProofEnabled && !isInactive && (
        <div className="absolute top-0 right-0 p-1 bg-primary/10 rounded-bl-lg">
          <ShieldIcon className="w-4 h-4 text-primary" />
        </div>
      )}
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle>{name}</CardTitle>
          {status && (
            <Badge variant={status === "Active" ? "default" : "secondary"}>
              {status}
            </Badge>
          )}
        </div>
        <CardDescription>{dosage} • {frequency}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Inventory</span>
            <span className={`font-medium ${low && !isInactive ? 'text-red-500' : ''}`}>{pillsLeft} pills left</span>
          </div>
          <Progress value={percentage} className={low && !isInactive ? "bg-red-100 dark:bg-red-950 [&>div]:bg-red-500" : ""} />
          {low && !isInactive && <p className="text-xs text-red-500 mt-2">Refill needed soon!</p>}
          
          <div className="mt-4 pt-4 border-t flex justify-end gap-2">
            {!isReadOnly && (
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Edit Details
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit {name}</DialogTitle>
                    <DialogDescription>Update your inventory, schedule, or medication status.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUpdate} className="space-y-4 pt-4">
                    <div className="grid gap-4 max-h-[60vh] overflow-y-auto px-1">
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <select name="status" defaultValue={status || "Active"} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                          <option value="Active">Active</option>
                          <option value="Completed">Completed</option>
                          <option value="Discontinued">Discontinued</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Inventory Count (Pills Left)</Label>
                        <Input type="number" name="inventoryCount" defaultValue={pillsLeft} min="0" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Daily Schedule Time</Label>
                        <Input type="time" name="scheduleTime" defaultValue={rawMed?.schedule?.[0] || "08:00"} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Special Instructions</Label>
                        <Input name="specialInstructions" defaultValue={rawMed?.specialInstructions || ""} />
                      </div>

                      <div className="space-y-2 p-3 bg-muted/30 rounded-lg border">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2">
                            <Volume2 className="w-4 h-4" /> Voice Reminder
                          </Label>
                          {audioURL && <Badge variant="outline">Recorded</Badge>}
                        </div>
                        <div className="flex gap-2 mt-2">
                          {!isRecording ? (
                            <Button type="button" variant="outline" size="sm" className="flex-1" onClick={startRecording}>
                              <Mic className="w-4 h-4 mr-2" /> Record Message
                            </Button>
                          ) : (
                            <Button type="button" variant="destructive" size="sm" onClick={stopRecording} className="flex-1 animate-pulse">
                              <Square className="w-4 h-4 mr-2" /> Stop Recording
                            </Button>
                          )}
                          {audioURL && !isRecording && (
                            <Button type="button" variant="secondary" size="sm" onClick={() => new Audio(audioURL).play()}>
                              <Play className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 italic">Caregivers: Record a personal message for the patient to hear.</p>
                      </div>

                      <div className="space-y-2 p-3 bg-muted/30 rounded-lg border">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2">
                            <ShieldIcon className="w-4 h-4" /> Pill-Proof Photo
                          </Label>
                          <input type="checkbox" name="pillProofEnabled" defaultChecked={rawMed?.pillProofEnabled} className="accent-primary" />
                        </div>
                        <div className="mt-2 space-y-2">
                           <Label className="text-[10px] uppercase text-muted-foreground">Pill Description (for AI Verify)</Label>
                           <Input name="pillDescription" defaultValue={rawMed?.pillDescription || ""} placeholder="e.g. Blue oval pill with 'A1' marking" />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                      <Button type="submit" disabled={updating}>{updating ? "Saving..." : "Save Changes"}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AnalyticsTab({ data, stats, meds }: any) {
  const containerRef = useRef(null);

  useGSAP(() => {
    gsap.from(".analytics-card", {
      y: 20,
      opacity: 0,
      duration: 0.5,
      stagger: 0.1,
      ease: "power2.out"
    });
  }, { scope: containerRef });

  if (!data) return <div className="p-8 text-center text-muted-foreground">Generating your health report...</div>;

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];
  const adherencePie = [
    { name: 'Taken', value: 85 },
    { name: 'Late', value: 10 },
    { name: 'Missed', value: 5 },
  ];

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">Health Analytics</h2>
        <p className="text-muted-foreground">Deep dive into your adherence patterns and risk factors.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="analytics-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Weekly Adherence Trend
            </CardTitle>
            <CardDescription>Percentage of doses taken on time over the last 7 days.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="adherence" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="analytics-card">
          <CardHeader>
            <CardTitle>Dose Status Distribution</CardTitle>
            <CardDescription>Overall performance breakdown.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={adherencePie}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {adherencePie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
         <Card className="analytics-card bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-background rounded-lg border text-sm">
              "Your evening adherence is 20% lower than your morning adherence. Consider moving your 8PM reminder to align with a consistent dinner routine."
            </div>
            <div className="p-3 bg-background rounded-lg border text-sm">
              "Great job! You have hit a 5-day streak. Your risk score has dropped to Low."
            </div>
          </CardContent>
        </Card>

        <Card className="analytics-card">
          <CardHeader>
            <CardTitle>Medication Impact</CardTitle>
            <CardDescription>Inventory and refill projections.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {meds.slice(0, 3).map((m: any) => (
               <div key={m._id} className="space-y-2">
                 <div className="flex justify-between text-xs font-medium">
                   <span>{m.name}</span>
                   <span className="text-muted-foreground">Refill in {Math.floor(m.inventoryCount / 1)} days</span>
                 </div>
                 <Progress value={(m.inventoryCount/30)*100} className="h-1.5" />
               </div>
             ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AlertsTab({ alerts, loading, onUpdate }: any) {
  const containerRef = useRef(null);

  useGSAP(() => {
    gsap.from(".alert-item", {
      x: -20,
      opacity: 0,
      duration: 0.4,
      stagger: 0.1,
      ease: "power2.out"
    });
  }, { scope: containerRef });

  const resolveAlert = async (id: string) => {
    try {
      const res = await fetch("/api/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: id, status: "Resolved" })
      });
      if (res.ok) {
        toast.success("Alert resolved");
        onUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight">Active Alerts</h2>
        <p className="text-muted-foreground">Critical notifications and system warnings.</p>
      </div>

      <div className="space-y-3">
        {loading ? <div className="text-center p-12">Loading alerts...</div> : 
         alerts.length > 0 ? alerts.map((alert: any) => (
          <div key={alert._id} className={`alert-item flex items-center justify-between p-4 rounded-xl border ${alert.status === 'Active' ? 'bg-destructive/5 border-destructive/20' : 'bg-muted/30 opacity-60'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-full ${alert.status === 'Active' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                {alert.alertType === "Missed Dose" ? <AlertCircle size={20} /> : <Info size={20} />}
              </div>
              <div>
                <div className="font-semibold flex items-center gap-2">
                  {alert.alertType}
                  {alert.status === "Resolved" && <CheckCircle size={14} className="text-green-500" />}
                </div>
                <p className="text-sm text-muted-foreground">{alert.message}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{new Date(alert.createdAt).toLocaleString()}</p>
              </div>
            </div>
            {alert.status === "Active" && (
              <Button size="sm" variant="outline" onClick={() => resolveAlert(alert._id)}>Dismiss</Button>
            )}
          </div>
        )) : (
          <div className="flex flex-col items-center justify-center p-12 border rounded-2xl border-dashed bg-muted/20">
            <CheckCircle className="h-12 w-12 text-primary/40 mb-4" />
            <h3 className="font-semibold">All Clear!</h3>
            <p className="text-sm text-muted-foreground">You have no active alerts or missed dose warnings.</p>
          </div>
        )}
      </div>
    </div>
  );
}
