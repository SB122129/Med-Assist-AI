"use client";

import React, { useState, useRef, useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BrainCircuit, Send, ArrowLeft, Loader2, Bot, User } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! I'm your MediGuard AI assistant. I can answer questions about your medications, schedules, and drug interactions. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".chat-header", { y: -20, opacity: 0, duration: 0.5, ease: "power2.out" });
    gsap.from(".chat-input-area", { y: 20, opacity: 0, duration: 0.5, delay: 0.2, ease: "power2.out" });
  }, { scope: containerRef });

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  useEffect(() => {
    if (messages.length > 0) {
      const lastMessageIndex = messages.length - 1;
      gsap.fromTo(
        `.message-${lastMessageIndex}`, 
        { opacity: 0, y: 10, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.5)" }
      );
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMessage,
          medicationContext: "The user is currently taking Metformin (500mg, twice daily) and Lisinopril (10mg, once daily)."
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setMessages(prev => [...prev, { role: "ai", text: data.result }]);
    } catch (error: any) {
      toast.error(error.message || "Failed to get response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="flex h-screen bg-muted/20 flex-col">
      <header className="chat-header flex h-16 items-center border-b bg-background px-6 gap-4 shrink-0">
        <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">MediGuard Assistant</h1>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col p-4 md:p-6 max-w-4xl mx-auto w-full">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-${idx} flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "ai" && (
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
              )}
              <div className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                msg.role === "user" 
                  ? "bg-primary text-primary-foreground rounded-tr-sm" 
                  : "bg-card border shadow-sm rounded-tl-sm text-card-foreground whitespace-pre-wrap"
              }`}>
                {msg.text}
              </div>
              {msg.role === "user" && (
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Bot className="h-5 w-5 text-primary" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-card border shadow-sm rounded-tl-sm flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground text-sm">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <Card className="chat-input-area shrink-0 shadow-md">
          <CardContent className="p-2">
            <form onSubmit={sendMessage} className="flex gap-2">
              <Input 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your medications, missed doses, or side effects..."
                className="border-0 focus-visible:ring-0 shadow-none text-base"
                disabled={loading}
              />
              <button type="submit" disabled={!input.trim() || loading} className={`shrink-0 ${buttonVariants({ size: "icon" })}`}>
                <Send className="h-5 w-5" />
              </button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
