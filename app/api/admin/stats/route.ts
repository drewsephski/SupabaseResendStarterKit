import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is admin
    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!adminRole) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    // Get system statistics
    const { count: userCount } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true });

    const { count: adminCount } = await supabase
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");

    const { count: auditCount } = await supabase
      .from("audit_logs")
      .select("*", { count: "exact", head: true });

    const { count: oauthCount } = await supabase
      .from("oauth_clients")
      .select("*", { count: "exact", head: true });

    return NextResponse.json({
      stats: {
        total_users: userCount || 0,
        admin_users: adminCount || 0,
        audit_entries: auditCount || 0,
        oauth_clients: oauthCount || 0,
      }
    });

  } catch (error) {
    console.error("Admin stats API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}