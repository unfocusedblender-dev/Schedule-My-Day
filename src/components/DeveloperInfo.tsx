"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, Code, Brush, Database, User, Calendar, CheckSquare, Bell, CloudOff, Smartphone } from "lucide-react";
import { Badge } from "./ui/badge";

export function DeveloperInfo() {
  return (
    <Card className="shadow-lg border-border/50">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
            <User className="h-16 w-16 text-primary" />
        </div>
        <CardTitle>Abhay Gupta</CardTitle>
        <CardDescription>Thanks for using Day Weaver!</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-center">App Features</h3>
            <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="secondary" className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4" />
                    <span>Task Scheduling</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Weekly Class Schedule</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    <span>AI Time Suggestions</span>
                </Badge>
                 <Badge variant="secondary" className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    <span>Notifications & Alarms</span>
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-2">
                    <CloudOff className="h-4 w-4" />
                    <span>Offline Functionality</span>
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    <span>Installable on Mobile</span>
                </Badge>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
