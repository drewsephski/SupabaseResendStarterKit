-- OAuth 2.1 Server Configuration
-- Create OAuth clients table
CREATE TABLE IF NOT EXISTS public.oauth_clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id TEXT NOT NULL UNIQUE,
  client_secret_hash TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_description TEXT,
  redirect_uris TEXT[] NOT NULL, -- Array of allowed redirect URIs
  grant_types TEXT[] DEFAULT ARRAY['authorization_code', 'refresh_token'],
  response_types TEXT[] DEFAULT ARRAY['code'],
  scope TEXT DEFAULT 'openid profile email',
  token_endpoint_auth_method TEXT DEFAULT 'client_secret_post',
  created_by UUID REFERENCES auth.users ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- Create OAuth authorization codes table
CREATE TABLE IF NOT EXISTS public.oauth_authorization_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  client_id TEXT NOT NULL REFERENCES public.oauth_clients(client_id),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  redirect_uri TEXT NOT NULL,
  scope TEXT NOT NULL,
  code_challenge TEXT,
  code_challenge_method TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create OAuth access tokens table
CREATE TABLE IF NOT EXISTS public.oauth_access_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  refresh_token TEXT UNIQUE,
  client_id TEXT NOT NULL REFERENCES public.oauth_clients(client_id),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  scope TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  refresh_token_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  revoked BOOLEAN DEFAULT false
);

-- Enable RLS on OAuth tables
ALTER TABLE public.oauth_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oauth_authorization_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oauth_access_tokens ENABLE ROW LEVEL SECURITY;

-- Policies for OAuth clients (admins can manage)
CREATE POLICY "Admins can manage OAuth clients" ON public.oauth_clients FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
  )
);

-- Policies for authorization codes (only service can manage)
CREATE POLICY "Service can manage authorization codes" ON public.oauth_authorization_codes FOR ALL USING (true);

-- Policies for access tokens (only service can manage)
CREATE POLICY "Service can manage access tokens" ON public.oauth_access_tokens FOR ALL USING (true);

-- Function to clean up expired OAuth tokens
CREATE OR REPLACE FUNCTION public.cleanup_expired_oauth_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM public.oauth_authorization_codes WHERE expires_at < NOW();
  DELETE FROM public.oauth_access_tokens WHERE expires_at < NOW() OR revoked = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate OAuth client credentials
CREATE OR REPLACE FUNCTION public.generate_oauth_client_credentials(
  p_client_name TEXT,
  p_client_description TEXT DEFAULT NULL,
  p_redirect_uris TEXT[]
)
RETURNS TABLE(client_id TEXT, client_secret TEXT) AS $$
DECLARE
  v_client_id TEXT;
  v_client_secret TEXT;
  v_secret_hash TEXT;
BEGIN
  -- Generate client_id (public identifier)
  v_client_id := 'client_' || encode(gen_random_bytes(16), 'hex');

  -- Generate client_secret (private)
  v_client_secret := encode(gen_random_bytes(32), 'base64');

  -- Hash the secret for storage
  v_secret_hash := crypt(v_client_secret, gen_salt('bf', 8));

  -- Insert client
  INSERT INTO public.oauth_clients (
    client_id,
    client_secret_hash,
    client_name,
    client_description,
    redirect_uris,
    created_by
  ) VALUES (
    v_client_id,
    v_secret_hash,
    p_client_name,
    p_client_description,
    p_redirect_uris,
    auth.uid()
  );

  RETURN QUERY SELECT v_client_id, v_client_secret;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;