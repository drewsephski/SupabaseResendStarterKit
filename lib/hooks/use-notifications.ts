"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

interface Notification {
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  timestamp: string;
  userId?: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const supabase = createClient();

  useEffect(() => {
    let channel: RealtimeChannel;

    const setupNotifications = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      channel = supabase.channel("notifications");

      channel
        .on("broadcast", { event: "notification" }, ({ payload }) => {
          const notification: Notification = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...payload,
          };
          setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
        })
        .subscribe();
    };

    setupNotifications();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const sendNotification = async (notification: Omit<Notification, "id" | "timestamp">) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const channel = supabase.channel("notifications");
    await channel.subscribe();

    await channel.send({
      type: "broadcast",
      event: "notification",
      payload: {
        ...notification,
        userId: user.id,
      },
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return {
    notifications,
    sendNotification,
    clearNotifications,
    removeNotification,
  };
}