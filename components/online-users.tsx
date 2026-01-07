"use client";

import { usePresence } from "@/lib/hooks/use-presence";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export function OnlineUsers() {
  const { onlineUsers } = usePresence();
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({});

  const supabase = createClient();

  useEffect(() => {
    const fetchUserProfiles = async () => {
      if (onlineUsers.length === 0) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", onlineUsers);

      if (error) {
        console.error("Error fetching user profiles:", error);
        return;
      }

      const profileMap = data?.reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, UserProfile>) || {};

      setUserProfiles(profileMap);
    };

    fetchUserProfiles();
  }, [onlineUsers]);

  if (onlineUsers.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5" />
          Online Users ({onlineUsers.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {onlineUsers.map((userId) => {
            const profile = userProfiles[userId];
            return (
              <div key={userId} className="flex items-center gap-2">
                <div className="relative">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profile?.avatar_url || undefined} />
                    <AvatarFallback className="text-xs">
                      {profile?.full_name?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <span className="text-sm font-medium">
                  {profile?.full_name || "Unknown User"}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Real-time presence powered by Supabase Realtime
        </p>
      </CardContent>
    </Card>
  );
}