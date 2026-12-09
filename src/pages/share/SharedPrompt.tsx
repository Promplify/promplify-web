"use client";

import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { SocialShare } from "@/components/share/SocialShare";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { getSharedPrompt, type SharedPromptContent } from "@/services/shareService";
import { updateMeta } from "@/utils/meta";
import { Check, ChevronRight, Copy, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function SharedPromptPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<"system" | "user" | null>(null);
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

  useEffect(() => {
    if (promptData) {
      const title = `${promptData.title} | Promplify`;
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

      const { error } = await supabase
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

  const handleCopyPrompt = async (text: string, which: "system" | "user") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      setTimeout(() => setCopiedKey(null), 1800);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
        <SEO
          title="Loading Shared Prompt | Promplify"
          description="Loading a shared AI prompt from Promplify"
          canonicalPath={`/share/${token}`}
          robots="noindex, nofollow"
        />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
          <div className="mb-6 min-h-6 flex items-center">
            <div className="h-4 w-48 bg-zinc-100 rounded animate-pulse" />
          </div>
          <div key="share-loading" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-5 sm:px-8 py-6 border-b border-zinc-200 bg-[#FAFAFB]">
              <div className="animate-pulse space-y-3">
                <div className="h-7 bg-zinc-200 rounded w-64 max-w-full" />
                <div className="h-4 bg-zinc-100 rounded w-96 max-w-full" />
              </div>
            </div>
            <div className="px-5 sm:px-8 py-6 space-y-6">
              <div className="animate-pulse space-y-4">
                <div className="h-32 bg-[#FAFAFB] border border-zinc-200 rounded-lg" />
                <div className="h-32 bg-[#FAFAFB] border border-zinc-200 rounded-lg" />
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
      <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
        <SEO
          title="Prompt Not Found | Promplify"
          description="The shared prompt you're looking for might have been removed or is no longer accessible"
          canonicalPath={`/share/${token}`}
          robots="noindex, nofollow"
        />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
          <div className="mb-6 min-h-6 flex items-center">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                      Home
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-zinc-950 font-medium">Shared Prompt</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div key="share-error" className="bg-[#FAFAFB] border border-zinc-200 rounded-xl p-8 text-center max-w-xl mx-auto mt-8">
            <h1 className="text-2xl font-semibold text-zinc-950 mb-2">Prompt Not Found</h1>
            <p className="text-sm text-zinc-600 mb-6">{error || "The prompt you're looking for might have been removed or is no longer accessible."}</p>
            <Button onClick={() => navigate("/")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white mb-6">
              Return to Homepage
            </Button>
            <div className="text-xs text-zinc-500 border-t border-zinc-200 pt-4 text-left">
              <p className="font-medium text-zinc-700 mb-1.5">If you believe this is an error, please try:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Refreshing the page</li>
                <li>Checking if the share link is correct</li>
                <li>Contacting the person who shared this prompt</li>
              </ul>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
      <SEO
        title={`${promptData.title} | Promplify`}
        description={promptData.description || "A shared AI prompt from Promplify"}
        canonicalPath={`/share/${token}`}
        keywords={`AI prompt, ${promptData.title}, prompt sharing, AI assistant, prompt engineering`}
        robots="noindex, nofollow"
      />
      <Navigation />
      <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
        <div className="mb-6 min-h-6 flex items-center">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                    Home
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-zinc-950 font-medium">Shared Prompt</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div key="share-loaded" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 sm:px-8 py-6 border-b border-zinc-200 bg-[#FAFAFB]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">{promptData.title}</h1>
                  <Badge variant="secondary" className="bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] font-mono text-xs hover:bg-[#F5F3FF]">
                    v{promptData.version || "1.0.0"}
                  </Badge>
                </div>
                {promptData.description && <p className="text-sm text-zinc-600 max-w-3xl">{promptData.description}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 px-2.5 py-1.5 rounded-md border border-zinc-200 bg-white">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{viewCount} views</span>
                </div>
                <SocialShare title={promptData.title} url={window.location.href} description={promptData.description || "A shared AI prompt from Promplify"} />
                <Button onClick={handleSavePrompt} disabled={isSaving} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-9 px-4">
                  {isSaving ? "Saving..." : "Save to My Prompts"}
                </Button>
              </div>
            </div>
          </div>

          <div className="px-5 sm:px-8 py-6 space-y-6">
            {promptData.system_prompt && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-sm font-semibold text-zinc-900">System Prompt</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 h-8"
                    onClick={() => handleCopyPrompt(promptData.system_prompt, "system")}
                  >
                    {copiedKey === "system" ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                    {copiedKey === "system" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="p-4 sm:p-5 bg-[#FAFAFB] rounded-lg border border-zinc-200">
                  <pre className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono text-zinc-800">{promptData.system_prompt}</pre>
                </div>
              </div>
            )}

            {promptData.user_prompt && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-sm font-semibold text-zinc-900">User Prompt</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 h-8"
                    onClick={() => handleCopyPrompt(promptData.user_prompt, "user")}
                  >
                    {copiedKey === "user" ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                    {copiedKey === "user" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="p-4 sm:p-5 bg-[#FAFAFB] rounded-lg border border-zinc-200">
                  <pre className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono text-zinc-800">{promptData.user_prompt}</pre>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 text-xs pt-4 border-t border-zinc-200">
              <Badge variant="outline" className="border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] font-mono">
                {promptData.token_count || 0} tokens
              </Badge>
              <Badge variant="outline" className="border-zinc-200 bg-white text-zinc-700">
                Shared Prompt
              </Badge>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
