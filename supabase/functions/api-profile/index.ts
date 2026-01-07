import { createClient } from "supabase";

interface ProfileUpdate {
  username?: string;
  full_name?: string;
  website?: string;
  bio?: string;
  preferences?: Record<string, any>;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Get user from JWT
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const url = new URL(req.url);
    const userId = url.searchParams.get("userId") || user.id;

    // Allow users to view their own profile or admins to view any profile
    const canAccess = userId === user.id || await isUserAdmin(supabase, user.id);

    if (!canAccess) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    if (req.method === "GET") {
      // Get user profile
      const { data: profile, error } = await supabase
        .from("profiles")
        .select(`
          id,
          username,
          full_name,
          avatar_url,
          website,
          bio,
          preferences,
          role,
          created_at:profiles(updated_at)
        `)
        .eq("id", userId)
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: "Profile not found" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 404,
        });
      }

      return new Response(JSON.stringify({ profile }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    } else if (req.method === "PUT") {
      // Update user profile (only self or admin)
      const canModify = userId === user.id || await isUserAdmin(supabase, user.id);

      if (!canModify) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }

      const updateData: ProfileUpdate = await req.json();

      // Validate username uniqueness if provided
      if (updateData.username) {
        const { data: existing } = await supabase
          .from("profiles")
          .select("id")
          .eq("username", updateData.username)
          .neq("id", userId)
          .single();

        if (existing) {
          return new Response(JSON.stringify({ error: "Username already taken" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", userId)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: "Failed to update profile" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        });
      }

      return new Response(JSON.stringify({ profile }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    } else {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 405,
      });
    }

  } catch (error) {
    console.error("Profile API error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

async function isUserAdmin(supabase: any, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .single();

  return !!data;
}

Deno.serve(handler);