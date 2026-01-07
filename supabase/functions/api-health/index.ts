import { createClient } from "supabase";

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

    const startTime = Date.now();

    // Check database connectivity
    let dbStatus = "unknown";
    let dbResponseTime = 0;

    try {
      const dbStart = Date.now();
      const { data, error } = await supabase
        .from("profiles")
        .select("count", { count: "exact", head: true });
      dbResponseTime = Date.now() - dbStart;

      if (error) {
        dbStatus = "error";
      } else {
        dbStatus = "healthy";
      }
    } catch (err) {
      dbStatus = "error";
      dbResponseTime = Date.now() - startTime;
    }

    // Check storage connectivity
    let storageStatus = "unknown";
    let storageResponseTime = 0;

    try {
      const storageStart = Date.now();
      const { data, error } = await supabase.storage.listBuckets();
      storageResponseTime = Date.now() - storageStart;

      if (error) {
        storageStatus = "error";
      } else {
        storageStatus = "healthy";
      }
    } catch (err) {
      storageStatus = "error";
      storageResponseTime = Date.now() - startTime;
    }

    // Check realtime connectivity
    let realtimeStatus = "unknown";

    try {
      // Simple realtime check - just see if we can create a channel
      const channel = supabase.channel("health-check");
      realtimeStatus = "healthy";
      supabase.removeChannel(channel);
    } catch (err) {
      realtimeStatus = "error";
    }

    const totalResponseTime = Date.now() - startTime;
    const overallStatus = (dbStatus === "healthy" && storageStatus === "healthy" && realtimeStatus === "healthy")
      ? "healthy"
      : "degraded";

    const healthCheck = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      uptime: process.uptime ? Math.floor(process.uptime()) : null,
      response_time_ms: totalResponseTime,
      services: {
        database: {
          status: dbStatus,
          response_time_ms: dbResponseTime,
        },
        storage: {
          status: storageStatus,
          response_time_ms: storageResponseTime,
        },
        realtime: {
          status: realtimeStatus,
        },
      },
      environment: {
        supabase_url: Deno.env.get("SUPABASE_URL") ? "configured" : "missing",
        region: "auto", // Supabase handles this
      },
    };

    const statusCode = overallStatus === "healthy" ? 200 : 503;

    return new Response(JSON.stringify(healthCheck, null, 2), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: statusCode,
    });

  } catch (error) {
    console.error("Health check error:", error);
    return new Response(JSON.stringify({
      status: "error",
      timestamp: new Date().toISOString(),
      error: "Health check failed",
      details: error.message,
    }, null, 2), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 503,
    });
  }
};

Deno.serve(handler);