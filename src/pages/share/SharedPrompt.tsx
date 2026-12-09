"use client";

import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { SocialShare } from "@/components/share/SocialShare";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/errors";
import { getSharedPrompt, type SharedPromptContent } from "@/services/shareService";
import { supabase } from "@/lib/supabase";
import { updateMeta } from "@/utils/meta";
import { ChevronRight, Copy, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function SharedPromptPage() {
  const { token } = useParams();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [promptData, setPromptData] = useState<SharedPromptContent | null>(null);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (!token) {
          setError("Share link not found or has been removed");
          return;
        }

        const sharedPrompt = await getSharedPrompt(token);
        if (!sharedPrompt?.prompts) {
          setError("The shared prompt has been removed or is no longer accessible");
          return;
        }

        setPromptData(sharedPrompt.prompts);
        setViewCount(sharedPrompt.views || 0);
      } catch (err: unknown) {
        console.error("Error loading shared prompt:", err);
        setError(getErrorMessage(err, "Failed to load shared prompt"));
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchData();
    }
  }, [token]);

  // Update meta data when prompt data changes
  useEffect(() => {
    if (promptData) {
      const title = `${promptData.title} - Promplify`;
      const description = promptData.description || "A shared AI prompt from Promplify";
      const keywords = `AI prompt, ${promptData.title}, prompt sharing, AI assistant, prompt engineering`;

      updateMeta(title, description, keywords);
    }
  }, [promptData]);

  const handleSavePrompt = async () => {
    if (!promptData) {
      toast.error("No prompt data available to save");
      return;
    }

    try {
      setIsSaving(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        toast.error("Please sign in to save this prompt");
        return;
      }

      const { id: _id, created_at: _createdAt, updated_at: _updatedAt, prompt_tags: _promptTags, ...dataToSave } = promptData;

      const { data: newPrompt, error } = await supabase
        .from("prompts")
        .insert({
          ...dataToSave,
          id: crypto.randomUUID(),
          user_id: session.user.id,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      toast.success("Prompt saved successfully");
    } catch (err: unknown) {
      console.error("Error saving prompt:", err);
      toast.error(getErrorMessage(err, "Failed to save prompt"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch (err) {
      toast.error("Failed to copy to clipboard");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <SEO title="Loading Shared Prompt - Promplify" description="Loading a shared AI prompt from Promplify" canonicalPath={`/share/${token}`} />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
          <div className="mb-8 min-h-6 flex items-center">
            <div className="flex items-center space-x-2 text-gray-400">
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span className="animate-pulse">Loading...</span>
            </div>
          </div>
          <div key="share-loading" className="bg-white/5 backdrop-blur-lg border border-white/10 shadow-2xl rounded-lg overflow-hidden">
            <div className="px-4 sm:px-8 py-6 border-b border-white/10">
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-white/10 rounded w-64 max-w-full"></div>
                <div className="h-4 bg-white/10 rounded w-96 max-w-full"></div>
              </div>
            </div>
            <div className="px-4 sm:px-8 py-6 space-y-6">
              <div className="animate-pulse space-y-4">
                <div className="h-32 bg-white/10 rounded"></div>
                <div className="h-32 bg-white/10 rounded"></div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !promptData) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <SEO
          title="Prompt Not Found - Promplify"
          description="The shared prompt you're looking for might have been removed or is no longer accessible"
          canonicalPath={`/share/${token}`}
        />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
          <div className="mb-8 min-h-6 flex items-center">
            <div className="flex items-center space-x-2 text-gray-400">
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span>Error</span>
            </div>
          </div>
          <div key="share-error" className="bg-white/5 backdrop-blur-lg border border-white/10 shadow-2xl rounded-lg overflow-hidden p-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-white mb-2">Prompt Not Found</h2>
              <p className="text-gray-400 mb-4">{error || "The prompt you're looking for might have been removed or is no longer accessible."}</p>
              <div className="space-y-4">
                <Button variant="outline" onClick={() => (window.location.href = "/")}>
                  Return to Homepage
                </Button>
                <div className="text-sm text-gray-500">
                  <p>If you believe this is an error, please try:</p>
                  <ul className="list-disc list-inside mt-2">
                    <li>Refreshing the page</li>
                    <li>Checking if the share link is correct</li>
                    <li>Contacting the person who shared this prompt</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <SEO
        title={`${promptData.title} - Promplify`}
        description={promptData.description || "A shared AI prompt from Promplify"}
        canonicalPath={`/share/${token}`}
        keywords={`AI prompt, ${promptData.title}, prompt sharing, AI assistant, prompt engineering`}
      />
      <Navigation />
      <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 min-h-6 flex items-center">
          <div className="flex items-center space-x-2 text-gray-400">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">Shared Prompt</span>
          </div>
        </div>
        <div key="share-loaded" className="bg-white/5 backdrop-blur-lg border border-white/10 shadow-2xl rounded-lg overflow-hidden">
          <div className="px-4 sm:px-8 py-6 border-b border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-semibold text-white">{promptData.title}</h1>
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 hover:bg-purple-500/30">
                    v{promptData.version || "1.0.0"}
                  </Badge>
                </div>
                {promptData.description && <p className="text-gray-400">{promptData.description}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-2 text-gray-400">
                  <Eye className="w-4 h-4" />
                  <span>{viewCount}</span>
                </div>
                <SocialShare title={promptData.title} url={window.location.href} description={promptData.description || "A shared AI prompt from Promplify"} />
                <Button onClick={handleSavePrompt} disabled={isSaving} className="bg-purple-600 hover:bg-purple-700">
                  {isSaving ? "Saving..." : "Save to My Prompts"}
                </Button>
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-8 py-6 space-y-6">
            {promptData.system_prompt && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium text-gray-300">System Prompt</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-white hover:bg-white/10"
                    onClick={() => handleCopyPrompt(promptData.system_prompt)}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <pre className="text-sm whitespace-pre-wrap font-mono text-gray-300">{promptData.system_prompt}</pre>
                </div>
              </div>
            )}

            {promptData.user_prompt && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium text-gray-300">User Prompt</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-white hover:bg-white/10"
                    onClick={() => handleCopyPrompt(promptData.user_prompt)}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                  <pre className="text-sm whitespace-pre-wrap font-mono text-gray-300">{promptData.user_prompt}</pre>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-400 pt-4 border-t border-white/10">
              <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                {promptData.token_count || 0} tokens
              </Badge>
              <Badge variant="outline" className="border-blue-500/50 text-blue-300">
                AI Assistant
              </Badge>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
