import { createClient } from "supabase";

interface TokenRequest {
  grant_type: string;
  code?: string;
  redirect_uri?: string;
  client_id?: string;
  client_secret?: string;
  refresh_token?: string;
  code_verifier?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generateToken(): string {
  return crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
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

    // Parse request body
    const params: TokenRequest = req.method === "POST" && req.headers.get("content-type")?.includes("application/json")
      ? await req.json()
      : Object.fromEntries(new URLSearchParams(await req.text()));

    const { grant_type, code, redirect_uri, client_id, client_secret, refresh_token, code_verifier } = params;

    // Validate grant_type
    if (!grant_type) {
      return new Response(JSON.stringify({ error: "invalid_request", error_description: "Missing grant_type" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    if (grant_type === "authorization_code") {
      // Handle authorization code grant
      if (!code || !redirect_uri || !client_id || !client_secret) {
        return new Response(JSON.stringify({
          error: "invalid_request",
          error_description: "Missing required parameters"
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Verify client credentials
      const { data: client, error: clientError } = await supabase
        .from("oauth_clients")
        .select("*")
        .eq("client_id", client_id)
        .eq("is_active", true)
        .single();

      if (clientError || !client) {
        return new Response(JSON.stringify({ error: "invalid_client" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        });
      }

      // Verify client secret
      const isValidSecret = await crypto.subtle.verify(
        "SHA-256",
        await crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(client_secret),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["sign"]
        ),
        new Uint8Array(Buffer.from(client.client_secret_hash, "base64")),
        new TextEncoder().encode(client_secret)
      );

      if (!isValidSecret) {
        return new Response(JSON.stringify({ error: "invalid_client" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        });
      }

      // Verify authorization code
      const { data: authCode, error: codeError } = await supabase
        .from("oauth_authorization_codes")
        .select("*")
        .eq("code", code)
        .eq("used", false)
        .gt("expires_at", new Date().toISOString())
        .single();

      if (codeError || !authCode) {
        return new Response(JSON.stringify({ error: "invalid_grant" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Verify redirect_uri matches
      if (authCode.redirect_uri !== redirect_uri) {
        return new Response(JSON.stringify({ error: "invalid_grant" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Mark code as used
      await supabase
        .from("oauth_authorization_codes")
        .update({ used: true })
        .eq("code", code);

      // Generate tokens
      const accessToken = generateToken();
      const refreshToken = generateToken();
      const accessTokenExpiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour
      const refreshTokenExpiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000); // 30 days

      // Store tokens
      const { error: tokenError } = await supabase
        .from("oauth_access_tokens")
        .insert({
          token: accessToken,
          refresh_token: refreshToken,
          client_id: client_id,
          user_id: authCode.user_id,
          scope: authCode.scope,
          expires_at: accessTokenExpiresAt.toISOString(),
          refresh_token_expires_at: refreshTokenExpiresAt.toISOString(),
        });

      if (tokenError) {
        console.error("Error storing tokens:", tokenError);
        return new Response(JSON.stringify({ error: "server_error" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        });
      }

      return new Response(JSON.stringify({
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: refreshToken,
        scope: authCode.scope,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    } else if (grant_type === "refresh_token") {
      // Handle refresh token grant
      if (!refresh_token || !client_id || !client_secret) {
        return new Response(JSON.stringify({
          error: "invalid_request",
          error_description: "Missing required parameters"
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Find token by refresh_token
      const { data: tokenData, error: tokenError } = await supabase
        .from("oauth_access_tokens")
        .select("*")
        .eq("refresh_token", refresh_token)
        .eq("revoked", false)
        .gt("refresh_token_expires_at", new Date().toISOString())
        .single();

      if (tokenError || !tokenData) {
        return new Response(JSON.stringify({ error: "invalid_grant" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Verify client matches
      if (tokenData.client_id !== client_id) {
        return new Response(JSON.stringify({ error: "invalid_grant" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Generate new tokens
      const newAccessToken = generateToken();
      const newRefreshToken = generateToken();
      const accessTokenExpiresAt = new Date(Date.now() + 3600 * 1000);
      const refreshTokenExpiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000);

      // Revoke old token
      await supabase
        .from("oauth_access_tokens")
        .update({ revoked: true })
        .eq("id", tokenData.id);

      // Store new tokens
      const { error: newTokenError } = await supabase
        .from("oauth_access_tokens")
        .insert({
          token: newAccessToken,
          refresh_token: newRefreshToken,
          client_id: client_id,
          user_id: tokenData.user_id,
          scope: tokenData.scope,
          expires_at: accessTokenExpiresAt.toISOString(),
          refresh_token_expires_at: refreshTokenExpiresAt.toISOString(),
        });

      if (newTokenError) {
        console.error("Error storing new tokens:", newTokenError);
        return new Response(JSON.stringify({ error: "server_error" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        });
      }

      return new Response(JSON.stringify({
        access_token: newAccessToken,
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: newRefreshToken,
        scope: tokenData.scope,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    } else {
      return new Response(JSON.stringify({
        error: "unsupported_grant_type",
        error_description: `Grant type '${grant_type}' is not supported`
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

  } catch (error) {
    console.error("OAuth token error:", error);
    return new Response(JSON.stringify({ error: "server_error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

Deno.serve(handler);