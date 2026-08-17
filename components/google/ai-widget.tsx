"use client";

import { useState } from "react";
import { askAdminAI } from "@/app/actions/ai-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Send, MessageSquare, X } from "lucide-react";

export function AdminAIWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatLog, setChatLog] = useState<{ sender: "user" | "ai"; text: string }[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const userQuery = question;
    setQuestion("");
    setChatLog((prev) => [...prev, { sender: "user", text: userQuery }]);
    setLoading(true);

    const result = await askAdminAI(userQuery);

    setChatLog((prev) => [...prev, { sender: "ai", text: result.answer }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full h-14 w-14 shadow-lg flex items-center justify-center bg-primary text-primary-foreground hover:scale-105 transition-transform"
        >
          <Sparkles className="h-6 w-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="w-90 sm:w-100 shadow-2xl border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Sparkles className="h-4 w-4 text-primary" /> Admin AI Assistant
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <div className="h-75 overflow-y-auto space-y-3 p-3 rounded-lg border bg-muted/30 text-sm">
              {chatLog.length === 0 ? (
                <div className="text-center py-16 space-y-1 text-muted-foreground">
                  <MessageSquare className="h-6 w-6 mx-auto opacity-40" />
                  <p className="text-xs font-medium">Ask me anything about your database!</p>
                </div>
              ) : (
                chatLog.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        msg.sender === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-background border shadow-xs text-foreground whitespace-pre-wrap"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-background border shadow-xs rounded-xl px-3 py-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> Analyzing records...
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                placeholder="Ask about products, stock, etc..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={loading}
                className="text-xs h-9"
              />
              <Button type="submit" size="sm" disabled={loading || !question.trim()} className="h-9 px-3">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}