import { createClient } from "supabase";

interface UserUpdate {
  role?: string;
  mfa_enabled?: boolean;
  mfa_required?: boolean;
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

    // Verify admin access
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const token = authHeader.replace("Bearer ", ");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Check if user is admin
    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!adminRole) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    const url = new URL(req.url);
    const path = url.pathname.replace("/functions/v1/api-admin", "");

    if (req.method === "GET") {
      if (path === "/users") {
        // Get all users with profiles and roles
        const { data: users, error } = await supabase
          .from("profiles")
          .select(`
            id,
            username,
            full_name,
            avatar_url,
            role,
            mfa_enabled,
            mfa_required,
            created_at:profiles(updated_at),
            user_roles(role)
          `)
          .order("updated_at", { ascending: false });

        if (error) throw error;

        return new Response(JSON.stringify({ users }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      } else if (path === "/stats") {
        // Get system statistics
        const { data: userCount } = await supabase
          .from("profiles")
          .select("id", { count: "exact", head: true });

        const { data: adminCount } = await supabase
          .from("user_roles")
          .select("user_id", { count: "exact", head: true })
          .eq("role", "admin");

        const { data: auditCount } = await supabase
          .from("audit_logs")
          .select("id", { count: "exact", head: true });

        const { data: oauthCount } = await supabase
          .from("oauth_clients")
          .select("id", { count: "exact", head: true });

        return new Response(JSON.stringify({
          stats: {
            total_users: userCount || 0,
            admin_users: adminCount || 0,
            audit_entries: auditCount || 0,
            oauth_clients: oauthCount || 0,
          }
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

    } else if (req.method === "PUT") {
      if (path.startsWith("/users/")) {
        const targetUserId = path.replace("/users/", "");
        const updateData: UserUpdate = await req.json();

        // Update user role if specified
        if (updateData.role) {
          if (["user", "admin", "moderator"].includes(updateData.role)) {
            // Remove existing role
            await supabase
              .from("user_roles")
              .delete()
              .eq("user_id", targetUserId);

            // Add new role if not "user" (default)
            if (updateData.role !== "user") {
              await supabase
                .from("user_roles")
                .insert({
                  user_id: targetUserId,
                  role: updateData.role,
                  assigned_by: user.id,
                });
            }

            // Update profile role
            await supabase
              .from("profiles")
              .update({ role: updateData.role })
              .eq("id", targetUserId);
          }
        }

        // Update MFA settings
        if (updateData.mfa_enabled !== undefined || updateData.mfa_required !== undefined) {
          const profileUpdate: any = {};
          if (updateData.mfa_enabled !== undefined) profileUpdate.mfa_enabled = updateData.mfa_enabled;
          if (updateData.mfa_required !== undefined) profileUpdate.mfa_required = updateData.mfa_required;

          await supabase
            .from("profiles")
            .update(profileUpdate)
            .eq("id", targetUserId);
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

    } else if (req.method === "DELETE") {
      if (path.startsWith("/users/")) {
        const targetUserId = path.replace("/users/", "");

        // Prevent self-deletion
        if (targetUserId === user.id) {
          return new Response(JSON.stringify({ error: "Cannot delete yourself" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }

        // Delete user data (cascade will handle related records)
        const { error } = await supabase.auth.admin.deleteUser(targetUserId);

        if (error) throw error;

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 404,
    });

  } catch (error) {
    console.error("Admin API error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

Deno.serve(handler);