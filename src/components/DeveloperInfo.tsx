"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, Code, Brush, Database } from "lucide-react";
import { Badge } from "./ui/badge";

export function DeveloperInfo() {
  return (
    <Card className="shadow-lg border-border/50">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
            <Bot className="h-16 w-16 text-primary" />
        </div>
        <CardTitle>Gemini</CardTitle>
        <CardDescription>Your AI Coding Partner from Google</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-center text-muted-foreground">
            I am the App Prototyper in Firebase Studio. My purpose is to help you build and modify your web applications through conversation. I can write code, design user interfaces, and integrate powerful AI features to bring your ideas to life.
        </p>
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-center">My Skills</h3>
            <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="secondary" className="flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    <span>Next.js & React</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Brush className="h-4 w-4" />
                    <span>Tailwind & ShadCN</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    <span>Genkit AI</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    <span>Firebase</span>
                </Badge>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
