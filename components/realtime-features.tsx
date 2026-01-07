"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Bell } from "lucide-react";

export function RealtimeFeatures() {
  const handleTestNotification = () => {
    alert("Real-time notifications are active! Check the bell icon in the top-right.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Real-time Features
        </CardTitle>
        <CardDescription>
          Live updates and instant notifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">User Presence</span>
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Live Notifications</span>
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Real-time Updates</span>
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          </div>
        </div>
        <div className="mt-4">
          <Button
            size="sm"
            variant="outline"
            onClick={handleTestNotification}
          >
            <Bell className="h-4 w-4 mr-2" />
            Test Notification
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          All features are powered by Supabase Realtime for instant updates.
        </p>
      </CardContent>
    </Card>
  );
}