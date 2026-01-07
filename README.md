# 🚀 SaaS Starter Kit - Full-Stack Supabase Application

A comprehensive, production-ready SaaS starter kit built with Next.js 15, Supabase, and TypeScript. Everything you need to build modern web applications with enterprise-grade features.

## ✨ Features

- **🔐 Advanced Authentication**: MFA, custom emails, social login, session management
- **👥 User Management**: Profiles, avatars, role-based access control (RBAC)
- **⚡ Real-time Features**: Presence tracking, live notifications, instant updates
- **👑 Admin Dashboard**: User management, system monitoring, audit logs
- **🔗 OAuth 2.1 Server**: Identity provider for third-party applications
- **📊 Analytics & Monitoring**: System health checks, performance metrics
- **🗄️ Database Integration**: PostgreSQL with Row Level Security (RLS)
- **📁 File Storage**: Secure file uploads with Supabase Storage
- **🌐 API Endpoints**: RESTful APIs and Edge Functions
- **📧 Email Integration**: Custom templates with Resend
- **🎨 Modern UI**: Responsive design with Tailwind CSS and shadcn/ui

## Setup

### Environment Variables

Copy the environment template and fill in your values:

```bash
cp env.example .env.local
cp env.example .env
```

Required environment variables:

- **Supabase Configuration**: Get these from your Supabase project dashboard
- **Resend API Key**: Get from [Resend dashboard](https://resend.com/api-keys)
- **Sender Email**: A verified email address in Resend
- **Auth Hook Secret**: Generate a secure random string for webhook verification
- **Service Role Key**: Get from Supabase project settings (keep secret!)

### Database Setup

Run the database migrations to set up the profiles table and storage:

```bash
# Apply migrations
supabase db push

# Or run individual SQL files
supabase db reset
```

### Storage Setup

The migrations will automatically create an `avatars` bucket for user profile pictures.

### Deploy Functions

```bash
# Login to Supabase (if not already logged in)
supabase login

# Link to your project (if not already linked)
supabase link --project-ref YOUR_PROJECT_REF

# Set environment variables
supabase secrets set --env-file .env

# Deploy auth email functions
supabase functions deploy send-auth-emails --no-verify-jwt
supabase functions deploy sent-auth-emails
```

### Auth Hooks Setup

1. **Enable Auth Hooks in Supabase Dashboard**:
   - Go to your project dashboard
   - Navigate to Authentication > Hooks
   - Enable "Send Email" hook

2. **Configure the Webhook**:
   - **Webhook URL**: `https://your-project-ref.supabase.co/functions/v1/send-auth-emails`
   - **Secret**: Use the same value as `SEND_EMAIL_HOOK_SECRET` in your `.env` file
   - **Events**: Select the email events you want to handle (signup, recovery, invite)

3. **Optional: Email Tracking**:
   - Configure the "Send Email" hook for the `sent-auth-emails` function
   - URL: `https://your-project-ref.supabase.co/functions/v1/sent-auth-emails`
   - This logs email delivery events for auditing

See [Supabase Auth Hooks documentation](https://supabase.com/docs/guides/auth/auth-hooks) for detailed instructions.

## New Features

### 🗄️ Database Integration
- **Profiles Table**: User profiles with RLS policies
- **Automatic Profile Creation**: Triggers create profiles on user signup
- **Type Safety**: Full TypeScript types for database operations

### 👤 User Profiles
- **Profile Management**: Update username, full name, bio, website
- **Avatar Upload**: Secure file uploads to Supabase Storage
- **Profile Page**: Dedicated profile management interface

### 📁 Storage Integration
- **Avatar Storage**: Dedicated bucket for user avatars
- **File Upload**: Secure upload with user-specific folders
- **Image Optimization**: Automatic resizing and optimization

### 📧 Email Integration
- **Custom Auth Emails**: Replace Supabase's built-in emails with custom templates
- **Resend Integration**: Professional email delivery via Resend
- **Email Tracking**: Audit logging of sent emails
- **Custom Templates**: Beautiful HTML email templates for all auth flows

### 🔐 Advanced Security
- **Multi-Factor Authentication**: TOTP-based MFA with authenticator apps
- **Session Management**: Track and manage user sessions
- **Security Audit Logs**: Complete audit trail for security events
- **Role-Based Access Control**: Admin and moderator roles with permissions

### 🌐 API Endpoints
- **Profile API**: `/api/profile` - Get and update user profiles
- **Admin API**: `/api/admin/*` - Administrative operations
- **Health Check**: `/api/health` - System health monitoring
- **Edge Functions**: Email hooks, OAuth flows, custom business logic

### 🔗 OAuth 2.1 Identity Provider
- **OAuth Server**: Full OAuth 2.1 compliant identity provider
- **Client Management**: Admin interface for managing OAuth clients
- **Authorization Flow**: Complete OAuth authorization code flow
- **Token Management**: Access and refresh token handling
- **Third-Party Integration**: Allow other apps to authenticate users

### 🌐 API Endpoints
- **Profile API**: `/api/profile` - Get and update user profiles
- **Admin API**: `/api/admin/*` - Administrative operations
- **Health Check**: `/api/health` - System health monitoring
- **Edge Functions**: Email hooks, OAuth flows, custom business logic

### 🔐 Security Features
- **Row Level Security**: Database-level access control
- **Secure File Access**: User-specific storage policies
- **Type-Safe Operations**: Full TypeScript coverage

## 📚 **API Documentation**

### Profile API
```http
GET  /api/profile[?userId=uuid]  # Get user profile
PUT  /api/profile                # Update user profile
```

### Admin API
```http
GET  /api/admin/stats            # Get system statistics
```

### Health Check
```http
GET  /api/health                 # System health status
```

### Edge Functions
```http
POST /functions/v1/send-auth-emails     # Send custom auth emails
POST /functions/v1/sent-auth-emails     # Track email delivery
POST /functions/v1/oauth-authorize      # OAuth authorization
POST /functions/v1/oauth-token          # OAuth token exchange
```

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run linting
pnpm lint
```