#!/bin/bash

# Setup script for Supabase database integration
# Run this after setting up your Supabase project

echo "🚀 Setting up Supabase database integration..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed. Please install it first:"
    echo "npm install -g @supabase/cli"
    exit 1
fi

# Check if we're in a Supabase project
if [ ! -f "supabase/config.toml" ]; then
    echo "❌ Not in a Supabase project directory. Please run this from your project root."
    exit 1
fi

# Check if logged in to Supabase
echo "🔐 Checking Supabase authentication..."
if ! supabase projects list &> /dev/null; then
    echo "❌ Not logged in to Supabase. Please run:"
    echo "supabase login"
    exit 1
fi

echo "📦 Applying database migrations..."

# Apply migrations
supabase db push

if [ $? -eq 0 ]; then
    echo "✅ Database migrations applied successfully!"
    echo ""

    echo "🔧 Setting up environment and functions..."

    # Check if .env exists
    if [ -f ".env" ]; then
        echo "📝 Setting environment secrets..."
        supabase secrets set --env-file .env
    else
        echo "⚠️  .env file not found. Please create it with your environment variables."
    fi

    echo "🚀 Deploying Edge Functions..."
    supabase functions deploy send-auth-emails --no-verify-jwt
    supabase functions deploy sent-auth-emails

    echo ""
    echo "📋 Next steps:"
    echo "1. Start your development server: pnpm dev"
    echo "2. Configure auth hooks in Supabase dashboard:"
    echo "   - Go to Authentication > Hooks"
    echo "   - Add webhook URL for send-auth-emails function"
    echo "   - Set secret key matching SEND_EMAIL_HOOK_SECRET"
    echo ""
    echo "🎉 Setup complete! Your app now has:"
    echo "   • User profiles with Row Level Security"
    echo "   • Avatar storage and upload functionality"
    echo "   • Custom email sending via Resend"
    echo "   • Type-safe database operations"
    echo "   • Secure file access policies"
else
    echo "❌ Failed to apply migrations. Please check your Supabase connection."
    exit 1
fi