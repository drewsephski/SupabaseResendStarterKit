import { createClient } from "supabase";

interface WebhookPayload {
  type: "email" | "sms";
  message_id: string;
  user_id: string;
  email?: string;
  phone?: string;
  subject?: string;
  template_name?: string;
  template_variables?: Record<string, any>;
  status: "sending" | "sent" | "failed";
  error?: string;
  provider: string;
  created_at: string;
  updated_at: string;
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
    // Verify JWT token
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: {
            authorization: `Bearer ${token}`,
          },
        },
      }
    );

    // Get user from token
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      throw new Error("Invalid token");
    }

    const payload: WebhookPayload = await req.json();

    console.log("Email sent tracking:", {
      type: payload.type,
      user_id: payload.user_id,
      email: payload.email,
      status: payload.status,
      message_id: payload.message_id,
      provider: payload.provider,
    });

    // Here you could store this in a database table for audit logging
    // For now, we'll just log it and return success

    // Example: Store in audit_emails table (you'd need to create this table)
    /*
    const { error: insertError } = await supabase
      .from("audit_emails")
      .insert({
        user_id: payload.user_id,
        email: payload.email,
        type: payload.type,
        status: payload.status,
        message_id: payload.message_id,
        provider: payload.provider,
        template_name: payload.template_name,
        created_at: payload.created_at,
        updated_at: payload.updated_at,
      });

    if (insertError) {
      console.error("Error storing email audit:", insertError);
      // Don't throw error here - the email was sent successfully, just logging failed
    }
    */

    return new Response(JSON.stringify({
      success: true,
      message: "Email sent event logged successfully"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Error in sent-auth-emails function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

Deno.serve(handler);