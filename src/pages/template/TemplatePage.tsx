import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { SocialShare } from "@/components/share/SocialShare";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { trackPromptCopied, trackPromptCreated, trackTemplateCtaClicked, trackTemplateUsed } from "@/lib/analytics";
import { buildAuthPath } from "@/lib/authRedirect";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { countTokensExact, estimateTokenCount } from "@/lib/tokenCounter";
import { updateMeta } from "@/utils/meta";
import { Check, ChevronRight, Copy, Eye, Tag } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

interface PromptTemplate {
  id: number;
  title: string;
  description?: string;
  system_prompt: string;
  category: string;
  views: number | null;
  token_count?: number;
}

export default function TemplatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const autoSaveAttemptedRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [templateData, setTemplateData] = useState<PromptTemplate | null>(null);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const { data: template, error: templateError } = await supabase.from("prompt_template").select("*").eq("id", id).single();

        if (templateError) {
          setError(templateError.message || "Template not found");
          return;
        }

        if (!template) {
          setError("Template not found");
          return;
        }

        const systemTokens = template.system_prompt ? estimateTokenCount(template.system_prompt) : 0;
        template.token_count = systemTokens;

        setTemplateData(template as PromptTemplate);
        setViewCount(template.views || 0);

        try {
          const { data: updatedViews, error: updateError } = await supabase.rpc("increment_template_views", {
            p_template_id: template.id,
          });

          if (updateError) {
            console.warn("Failed to update view count:", updateError);
            return;
          }

          if (typeof updatedViews === "number") {
            setViewCount(updatedViews);
          } else {
            setViewCount((template.views || 0) + 1);
          }
        } catch (updateErr) {
          console.warn("Failed to update view count:", updateErr);
        }
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Failed to load template"));
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  useEffect(() => {
    if (templateData) {
      const title = `${templateData.title} | Promplify`;
      const description = templateData.description || "A prompt template from Promplify";
      const keywords = `AI prompt, ${templateData.title}, prompt template, AI assistant, prompt engineering`;

      updateMeta(title, description, keywords);
    }
  }, [templateData]);

  const handleSavePrompt = useCallback(async () => {
    if (!templateData) {
      toast.error("No template data available to save");
      return;
    }

    try {
      setIsSaving(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        trackTemplateCtaClicked("create_library");
        toast.info("Create an account to save templates to your prompt workspace");
        navigate(buildAuthPath(`/template/${id}?use=1`));
        return;
      }

      const [rawSystemTokens, { recordTemplateSaved }] = await Promise.all([
        templateData.system_prompt ? countTokensExact(templateData.system_prompt) : Promise.resolve(0),
        import("@/services/productAnalyticsService"),
      ]);
      const systemTokens = Math.ceil(rawSystemTokens);
      const userTokens = 0;
      const totalTokens = systemTokens + userTokens;

      const promptData = {
        id: crypto.randomUUID(),
        title: templateData.title,
        description: "",
        content: "",
        version: "1.0.0",
        token_count: totalTokens,
        system_tokens: systemTokens,
        user_tokens: userTokens,
        performance: 0,
        is_favorite: false,
        model: "gpt-4",
        temperature: 0.7,
        max_tokens: 2000,
        system_prompt: templateData.system_prompt,
        user_prompt: "",
        category_id: null,
        user_id: session.user.id,
      };

      const { data: savedPrompt, error } = await supabase.from("prompts").insert(promptData).select("id").single();

      if (error) {
        throw error;
      }

      try {
        await recordTemplateSaved(savedPrompt.id, templateData.id, "template_detail");
      } catch {
        console.warn("Failed to record template save");
      }

      trackPromptCreated("template_detail");
      trackTemplateUsed({
        source: "template_detail",
        templateId: templateData.id,
        category: templateData.category || "uncategorized",
      });
      toast.success("Template saved successfully");
      navigate("/dashboard", {
        state: {
          selectedPromptId: savedPrompt.id,
          source: "template",
        },
      });
    } catch (err: unknown) {
      console.error("Error saving template:", err);
      toast.error(getErrorMessage(err, "Failed to save template"));
    } finally {
      setIsSaving(false);
    }
  }, [id, navigate, templateData]);

  useEffect(() => {
    if (searchParams.get("use") !== "1" || !templateData || autoSaveAttemptedRef.current) {
      return;
    }

    autoSaveAttemptedRef.current = true;
    navigate(`/template/${id}`, { replace: true });
    void handleSavePrompt();
  }, [handleSavePrompt, id, navigate, searchParams, templateData]);

  const handleCopyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      trackPromptCopied("template_detail");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
        <SEO title="Loading Template | Promplify" description="Loading a prompt template from Promplify" canonicalPath={`/template/${id}`} />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
          <div className="mb-6 min-h-6 flex items-center">
            <div className="h-4 w-48 bg-zinc-100 rounded animate-pulse" />
          </div>
          <div key="template-loading" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-5 sm:px-8 py-6 border-b border-zinc-200 bg-[#FAFAFB]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="h-7 w-64 max-w-full bg-zinc-200 rounded animate-pulse" />
                  <div className="h-4 w-96 max-w-full bg-zinc-100 rounded animate-pulse" />
                </div>
                <div className="h-10 w-36 bg-zinc-200 rounded-md animate-pulse shrink-0" />
              </div>
            </div>
            <div className="px-5 sm:px-8 py-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-5 w-32 bg-zinc-100 rounded animate-pulse" />
                  <div className="h-8 w-20 bg-zinc-100 rounded animate-pulse" />
                </div>
                <div className="p-4 bg-[#FAFAFB] rounded-lg border border-zinc-200">
                  <div className="space-y-3">
                    <div className="h-4 w-full bg-zinc-200/70 rounded animate-pulse" />
                    <div className="h-4 w-3/4 bg-zinc-200/70 rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-zinc-200/70 rounded animate-pulse" />
                    <div className="h-4 w-2/3 bg-zinc-200/70 rounded animate-pulse" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-zinc-200">
                <div className="h-6 w-24 bg-zinc-100 rounded animate-pulse" />
                <div className="h-6 w-28 bg-zinc-100 rounded animate-pulse" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !templateData) {
    return (
      <div className="min-h-screen bg-white text-zinc-950 flex flex-col">
        <SEO
          title="Template Not Found | Promplify"
          description="The template you're looking for might have been removed or is no longer accessible"
          canonicalPath={`/template/${id}`}
        />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-16 flex items-center justify-center">
          <div key="template-error" className="text-center max-w-md border border-zinc-200 bg-[#FAFAFB] rounded-xl p-8">
            <h1 className="text-2xl font-semibold text-zinc-950 mb-2">Template Not Found</h1>
            <p className="text-sm text-zinc-600 mb-6">{error || "The template you're looking for might have been removed or is no longer accessible."}</p>
            <div className="flex items-center justify-center gap-3">
              <Button variant="outline" onClick={() => navigate("/templates/")} className="border-zinc-200 bg-white">
                Browse Templates
              </Button>
              <Button onClick={() => navigate("/")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white">
                Return Home
              </Button>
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
        title={`${templateData.title} | Promplify`}
        description={templateData.description || "A prompt template from Promplify"}
        canonicalPath={`/template/${id}`}
        keywords={`AI prompt, ${templateData.title}, prompt template, AI assistant, prompt engineering`}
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
                <BreadcrumbLink asChild>
                  <Link to="/templates/" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                    Templates
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-zinc-950 font-medium truncate max-w-[200px] sm:max-w-md">{templateData.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div key="template-loaded" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 sm:px-8 py-6 border-b border-zinc-200 bg-[#FAFAFB]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">{templateData.title}</h1>
                  <Badge variant="secondary" className="bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] font-mono text-xs hover:bg-[#F5F3FF]">
                    v1.0.0
                  </Badge>
                </div>
                {templateData.description && <p className="text-sm text-zinc-600 max-w-3xl">{templateData.description}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 px-2.5 py-1.5 rounded-md border border-zinc-200 bg-white">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{viewCount} views</span>
                </div>
                <SocialShare
                  title={templateData.title}
                  url={window.location.href}
                  description={templateData.description || "A prompt template from Promplify"}
                />
                <Button onClick={handleSavePrompt} disabled={isSaving} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-9 px-4">
                  {isSaving ? "Saving..." : "Save to My Prompts"}
                </Button>
              </div>
            </div>
          </div>

          <div className="px-5 sm:px-8 py-6 space-y-6">
            {templateData.system_prompt && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <Label className="text-sm font-semibold text-zinc-900">System Prompt</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 h-8"
                    onClick={() => handleCopyPrompt(templateData.system_prompt)}
                  >
                    {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="p-4 sm:p-5 bg-[#FAFAFB] rounded-lg border border-zinc-200">
                  <pre className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono text-zinc-800">{templateData.system_prompt}</pre>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 text-xs pt-4 border-t border-zinc-200">
              <Badge variant="outline" className="border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] font-mono">
                ~{templateData.token_count || 0} tokens
              </Badge>
              {templateData.category && (
                <Badge variant="outline" className="border-zinc-200 bg-white text-zinc-700 inline-flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  {templateData.category}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
