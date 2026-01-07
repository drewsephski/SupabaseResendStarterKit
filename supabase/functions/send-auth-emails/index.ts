import { createClient } from "supabase";
import { Resend } from "resend";

interface WebhookPayload {
  type: "signup" | "recovery" | "invite" | "confirmation";
  table: string;
  record: {
    id: string;
    email: string;
    user_metadata: {
      full_name?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
  schema: string;
  old_record: null;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY") as string);

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload: WebhookPayload = await req.json();

    const { type, record } = payload;

    let subject = "";
    let html = "";
    let text = "";

    const userEmail = record.email;
    const userName = record.user_metadata?.full_name || "User";

    switch (type) {
      case "signup":
        subject = "Welcome to Next.js Supabase Starter!";
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">Welcome ${userName}!</h1>
            <p>Thank you for signing up. Please click the link below to confirm your email address:</p>
            <p><a href="{{ .ConfirmationURL }}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Confirm Email</a></p>
            <p>If you didn't create an account, you can safely ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">This email was sent by Next.js Supabase Starter</p>
          </div>
        `;
        text = `Welcome ${userName}!\n\nThank you for signing up. Please visit {{ .ConfirmationURL }} to confirm your email address.\n\nIf you didn't create an account, you can safely ignore this email.`;
        break;

      case "recovery":
        subject = "Reset your password";
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">Reset your password</h1>
            <p>Hi ${userName},</p>
            <p>We received a request to reset your password. Click the link below to set a new password:</p>
            <p><a href="{{ .ConfirmationURL }}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reset Password</a></p>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request a password reset, you can safely ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">This email was sent by Next.js Supabase Starter</p>
          </div>
        `;
        text = `Hi ${userName},\n\nWe received a request to reset your password. Visit {{ .ConfirmationURL }} to set a new password.\n\nThis link will expire in 1 hour.\n\nIf you didn't request a password reset, you can safely ignore this email.`;
        break;

      case "invite":
        subject = "You're invited to join Next.js Supabase Starter";
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #333;">You're invited!</h1>
            <p>Hi ${userName},</p>
            <p>You've been invited to join Next.js Supabase Starter. Click the link below to accept your invitation:</p>
            <p><a href="{{ .ConfirmationURL }}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Accept Invitation</a></p>
            <p>This invitation will expire in 7 days.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">This email was sent by Next.js Supabase Starter</p>
          </div>
        `;
        text = `Hi ${userName},\n\nYou've been invited to join Next.js Supabase Starter. Visit {{ .ConfirmationURL }} to accept your invitation.\n\nThis invitation will expire in 7 days.`;
        break;

      default:
        throw new Error(`Unsupported email type: ${type}`);
    }

    const { data, error } = await resend.emails.send({
      from: Deno.env.get("SENDER_EMAIL") as string,
      to: [userEmail],
      subject,
      html,
      text,
    });

    if (error) {
      console.error("Error sending email:", error);
      throw error;
    }

    console.log("Email sent successfully:", data);

    return new Response(JSON.stringify({ success: true, data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Error in send-auth-emails function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
};

Deno.serve(handler);