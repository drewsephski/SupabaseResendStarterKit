import { createClient } from "supabase";

interface AuthorizeRequest {
  response_type: string;
  client_id: string;
  redirect_uri: string;
  scope: string;
  state?: string;
  code_challenge?: string;
  code_challenge_method?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 405,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Parse query parameters
    const url = new URL(req.url);
    const params: AuthorizeRequest = {
      response_type: url.searchParams.get("response_type") || "",
      client_id: url.searchParams.get("client_id") || "",
      redirect_uri: url.searchParams.get("redirect_uri") || "",
      scope: url.searchParams.get("scope") || "",
      state: url.searchParams.get("state") || undefined,
      code_challenge: url.searchParams.get("code_challenge") || undefined,
      code_challenge_method: url.searchParams.get("code_challenge_method") || undefined,
    };

    // Validate required parameters
    if (!params.response_type || !params.client_id || !params.redirect_uri || !params.scope) {
      return new Response(JSON.stringify({ error: "Missing required parameters" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Validate response_type
    if (params.response_type !== "code") {
      return new Response(JSON.stringify({ error: "Unsupported response_type" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Check if client exists and is active
    const { data: client, error: clientError } = await supabase
      .from("oauth_clients")
      .select("*")
      .eq("client_id", params.client_id)
      .eq("is_active", true)
      .single();

    if (clientError || !client) {
      return new Response(JSON.stringify({ error: "Invalid client" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Validate redirect_uri
    if (!client.redirect_uris.includes(params.redirect_uri)) {
      return new Response(JSON.stringify({ error: "Invalid redirect_uri" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Check if user is authenticated
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // User not authenticated - redirect to login
      const loginUrl = new URL(`${Deno.env.get("APP_URL") || "http://localhost:3000"}/auth/login`);
      loginUrl.searchParams.set("redirect", req.url);
      return Response.redirect(loginUrl.toString(), 302);
    }

    const token = authHeader.replace("Bearer ", "");

    // Verify user token
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Generate authorization code
    const code = crypto.randomUUID().replace(/-/g, "");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store authorization code
    const { error: codeError } = await supabase
      .from("oauth_authorization_codes")
      .insert({
        code,
        client_id: params.client_id,
        user_id: user.id,
        redirect_uri: params.redirect_uri,
        scope: params.scope,
        code_challenge: params.code_challenge,
        code_challenge_method: params.code_challenge_method,
        expires_at: expiresAt.toISOString(),
      });

    if (codeError) {
      console.error("Error storing authorization code:", codeError);
      return new Response(JSON.stringify({ error: "Failed to generate authorization code" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    // Redirect back to client with authorization code
    const redirectUrl = new URL(params.redirect_uri);
    redirectUrl.searchParams.set("code", code);
    if (params.state) {
      redirectUrl.searchParams.set("state", params.state);
    }

    return Response.redirect(redirectUrl.toString(), 302);

  } catch (error) {
    console.error("OAuth authorize error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

Deno.serve(handler);