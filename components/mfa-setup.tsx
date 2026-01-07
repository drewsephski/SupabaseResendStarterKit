"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/use-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Smartphone, Key, AlertCircle, CheckCircle } from "lucide-react";
import { Database } from "@/lib/types/database";

type MfaFactor = Database["public"]["Tables"]["mfa_factors"]["Row"];

export function MfaSetup() {
  const { user } = useUser();
  const [mfaFactors, setMfaFactors] = useState<MfaFactor[]>([]);
  const [loading, setLoading] = useState(true);
  const [settingUpTotp, setSettingUpTotp] = useState(false);
  const [totpSecret, setTotpSecret] = useState<string>("");
  const [totpUri, setTotpUri] = useState<string>("");
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchMfaFactors();
    }
  }, [user]);

  const fetchMfaFactors = async () => {
    try {
      const { data, error } = await supabase
        .from("mfa_factors")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at");

      if (error) throw error;
      setMfaFactors(data || []);
    } catch (err) {
      console.error("Error fetching MFA factors:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateTotpSecret = async () => {
    try {
      setSettingUpTotp(true);
      setError(null);

      // Generate a random secret (in production, use a proper TOTP library)
      const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();

      setTotpSecret(secret);

      // Create TOTP URI for QR code
      const issuer = "Supabase Auth App";
      const accountName = user!.email || "user";
      const uri = `otpauth://totp/${issuer}:${accountName}?secret=${secret}&issuer=${issuer}`;
      setTotpUri(uri);

    } catch (err) {
      setError("Failed to generate TOTP secret");
    }
  };

  const verifyAndSaveTotp = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError("Please enter a valid 6-digit code");
      return;
    }

    try {
      // In a real implementation, you would verify the TOTP code here
      // For demo purposes, we'll just save it

      const { error } = await supabase
        .from("mfa_factors")
        .insert({
          user_id: user!.id,
          factor_type: "totp",
          factor_data: { secret: totpSecret },
          friendly_name: "Authenticator App",
          status: "verified",
        });

      if (error) throw error;

      // Update profile to enable MFA
      await supabase
        .from("profiles")
        .update({ mfa_enabled: true })
        .eq("id", user!.id);

      setSettingUpTotp(false);
      setTotpSecret("");
      setTotpUri("");
      setVerificationCode("");
      fetchMfaFactors();

      alert("MFA has been successfully enabled!");
    } catch (err) {
      setError("Failed to verify and save TOTP factor");
    }
  };

  const removeMfaFactor = async (factorId: string) => {
    if (!confirm("Are you sure you want to remove this MFA factor?")) return;

    try {
      const { error } = await supabase
        .from("mfa_factors")
        .delete()
        .eq("id", factorId);

      if (error) throw error;

      // Check if any MFA factors remain
      const remainingFactors = mfaFactors.filter(f => f.id !== factorId);
      if (remainingFactors.length === 0) {
        await supabase
          .from("profiles")
          .update({ mfa_enabled: false })
          .eq("id", user!.id);
      }

      fetchMfaFactors();
      alert("MFA factor removed successfully");
    } catch (err) {
      setError("Failed to remove MFA factor");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading MFA settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Multi-Factor Authentication
          </CardTitle>
          <CardDescription>
            Add an extra layer of security to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Current MFA Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">MFA Status:</span>
              <Badge variant={mfaFactors.length > 0 ? "default" : "secondary"}>
                {mfaFactors.length > 0 ? "Enabled" : "Disabled"}
              </Badge>
            </div>

            {/* Existing MFA Factors */}
            {mfaFactors.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Active MFA Methods:</h4>
                {mfaFactors.map((factor) => (
                  <div key={factor.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {factor.factor_type === "totp" ? (
                        <Smartphone className="h-4 w-4" />
                      ) : (
                        <Key className="h-4 w-4" />
                      )}
                      <div>
                        <p className="text-sm font-medium">
                          {factor.friendly_name || `${factor.factor_type.toUpperCase()} Authenticator`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Added {new Date(factor.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {factor.status}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeMfaFactor(factor.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Setup TOTP */}
            {!settingUpTotp ? (
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Add Authentication Method:</h4>
                <Button
                  onClick={generateTotpSecret}
                  className="w-full"
                  variant="outline"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Set up Authenticator App (TOTP)
                </Button>
              </div>
            ) : (
              <Card className="border-amber-200 bg-amber-50">
                <CardHeader>
                  <CardTitle className="text-lg">Set up Authenticator App</CardTitle>
                  <CardDescription>
                    Scan the QR code with your authenticator app (Google Authenticator, Authy, etc.)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {totpUri && (
                    <div className="text-center">
                      <div className="bg-white p-4 rounded-lg inline-block">
                        {/* In a real app, you'd render a QR code here */}
                        <div className="text-xs font-mono p-2 bg-gray-100 rounded">
                          {totpUri}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          QR Code would be displayed here
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="verification-code">Verification Code</Label>
                    <Input
                      id="verification-code"
                      type="text"
                      placeholder="Enter 6-digit code"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    <Button onClick={verifyAndSaveTotp} disabled={verificationCode.length !== 6}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Verify & Enable
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSettingUpTotp(false);
                        setTotpSecret("");
                        setTotpUri("");
                        setVerificationCode("");
                        setError(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}