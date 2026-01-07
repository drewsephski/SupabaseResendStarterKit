-- Add MFA support
CREATE TABLE IF NOT EXISTS public.mfa_factors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  factor_type TEXT NOT NULL CHECK (factor_type IN ('totp', 'sms')),
  factor_data JSONB NOT NULL, -- Contains TOTP secret, phone number, etc.
  friendly_name TEXT,
  status TEXT DEFAULT 'unverified' CHECK (status IN ('unverified', 'verified', 'disabled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  last_used_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, factor_type)
);

-- Enable RLS
ALTER TABLE public.mfa_factors ENABLE ROW LEVEL SECURITY;

-- Policies for MFA factors
CREATE POLICY "Users can view their own MFA factors" ON public.mfa_factors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own MFA factors" ON public.mfa_factors FOR ALL USING (auth.uid() = user_id);

-- Add MFA settings to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mfa_required BOOLEAN DEFAULT false;

-- Create sessions table for session management
CREATE TABLE IF NOT EXISTS public.user_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  session_token TEXT NOT NULL UNIQUE,
  device_info JSONB,
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- Enable RLS
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- Policies for sessions
CREATE POLICY "Users can view their own sessions" ON public.user_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own sessions" ON public.user_sessions FOR ALL USING (auth.uid() = user_id);

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM public.user_sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log MFA events
CREATE OR REPLACE FUNCTION public.log_mfa_events()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, table_name, record_id, old_values, new_values)
  VALUES (
    COALESCE(NEW.user_id, OLD.user_id),
    CASE WHEN TG_OP = 'INSERT' THEN 'mfa_factor_added'
         WHEN TG_OP = 'UPDATE' THEN 'mfa_factor_updated'
         WHEN TG_OP = 'DELETE' THEN 'mfa_factor_removed'
    END,
    'mfa_factors',
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for MFA audit logging
CREATE TRIGGER audit_mfa_factors AFTER INSERT OR UPDATE OR DELETE ON public.mfa_factors FOR EACH ROW EXECUTE FUNCTION public.log_mfa_events();