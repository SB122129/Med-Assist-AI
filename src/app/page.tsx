"use client";

import { useRef } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, HeartPulse, Clock, BrainCircuit, ActivitySquare, AlertTriangle } from "lucide-react";
import { useSession } from "next-auth/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Home() {
  const { data: session } = useSession();
  const containerRef = useRef<HTMLDivElement>(null);
  
  useGSAP(() => {
    // Hero Animation
    gsap.from(".hero-element", {
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.2,
      ease: "power3.out",
    });

    // Feature Cards Scroll Animation
    gsap.from(".feature-card", {
      scrollTrigger: {
        trigger: ".features-grid",
        start: "top 80%",
      },
      y: 50,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
    });
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">MediGuard AI</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <ModeToggle />
            {session ? (
              <Link href="/dashboard" className={buttonVariants()}>Go to Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className={buttonVariants({ variant: "outline" })}>Sign In</Link>
                <Link href="/register" className={buttonVariants()}>Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile Navigation */}
          <div className="flex md:hidden items-center gap-2">
            <ModeToggle />
            <Sheet>
              <SheetTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent side="right" className="w-[250px] sm:w-[300px]">
                <div className="flex flex-col gap-6 mt-10">
                  <div className="flex items-center gap-2 px-2">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold tracking-tight">MediGuard AI</span>
                  </div>
                  <nav className="flex flex-col gap-4">
                    {session ? (
                      <Link href="/dashboard" className={buttonVariants({ className: "w-full justify-start" })}>
                        Go to Dashboard
                      </Link>
                    ) : (
                      <>
                        <Link href="/login" className={buttonVariants({ variant: "outline", className: "w-full justify-start" })}>
                          Sign In
                        </Link>
                        <Link href="/register" className={buttonVariants({ className: "w-full justify-start" })}>
                          Get Started
                        </Link>
                      </>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="w-full py-24 md:py-32 lg:py-48 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4 md:px-8 text-center">
            <h1 className="hero-element text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Never Miss a Dose with <span className="text-primary">AI</span>
            </h1>
            <p className="hero-element mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              The smartest medication adherence and caregiver coordination platform. 
              Protecting health, predicting risks, and providing peace of mind.
            </p>
            <div className="hero-element mt-10 flex justify-center gap-4">
              {session ? (
                <Link href="/dashboard" className={`h-12 px-8 text-lg ${buttonVariants({ size: "lg" })}`}>Go to Dashboard</Link>
              ) : (
                <Link href="/register" className={`h-12 px-8 text-lg ${buttonVariants({ size: "lg" })}`}>Start for Free</Link>
              )}
            </div>
          </div>
        </section>

        <section className="w-full py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Complete Support Ecosystem</h2>
              <p className="mt-4 text-lg text-muted-foreground">More than just a reminder app.</p>
            </div>
            
            <div className="features-grid grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="feature-card">
                <FeatureCard 
                  icon={<BrainCircuit className="h-10 w-10 text-primary" />}
                  title="AI Medication Scanner"
                  description="Snap a picture of your prescription or pill bottle. Our Gemini AI instantly extracts dosage, frequency, and instructions to auto-create your schedule."
                />
              </div>
              <div className="feature-card">
                <FeatureCard 
                  icon={<Clock className="h-10 w-10 text-primary" />}
                  title="Smart Scheduling"
                  description="Customizable schedules ranging from daily to 'every X hours'. Includes a confirmation system with snooze and reason tracking for skipped doses."
                />
              </div>
              <div className="feature-card">
                <FeatureCard 
                  icon={<HeartPulse className="h-10 w-10 text-primary" />}
                  title="Caregiver Monitoring"
                  description="Assign family members or professional nurses. They get real-time dashboards to monitor adherence, with built-in escalation alerts for missed critical meds."
                />
              </div>
              <div className="feature-card">
                <FeatureCard 
                  icon={<ActivitySquare className="h-10 w-10 text-primary" />}
                  title="Adherence Analytics"
                  description="AI analyzes your habits to predict health risks and suggest better schedules if it notices you frequently miss doses at specific times."
                />
              </div>
              <div className="feature-card">
                <FeatureCard 
                  icon={<AlertTriangle className="h-10 w-10 text-primary" />}
                  title="Interaction Checker"
                  description="Ask our AI assistant if it's safe to take your meds with coffee or other drugs. Get instant warnings about dangerous combinations."
                />
              </div>
              <div className="feature-card">
                <FeatureCard 
                  icon={<ShieldCheck className="h-10 w-10 text-primary" />}
                  title="Emergency SOS & Refills"
                  description="One-tap SOS alerts with GPS. Plus, smart inventory tracking that automatically reminds you and your caregiver before pills run out."
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 md:py-12 bg-muted/40">
        <div className="container mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck className="h-5 w-5" />
            <span className="font-semibold">MediGuard AI</span>
          </div>
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © {new Date().getFullYear()} MediGuard AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="h-full border-muted/50 bg-card/50 backdrop-blur transition-all hover:shadow-md hover:border-primary/20">
      <CardHeader>
        <div className="mb-4">{icon}</div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
