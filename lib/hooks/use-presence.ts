"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

interface PresenceState {
  [userId: string]: {
    user_id: string;
    online_at: string;
    user_metadata?: any;
  }[];
}

export function usePresence() {
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [presenceState, setPresenceState] = useState<PresenceState>({});

  const supabase = createClient();

  useEffect(() => {
    let channel: RealtimeChannel;

    const setupPresence = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      channel = supabase.channel("online-users", {
        config: {
          presence: {
            key: user.id,
          },
        },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          const newState = channel.presenceState() as PresenceState;
          setPresenceState(newState);
          const onlineUserIds = Object.keys(newState);
          setOnlineUsers(onlineUserIds);
        })
        .on("presence", { event: "join" }, ({ key, newPresences }) => {
          console.log("User joined:", key, newPresences);
        })
        .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
          console.log("User left:", key, leftPresences);
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            await channel.track({
              user_id: user.id,
              online_at: new Date().toISOString(),
            });
          }
        });
    };

    setupPresence();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  return { onlineUsers, presenceState };
}