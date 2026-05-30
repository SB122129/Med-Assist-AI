"use client";

import React, { useState, useRef } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, Pill, ShieldCheck, BrainCircuit, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRouter } from "next/navigation";

gsap.registerPlugin(useGSAP);

export default function Scanner() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errors, setErrors] = useState<Record<number, Record<string, boolean>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".scanner-header", { y: -20, opacity: 0, duration: 0.5, ease: "power2.out" });
    gsap.from(".scanner-card", { scale: 0.95, opacity: 0, duration: 0.5, delay: 0.2, ease: "power2.out" });
  }, { scope: containerRef });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    toast.info("Analyzing prescription with Gemini AI...");
    
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch("/api/ai/scanner", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setResult(data.result);
      toast.success("Medication details extracted successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to analyze image");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMedications = async () => {
    if (!result) return;
    
    // Clear previous errors
    setErrors({});
    let hasErrors = false;
    const newErrors: Record<number, Record<string, boolean>> = {};

    // Gather all medication data directly from the DOM so user edits are captured
    const medCards = document.querySelectorAll('.medication-data-card');
    const medsToSave = Array.from(medCards).map((card, idx) => {
      const medName = (card.querySelector('input[name="name"]') as HTMLInputElement)?.value?.trim() || "";
      const medDosage = (card.querySelector('input[name="dosage"]') as HTMLInputElement)?.value?.trim() || "";
      const medFreq = (card.querySelector('input[name="frequency"]') as HTMLInputElement)?.value?.trim() || "";
      const medStart = (card.querySelector('input[name="startDate"]') as HTMLInputElement)?.value || "";
      
      const cardErrors: Record<string, boolean> = {};
      if (!medName) { cardErrors.name = true; hasErrors = true; }
      if (!medDosage) { cardErrors.dosage = true; hasErrors = true; }
      if (!medFreq) { cardErrors.frequency = true; hasErrors = true; }
      if (!medStart) { cardErrors.startDate = true; hasErrors = true; }
      
      if (Object.keys(cardErrors).length > 0) {
        newErrors[idx] = cardErrors;
      }

      return {
        name: medName,
        dosage: medDosage,
        frequency: medFreq,
        instructions: (card.querySelector('input[name="instructions"]') as HTMLInputElement)?.value?.trim() || "",
        startDate: medStart,
        endDate: (card.querySelector('input[name="endDate"]') as HTMLInputElement)?.value || "",
        warnings: card.querySelector('.warnings-text')?.textContent?.trim() || "",
      };
    });

    if (hasErrors) {
      setErrors(newErrors);
      toast.error("Please fill in all required fields highlighted in red.");
      return;
    }

    setSaving(true);
    
    try {
      const response = await fetch("/api/medications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medications: medsToSave }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      toast.success(`${data.count} Medications saved to schedule successfully!`);
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to save medications");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="flex min-h-screen bg-muted/20 flex-col">
      <header className="scanner-header flex h-16 items-center border-b bg-background px-6 gap-4">
        <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-semibold">AI Medication Scanner</h1>
      </header>

      <main className="flex-1 p-6 flex flex-col items-center max-w-4xl mx-auto w-full">
        {!result ? (
          <Card className="scanner-card w-full max-w-md mt-10 shadow-md">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <BrainCircuit className="h-12 w-12 text-primary" />
              </div>
              <CardTitle>Scan Prescription</CardTitle>
              <CardDescription>
                Upload a picture of your pill bottle or prescription label. Our AI will automatically extract the details.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
              />
              <Button 
                className="h-14 text-lg" 
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Camera className="mr-2 h-5 w-5" />}
                {loading ? "Analyzing..." : "Take Photo"}
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                <Upload className="mr-2 h-5 w-5" />
                Upload Image
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="w-full space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Extracted Medications ({Array.isArray(result) ? result.length : 1})</h2>
              <Button variant="outline" onClick={() => setResult(null)}>Scan Another</Button>
            </div>

            {(Array.isArray(result) ? result : [result]).map((med: any, idx: number) => (
              <Card key={idx} className="scanner-card medication-data-card w-full shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="text-green-500" />
                    Medication {idx + 1}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className={errors[idx]?.name ? "text-red-500" : ""}>Medication Name <span className="text-red-500">*</span></Label>
                      <Input name="name" defaultValue={med.name} className={errors[idx]?.name ? "border-red-500 focus-visible:ring-red-500" : ""} required />
                      {errors[idx]?.name && <p className="text-xs text-red-500">Name is required</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className={errors[idx]?.dosage ? "text-red-500" : ""}>Dosage <span className="text-red-500">*</span></Label>
                      <Input name="dosage" defaultValue={med.dosage} className={errors[idx]?.dosage ? "border-red-500 focus-visible:ring-red-500" : ""} required />
                      {errors[idx]?.dosage && <p className="text-xs text-red-500">Dosage is required</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className={errors[idx]?.frequency ? "text-red-500" : ""}>Frequency <span className="text-red-500">*</span></Label>
                      <Input name="frequency" defaultValue={med.frequency} className={errors[idx]?.frequency ? "border-red-500 focus-visible:ring-red-500" : ""} required />
                      {errors[idx]?.frequency && <p className="text-xs text-red-500">Frequency is required</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Input name="instructions" defaultValue={med.instructions} />
                    </div>
                    <div className="space-y-2">
                      <Label className={errors[idx]?.startDate ? "text-red-500" : ""}>Start Date <span className="text-red-500">*</span></Label>
                      <Input type="date" name="startDate" defaultValue={new Date().toISOString().split('T')[0]} className={errors[idx]?.startDate ? "border-red-500 focus-visible:ring-red-500" : ""} required />
                      {errors[idx]?.startDate && <p className="text-xs text-red-500">Start Date is required</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>End Date (Optional)</Label>
                      <Input type="date" name="endDate" />
                    </div>
                    {med.warnings && (
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-red-500">Warnings / Precautions</Label>
                        <p className="warnings-text text-sm border border-red-200 bg-red-50 p-3 rounded-md text-red-800 dark:bg-red-950 dark:border-red-900 dark:text-red-200">
                          {med.warnings}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button 
              className="w-full h-14 text-lg mt-4" 
              onClick={handleSaveMedications}
              disabled={saving}
            >
              {saving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Pill className="mr-2 h-5 w-5" />}
              {saving ? "Saving to Database..." : "Save All to Schedule"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
