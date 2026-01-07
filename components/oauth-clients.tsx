"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, ExternalLink, Trash2 } from "lucide-react";
import { Database } from "@/lib/types/database";

type OAuthClient = Database["public"]["Tables"]["oauth_clients"]["Row"];

export function OAuthClients() {
  const [clients, setClients] = useState<OAuthClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    client_name: "",
    client_description: "",
    redirect_uris: "",
  });

  const supabase = createClient();

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from("oauth_clients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      console.error("Error fetching OAuth clients:", err);
    } finally {
      setLoading(false);
    }
  };

  const createClient = async () => {
    if (!newClient.client_name || !newClient.redirect_uris) {
      alert("Client name and redirect URIs are required");
      return;
    }

    try {
      const redirectUris = newClient.redirect_uris
        .split("\n")
        .map(uri => uri.trim())
        .filter(uri => uri.length > 0);

      // Call the database function to create client with credentials
      const { data, error } = await supabase.rpc("generate_oauth_client_credentials", {
        p_client_name: newClient.client_name,
        p_client_description: newClient.client_description || null,
        p_redirect_uris: redirectUris,
      });

      if (error) throw error;

      const clientCredentials = data[0];
      alert(`Client created successfully!\n\nClient ID: ${clientCredentials.client_id}\nClient Secret: ${clientCredentials.client_secret}\n\nSave the client secret securely - it won't be shown again!`);

      setNewClient({ client_name: "", client_description: "", redirect_uris: "" });
      setIsCreateDialogOpen(false);
      fetchClients();
    } catch (err) {
      console.error("Error creating OAuth client:", err);
      alert("Failed to create OAuth client");
    }
  };

  const toggleClientStatus = async (clientId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("oauth_clients")
        .update({ is_active: !currentStatus })
        .eq("id", clientId);

      if (error) throw error;
      fetchClients();
    } catch (err) {
      console.error("Error updating client status:", err);
      alert("Failed to update client status");
    }
  };

  const deleteClient = async (clientId: string) => {
    if (!confirm("Are you sure you want to delete this OAuth client? This action cannot be undone.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("oauth_clients")
        .delete()
        .eq("id", clientId);

      if (error) throw error;
      fetchClients();
    } catch (err) {
      console.error("Error deleting OAuth client:", err);
      alert("Failed to delete OAuth client");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading OAuth clients...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            OAuth 2.1 Clients
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Client
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create OAuth Client</DialogTitle>
                  <DialogDescription>
                    Create a new OAuth 2.1 client for third-party applications to authenticate with.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="client_name">Client Name</Label>
                    <Input
                      id="client_name"
                      value={newClient.client_name}
                      onChange={(e) => setNewClient(prev => ({ ...prev, client_name: e.target.value }))}
                      placeholder="My Application"
                    />
                  </div>
                  <div>
                    <Label htmlFor="client_description">Description (Optional)</Label>
                    <Textarea
                      id="client_description"
                      value={newClient.client_description}
                      onChange={(e) => setNewClient(prev => ({ ...prev, client_description: e.target.value }))}
                      placeholder="Brief description of the application"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="redirect_uris">Redirect URIs</Label>
                    <Textarea
                      id="redirect_uris"
                      value={newClient.redirect_uris}
                      onChange={(e) => setNewClient(prev => ({ ...prev, redirect_uris: e.target.value }))}
                      placeholder="https://myapp.com/callback&#10;https://myapp.com/auth/callback"
                      rows={3}
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      One URI per line. These are the allowed redirect destinations after authentication.
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={createClient}>Create Client</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardTitle>
          <CardDescription>
            Manage OAuth 2.1 clients that can authenticate users with your application as an identity provider.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No OAuth clients created yet. Create your first client to allow third-party applications to authenticate users.
            </div>
          ) : (
            <div className="space-y-4">
              {clients.map((client) => (
                <div key={client.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{client.client_name}</h3>
                        <Badge variant={client.is_active ? "default" : "secondary"}>
                          {client.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      {client.client_description && (
                        <p className="text-sm text-muted-foreground mb-3">
                          {client.client_description}
                        </p>
                      )}
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm font-medium">Client ID:</span>
                          <code className="ml-2 text-sm bg-muted px-2 py-1 rounded">
                            {client.client_id}
                          </code>
                        </div>
                        <div>
                          <span className="text-sm font-medium">Redirect URIs:</span>
                          <div className="ml-2 mt-1 space-y-1">
                            {client.redirect_uris.map((uri, index) => (
                              <div key={index} className="flex items-center gap-1 text-sm">
                                <ExternalLink className="h-3 w-3" />
                                <code className="bg-muted px-2 py-1 rounded text-xs">
                                  {uri}
                                </code>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm font-medium">Scopes:</span>
                          <span className="ml-2 text-sm text-muted-foreground">
                            {client.scope}
                          </span>
                        </div>
                        <div>
                          <span className="text-sm font-medium">Created:</span>
                          <span className="ml-2 text-sm text-muted-foreground">
                            {new Date(client.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleClientStatus(client.id, client.is_active)}
                      >
                        {client.is_active ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteClient(client.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}