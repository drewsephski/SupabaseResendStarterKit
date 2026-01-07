"use client";

import { createClient } from "@/lib/supabase/client";
import { Database } from "@/lib/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export function useApi() {
  const supabase = createClient();

  const getProfile = async (userId?: string): Promise<{ profile: Profile | null; error: string | null }> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { profile: null, error: "Not authenticated" };
      }

      const response = await fetch(`/api/profile${userId ? `?userId=${userId}` : ""}`, {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { profile: null, error: data.error || "Failed to fetch profile" };
      }

      return { profile: data.profile, error: null };
    } catch (err) {
      return { profile: null, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  const updateProfile = async (updates: Partial<Profile>): Promise<{ profile: Profile | null; error: string | null }> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { profile: null, error: "Not authenticated" };
      }

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        return { profile: null, error: data.error || "Failed to update profile" };
      }

      return { profile: data.profile, error: null };
    } catch (err) {
      return { profile: null, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  const getAdminStats = async (): Promise<{ stats: any; error: string | null }> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return { stats: null, error: "Not authenticated" };
      }

      const response = await fetch("/api/admin/stats", {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return { stats: null, error: data.error || "Failed to fetch stats" };
      }

      return { stats: data.stats, error: null };
    } catch (err) {
      return { stats: null, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  const getHealthStatus = async (): Promise<{ health: any; error: string | null }> => {
    try {
      const response = await fetch("/api/health");
      const data = await response.json();

      if (!response.ok) {
        return { health: null, error: data.error || "Failed to fetch health status" };
      }

      return { health: data, error: null };
    } catch (err) {
      return { health: null, error: err instanceof Error ? err.message : "Unknown error" };
    }
  };

  return {
    getProfile,
    updateProfile,
    getAdminStats,
    getHealthStatus,
  };
}