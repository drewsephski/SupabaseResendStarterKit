import { NextLogo } from "./next-logo";
import { SupabaseLogo } from "./supabase-logo";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import Link from "next/link";
import {
  Shield,
  Users,
  Zap,
  Database,
  Mail,
  Key,
  Activity,
  Cloud,
  Smartphone,
  Globe,
  CheckCircle,
  ArrowRight,
  Star
} from "lucide-react";

export function Hero() {
  return (
    <div className="flex flex-col gap-20 items-center max-w-7xl mx-auto px-4">
      {/* Header with logos */}
      <div className="flex gap-8 justify-center items-center">
        <a
          href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
          target="_blank"
          rel="noreferrer"
        >
          <SupabaseLogo />
        </a>
        <span className="border-l rotate-45 h-6" />
        <a href="https://nextjs.org/" target="_blank" rel="noreferrer">
          <NextLogo />
        </a>
      </div>

      {/* Main Hero */}
      <div className="text-center space-y-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Badge variant="secondary" className="px-3 py-1">
            <Star className="h-3 w-3 mr-1" />
            Production Ready
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            Enterprise Grade
          </Badge>
        </div>

        <h1 className="text-4xl lg:text-6xl font-bold !leading-tight mx-auto max-w-4xl">
          Full-Stack SaaS Starter Kit
        </h1>

        <p className="text-xl lg:text-2xl text-muted-foreground mx-auto max-w-3xl !leading-relaxed">
          Build production-ready applications with{" "}
          <span className="font-semibold text-foreground">Next.js 15</span>,{" "}
          <span className="font-semibold text-foreground">Supabase</span>, and{" "}
          <span className="font-semibold text-foreground">TypeScript</span>.
          Everything you need for modern SaaS applications.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
          <Button size="lg" className="px-8 py-6 text-lg cta-button" asChild>
            <Link href="/auth/sign-up">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5 cta-button-arrow" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="px-8 py-6 text-lg" asChild>
            <Link href="https://github.com/supabase/supabase" target="_blank">
              View on GitHub
            </Link>
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="w-full">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything You Need to Build SaaS
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Authentication */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">Advanced Authentication</CardTitle>
              </div>
              <CardDescription>
                Enterprise-grade auth with MFA, custom emails, and session management
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Multi-factor authentication (TOTP)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Custom email templates with Resend
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Social login (Google, GitHub, etc.)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Session management & security
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Database & Storage */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">Database & Storage</CardTitle>
              </div>
              <CardDescription>
                PostgreSQL with RLS, file storage, and automatic backups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Row Level Security (RLS) policies
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  User profiles with avatars
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Automatic database migrations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Supabase Storage integration
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Real-time Features */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Zap className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">Real-time Features</CardTitle>
              </div>
              <CardDescription>
                Live updates, presence tracking, and instant notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  User presence & online status
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Real-time notifications
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Live dashboard updates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  WebSocket optimizations
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Admin Dashboard */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">Admin Dashboard</CardTitle>
              </div>
              <CardDescription>
                Complete user management with RBAC and system monitoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Role-based access control (RBAC)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  User management interface
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  System health monitoring
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Audit log viewer
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* API & Integrations */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Cloud className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">APIs & Edge Functions</CardTitle>
              </div>
              <CardDescription>
                RESTful APIs and serverless functions for maximum flexibility
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  RESTful API endpoints
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Edge Functions for serverless logic
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Webhook integrations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Type-safe API clients
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* OAuth Identity Provider */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Key className="h-8 w-8 text-primary" />
                <CardTitle className="text-xl">OAuth 2.1 Server</CardTitle>
              </div>
              <CardDescription>
                Turn your app into an identity provider for other services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  OAuth 2.1 compliant server
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Client application management
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  PKCE support for security
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  OpenID Connect ready
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="w-full">
        <h2 className="text-2xl font-bold text-center mb-8">
          Modern Tech Stack
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-3">
            <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">15</span>
            </div>
            <h3 className="font-semibold">Next.js 15</h3>
            <p className="text-sm text-muted-foreground">
              App Router, Server Components, Turbopack
            </p>
          </div>

          <div className="space-y-3">
            <div className="h-12 w-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto">
              <span className="text-green-600 dark:text-green-400 font-bold">TS</span>
            </div>
            <h3 className="font-semibold">TypeScript</h3>
            <p className="text-sm text-muted-foreground">
              Full type safety, modern JavaScript
            </p>
          </div>

          <div className="space-y-3">
            <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center mx-auto">
              <Database className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-semibold">PostgreSQL</h3>
            <p className="text-sm text-muted-foreground">
              Advanced database with RLS policies
            </p>
          </div>

          <div className="space-y-3">
            <div className="h-12 w-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto">
              <Zap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold">Supabase</h3>
            <p className="text-sm text-muted-foreground">
              Auth, Database, Storage, Edge Functions
            </p>
          </div>
        </div>
      </div>

      {/* Additional Features */}
      <div className="w-full bg-muted/50 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-8">
          Enterprise-Grade Features
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-3 text-center">
            <Mail className="h-8 w-8 text-primary mx-auto" />
            <h3 className="font-semibold">Email Integration</h3>
            <p className="text-sm text-muted-foreground">
              Custom email templates with Resend, webhooks, and delivery tracking
            </p>
          </div>

          <div className="space-y-3 text-center">
            <Activity className="h-8 w-8 text-primary mx-auto" />
            <h3 className="font-semibold">Audit & Compliance</h3>
            <p className="text-sm text-muted-foreground">
              Complete audit logging, SOC 2 compliance, security monitoring
            </p>
          </div>

          <div className="space-y-3 text-center">
            <Smartphone className="h-8 w-8 text-primary mx-auto" />
            <h3 className="font-semibold">Mobile & PWA</h3>
            <p className="text-sm text-muted-foreground">
              Responsive design, mobile-optimized, PWA support
            </p>
          </div>

          <div className="space-y-3 text-center">
            <Globe className="h-8 w-8 text-primary mx-auto" />
            <h3 className="font-semibold">Global Scale</h3>
            <p className="text-sm text-muted-foreground">
              CDN, edge functions, worldwide deployment, auto-scaling
            </p>
          </div>
        </div>
      </div>

      {/* Value Proposition */}
      <div className="w-full bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-4">
            Why Choose This SaaS Starter Kit?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Save months of development time with production-ready features that scale
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Production Ready
            </h3>
            <p className="text-sm text-muted-foreground">
              Enterprise-grade security, monitoring, and scalability from day one.
              No more stitching together incomplete solutions.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Developer Experience
            </h3>
            <p className="text-sm text-muted-foreground">
              Full TypeScript, modern React patterns, comprehensive documentation.
              Focus on your business logic, not infrastructure.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Battle Tested
            </h3>
            <p className="text-sm text-muted-foreground">
              Built on Supabase's proven infrastructure used by thousands of apps.
              Auto-scaling, backups, and 99.9% uptime included.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Future Proof
            </h3>
            <p className="text-sm text-muted-foreground">
              OAuth 2.1 compliant, API-first design, modular architecture.
              Easy to extend and customize for your specific needs.
            </p>
          </div>
        </div>
      </div>

      {/* Use Cases */}
      <div className="w-full">
        <h2 className="text-2xl font-bold text-center mb-8">
          Perfect For Building
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">SaaS Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• User subscriptions & billing</li>
                <li>• Multi-tenant architecture</li>
                <li>• Admin dashboards</li>
                <li>• API-first design</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Marketplaces</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Vendor & customer accounts</li>
                <li>• Secure transactions</li>
                <li>• Review systems</li>
                <li>• Real-time messaging</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Social Platforms</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• User profiles & connections</li>
                <li>• Real-time chat</li>
                <li>• Content management</li>
                <li>• Activity feeds</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center space-y-6 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-lg p-8">
        <h2 className="text-3xl font-bold">
          Ready to Build Something Amazing?
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Start with a solid foundation and focus on what matters most - your product.
          Everything you need is already configured and production-ready.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="px-8 py-6 text-lg cta-button" asChild>
            <Link href="/auth/sign-up">
              Start Building Now
              <ArrowRight className="ml-2 h-5 w-5 cta-button-arrow" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="px-8 py-6 text-lg" asChild>
            <Link href="https://supabase.com/docs" target="_blank">
              Read Documentation
            </Link>
          </Button>
        </div>

        <div className="pt-4 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            Join thousands of developers building with Supabase
          </p>
        </div>
      </div>

      <div className="w-full p-[1px] bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />
    </div>
  );
}
