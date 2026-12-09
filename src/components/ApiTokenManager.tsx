import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { trackApiTokenCopied, trackApiTokenCreated } from "../lib/analytics";
import { generateApiToken } from "../lib/api-auth";
import { supabase } from "../lib/supabase";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Skeleton } from "./ui/skeleton";

interface ApiToken {
  id: string;
  name: string;
  token: string;
  created_at: string;
  last_used_at: string | null;
  expires_at: string | null;
}

export function ApiTokenManager() {
  const [tokens, setTokens] = useState<ApiToken[]>([]);
  const [newTokenName, setNewTokenName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTokens, setIsLoadingTokens] = useState(true);
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [newTokenValue, setNewTokenValue] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void fetchTokens();
  }, []);

  async function fetchTokens() {
    setIsLoadingTokens(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from("api_tokens").select("*").eq("user_id", user.id).order("created_at", { ascending: false });

      if (error) throw error;
      setTokens(data || []);
    } catch (error) {
      console.error("Error fetching tokens:", error);
      toast.error("Failed to fetch API tokens");
    } finally {
      setIsLoadingTokens(false);
    }
  }

  async function handleCreateToken(e?: FormEvent) {
    e?.preventDefault();
    if (!newTokenName.trim()) {
      toast.error("Please enter a token name");
      return;
    }

    setIsLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { token, error } = await generateApiToken(user.id, newTokenName.trim());
      if (error) throw new Error(error);

      setNewTokenValue(token);
      setCopied(false);
      setShowTokenDialog(true);
      setNewTokenName("");
      trackApiTokenCreated("settings");
      await fetchTokens();
    } catch (error) {
      console.error("Error creating token:", error);
      toast.error("Failed to create API token");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteToken(tokenId: string) {
    try {
      const { error } = await supabase.from("api_tokens").delete().eq("id", tokenId);

      if (error) throw error;
      toast.success("API token deleted successfully");
      void fetchTokens();
    } catch (error) {
      console.error("Error deleting token:", error);
      toast.error("Failed to delete API token");
    }
  }

  async function handleCopyToken() {
    try {
      await navigator.clipboard.writeText(newTokenValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      trackApiTokenCopied("settings");
      toast.success("Token copied to clipboard");
    } catch (error) {
      console.error("Error copying token:", error);
      toast.error("Failed to copy token");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-zinc-950">API Tokens</h2>
        <p className="text-sm text-zinc-600 mt-1">Manage personal Bearer tokens for programmatic access to your versioned prompts.</p>
      </div>

      <form onSubmit={handleCreateToken} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="tokenName" className="text-sm font-medium text-zinc-800">
            Token Name
          </Label>
          <Input
            id="tokenName"
            value={newTokenName}
            onChange={(e) => setNewTokenName(e.target.value)}
            placeholder="e.g., Production CI or Local Script"
            disabled={isLoading}
            className="border-zinc-200 bg-white focus-visible:ring-[#2C106A]"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" disabled={isLoading} className="w-full sm:w-auto bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
            {isLoading ? "Creating..." : "Create Token"}
          </Button>
        </div>
      </form>

      <div className="space-y-3 pt-2 border-t border-zinc-200">
        <h3 className="text-sm font-semibold text-zinc-900">Your Tokens</h3>
        {isLoadingTokens ? (
          <div className="space-y-3">
            <Skeleton className="h-[72px] w-full rounded-lg" />
            <Skeleton className="h-[72px] w-full rounded-lg" />
          </div>
        ) : tokens.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-200 bg-[#FAFAFB] p-6 text-center">
            <KeyRound className="h-6 w-6 text-zinc-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-zinc-700">No API tokens yet</p>
            <p className="text-xs text-zinc-500 mt-1">Create a token above to authenticate REST API requests.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {tokens.map((token) => (
              <div key={token.id} className="flex items-center justify-between gap-4 p-4 bg-white border border-zinc-200 rounded-lg">
                <div className="space-y-1 min-w-0">
                  <h4 className="font-medium text-sm text-zinc-950 truncate">{token.name}</h4>
                  <div className="text-xs text-zinc-500 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Created: {new Date(token.created_at).toLocaleString()}</span>
                    {token.last_used_at && <span>Last used: {new Date(token.last_used_at).toLocaleString()}</span>}
                    {token.expires_at && <span>Expires: {new Date(token.expires_at).toLocaleString()}</span>}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteToken(token.id)}
                  className="border-zinc-200 text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 shadow-none shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Delete
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showTokenDialog} onOpenChange={setShowTokenDialog}>
        <DialogContent className="bg-white border-zinc-200 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-zinc-950">API Token Created</DialogTitle>
            <DialogDescription className="text-zinc-600">
              Copy this token now and store it securely. For security, it will not be shown again in full.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-[#0F1117] border border-[#27272A] text-zinc-100 rounded-lg break-all font-mono text-xs leading-relaxed">{newTokenValue}</div>
            <div className="flex justify-end">
              <Button type="button" onClick={handleCopyToken} className="flex items-center gap-2 bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy Token"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
