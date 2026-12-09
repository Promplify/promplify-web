import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AI_PLATFORMS, composePromptLaunchText, launchPromptInAiPlatform, type AiPlatformId } from "@/lib/aiPlatforms";
import { getErrorMessage } from "@/lib/errors";
import { extractPromptVariables, substitutePromptVariables } from "@/lib/promptVariables";
import { supabase } from "@/lib/supabase";
import { likeDiscoverPrompt, saveDiscoverPromptToMyList, unlikeDiscoverPrompt } from "@/services/plazaService";
import { getTagsByPromptId } from "@/services/promptService";
import { DiscoverProfile, DiscoverPrompt, DiscoverPromptRow } from "@/types/discover";
import { Tag } from "@/types/prompt";
import { ArrowUp, Bot, Braces, Check, ChevronRight, Copy, ExternalLink, Save, Share2, ThumbsUp, Trash } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SiClaude, SiGooglegemini, SiPerplexity } from "react-icons/si";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const renderPlatformIcon = (platformId: AiPlatformId) => {
  switch (platformId) {
    case "chatgpt":
      return <Bot className="h-3.5 w-3.5" aria-hidden="true" />;
    case "claude":
      return <SiClaude className="h-3.5 w-3.5" aria-hidden="true" />;
    case "gemini":
      return <SiGooglegemini className="h-3.5 w-3.5" aria-hidden="true" />;
    case "perplexity":
      return <SiPerplexity className="h-3.5 w-3.5" aria-hidden="true" />;
  }
};

export default function DiscoverPromptPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedFilled, setCopiedFilled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discoverPrompt, setDiscoverPrompt] = useState<DiscoverPrompt | null>(null);
  const [user, setUser] = useState<DiscoverProfile | null>(null);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [tags, setTags] = useState<Pick<Tag, "id" | "name">[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [metaData, setMetaData] = useState({
    title: "Prompt Details | Promplify Discover",
    description: "Explore AI prompts shared by the Promplify community",
    keywords: "AI prompt, prompt sharing, ChatGPT prompts, Claude prompts, AI assistant, prompt engineering",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data: sessionData } = await supabase.auth.getSession();
        setIsLoggedIn(!!sessionData.session);
        setCurrentUserId(sessionData.session?.user.id || null);

        const { data: promptData, error: promptError } = await supabase
          .from("plaza_prompts")
          .select(
            `
            *,
            prompt:prompts(*),
            user_has_liked:plaza_likes!plaza_likes_plaza_prompt_id_fkey(user_id)
          `
          )
          .eq("id", id)
          .single();

        if (promptError) {
          if (promptError.code === "PGRST116") {
            setError("Prompt not found");
          } else {
            setError(promptError.message || "Failed to load prompt data");
          }
          return;
        }

        if (!promptData) {
          setError("Prompt not found");
          return;
        }

        const promptRow = promptData as DiscoverPromptRow;
        const userHasLiked = promptRow.user_has_liked?.some((like) => like.user_id === sessionData.session?.user.id) || false;

        const processedPrompt = {
          ...promptRow,
          user_has_liked: userHasLiked,
        };

        setDiscoverPrompt(processedPrompt);
        setLiked(userHasLiked);
        setLikesCount(processedPrompt.likes_count || 0);

        if (promptData.prompt && promptData.prompt.id) {
          try {
            const promptTags = await getTagsByPromptId(promptData.prompt.id);
            setTags(promptTags);
          } catch (tagErr) {
            console.error("Error fetching tags:", tagErr);
          }
        }

        if (promptData.user_id) {
          try {
            const { data: profileData } = await supabase
              .from("public_authors")
              .select("id, username, full_name, avatar_url")
              .eq("id", promptData.user_id)
              .single();

            if (profileData) {
              setUser(profileData);
            } else {
              setUser({
                id: promptData.user_id,
                full_name: "Community contributor",
                username: "user",
                avatar_url: "",
              });
            }
          } catch (userErr) {
            console.error("Error fetching user data:", userErr);
            setUser({
              id: promptData.user_id,
              full_name: "Community contributor",
              username: "user",
              avatar_url: "",
            });
          }
        }
      } catch (err: unknown) {
        console.error("Error loading discover prompt:", err);
        setError(getErrorMessage(err, "Failed to load prompt"));
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      setVariableValues({});
      fetchData();
    }
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (discoverPrompt?.prompt) {
      const title = `${discoverPrompt.prompt.title} | Promplify Discover`;
      const description = discoverPrompt.prompt.description || `Explore this "${discoverPrompt.prompt.title}" prompt shared by the Promplify community.`;
      const keywords = `AI prompt, ${discoverPrompt.prompt.title}, prompt sharing, ChatGPT prompts, Claude prompts, AI assistant, prompt engineering, ${tags.map((tag) => tag.name).join(", ")}`;

      setMetaData({ title, description, keywords });
    }
  }, [discoverPrompt, tags]);

  const handleLike = async () => {
    if (!isLoggedIn) {
      toast.error("Please log in first");
      navigate("/auth");
      return;
    }

    if (!discoverPrompt) return;

    try {
      if (liked) {
        await unlikeDiscoverPrompt(discoverPrompt.id);
        setLikesCount((prev) => Math.max(0, prev - 1));
        setLiked(false);
        toast.success("Like removed");
      } else {
        await likeDiscoverPrompt(discoverPrompt.id);
        setLikesCount((prev) => prev + 1);
        setLiked(true);
        toast.success("Prompt liked");
      }
    } catch (likeErr) {
      console.error("Error toggling like:", likeErr);
      toast.error("Operation failed, please try again");
    }
  };

  const handleSave = async () => {
    if (!discoverPrompt) return;

    try {
      setIsSaving(true);

      if (!isLoggedIn) {
        toast.error("Please log in first");
        navigate("/auth");
        return;
      }

      await saveDiscoverPromptToMyList(discoverPrompt.id);
      toast.success("Prompt saved to your list");
    } catch (saveErr) {
      console.error("Error saving prompt:", saveErr);
      toast.error("Save failed, please try again");
    } finally {
      setIsSaving(false);
    }
  };

  const rawSystemPrompt = discoverPrompt?.prompt?.system_prompt || discoverPrompt?.prompt?.content || "";
  const rawUserPrompt = discoverPrompt?.prompt?.user_prompt || "";

  const detectedVariables = useMemo(() => extractPromptVariables(rawSystemPrompt, rawUserPrompt), [rawSystemPrompt, rawUserPrompt]);
  const filledSystemPrompt = useMemo(() => substitutePromptVariables(rawSystemPrompt, variableValues), [rawSystemPrompt, variableValues]);
  const filledUserPrompt = useMemo(() => substitutePromptVariables(rawUserPrompt, variableValues), [rawUserPrompt, variableValues]);
  const launchText = useMemo(() => composePromptLaunchText(rawSystemPrompt, rawUserPrompt, variableValues), [rawSystemPrompt, rawUserPrompt, variableValues]);
  const hasFilledValues = Object.values(variableValues).some((value) => Boolean(value));

  const handleCopy = async () => {
    if (!discoverPrompt?.prompt) return;

    const parts = [];
    if (filledSystemPrompt) {
      parts.push(`System Prompt:\n${filledSystemPrompt}`);
    }
    if (filledUserPrompt) {
      parts.push(`User Prompt:\n${filledUserPrompt}`);
    }
    const content = parts.join("\n\n") || "";

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast.success("Prompt copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleCopyFilledPrompt = async () => {
    try {
      await navigator.clipboard.writeText(launchText);
      setCopiedFilled(true);
      setTimeout(() => setCopiedFilled(false), 1800);
      toast.success("Filled prompt copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleLaunchAi = async (platformId: AiPlatformId) => {
    await launchPromptInAiPlatform(platformId, launchText, (type, message) => {
      if (type === "info") {
        toast.info(message);
      } else {
        toast.error(message);
      }
    });
  };

  const handleShare = (platform: string) => {
    if (!discoverPrompt?.prompt) return;

    const url = window.location.href;
    const title = discoverPrompt.prompt.title;
    const description = discoverPrompt.prompt.description || "Check out this AI prompt on Promplify";

    let shareUrl = "";

    switch (platform) {
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${title}\n\n${description}`)}&url=${encodeURIComponent(url)}`;
        break;
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(`${title}\n\n${description}`)}`;
        break;
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(description)}`;
        break;
      case "copy":
        navigator.clipboard
          .writeText(url)
          .then(() => toast.success("Link copied to clipboard"))
          .catch(() => toast.error("Failed to copy link"));
        return;
    }

    if (shareUrl) {
      const width = 600;
      const height = 400;
      const left = window.innerWidth / 2 - width / 2;
      const top = window.innerHeight / 2 - height / 2;

      window.open(
        shareUrl,
        `Share on ${platform}`,
        `toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=${width}, height=${height}, top=${top}, left=${left}`
      );
    }
  };

  const handleRemoveFromDiscover = async () => {
    if (!discoverPrompt) return;

    try {
      setIsDeleting(true);

      if (currentUserId !== discoverPrompt.user_id) {
        toast.error("You can only remove your own shared prompts");
        return;
      }

      const { error } = await supabase.from("plaza_prompts").delete().eq("id", discoverPrompt.id);

      if (error) {
        throw error;
      }

      toast.success("Prompt removed from Discover");
      navigate("/discover/");
    } catch (removeErr) {
      console.error("Error removing prompt:", removeErr);
      toast.error("Failed to remove prompt, please try again");
    } finally {
      setIsDeleting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] text-zinc-950 flex flex-col">
        <SEO title="Loading Prompt | Promplify Discover" description="Loading a community shared AI prompt" canonicalPath={`/discover/prompt/${id}`} />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
          <div className="mb-6 min-h-6 flex items-center">
            <div className="h-4 w-48 bg-zinc-200 rounded animate-pulse" />
          </div>
          <div key="discover-prompt-loading" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-5 sm:px-8 py-6 border-b border-zinc-200">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="h-7 w-64 max-w-full bg-zinc-200 rounded animate-pulse" />
                  <div className="h-4 w-96 max-w-full bg-zinc-100 rounded animate-pulse" />
                </div>
                <div className="h-9 w-28 bg-zinc-200 rounded-md animate-pulse shrink-0" />
              </div>
            </div>
            <div className="px-5 sm:px-8 py-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-5 w-32 bg-zinc-100 rounded animate-pulse" />
                  <div className="h-6 w-20 bg-zinc-100 rounded animate-pulse" />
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
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !discoverPrompt || !discoverPrompt.prompt) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] text-zinc-950 flex flex-col">
        <SEO
          title="Prompt Not Found | Promplify Discover"
          description="The prompt you're looking for might have been removed or is no longer accessible"
          canonicalPath={`/discover/prompt/${id}`}
          robots="noindex, nofollow"
        />
        <Navigation />
        <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
          <div className="mb-6 min-h-6 flex items-center">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/" className="text-zinc-500 hover:text-zinc-950">
                      Home
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/discover/" className="text-zinc-500 hover:text-zinc-950">
                      Discover
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-zinc-950 font-medium">Not Found</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div key="discover-prompt-error" className="bg-white border border-zinc-200 rounded-xl p-8 text-center max-w-lg mx-auto mt-8">
            <h1 className="text-2xl font-semibold text-zinc-950 mb-2">Prompt Not Found</h1>
            <p className="text-sm text-zinc-600 mb-6">{error || "The prompt you're looking for might have been removed or is no longer accessible."}</p>
            <Button onClick={() => navigate("/discover/")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white">
              Return to Discover
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-zinc-950 flex flex-col">
      <SEO title={metaData.title} description={metaData.description} canonicalPath={`/discover/prompt/${id}`} keywords={metaData.keywords} />
      <Navigation />

      {showBackToTop && (
        <div className="fixed bottom-8 right-8 z-40">
          <Button
            size="icon"
            variant="outline"
            className="h-10 w-10 rounded-full border-zinc-200 bg-white shadow-sm hover:bg-zinc-50 text-zinc-800"
            onClick={scrollToTop}
          >
            <ArrowUp className="h-4 w-4" />
            <span className="sr-only">Back to top</span>
          </Button>
        </div>
      )}

      <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
        <div className="mb-6 min-h-6 flex items-center">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/" className="text-zinc-500 hover:text-zinc-950">
                    Home
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/discover/" className="text-zinc-500 hover:text-zinc-950">
                    Discover
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-zinc-950 font-medium truncate max-w-[180px] sm:max-w-md">{discoverPrompt.prompt.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div key="discover-prompt-loaded" className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {/* Header */}
          <div className="px-5 sm:px-8 py-6 border-b border-zinc-200">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 mb-2 wrap-break-word">{discoverPrompt.prompt.title}</h1>
                {discoverPrompt.prompt.description && <p className="text-zinc-600 text-sm sm:text-base max-w-3xl">{discoverPrompt.prompt.description}</p>}
              </div>

              <div className="flex flex-wrap gap-2 items-center shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLike}
                  className={`gap-1.5 h-9 ${
                    liked ? "bg-[#F5F3FF] text-[#4C1D95] border-[#DDD6FE] hover:bg-[#EDE9FE]" : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  <ThumbsUp className={`h-3.5 w-3.5 ${liked ? "fill-[#4C1D95]" : ""}`} />
                  <span className="font-mono text-xs">{likesCount}</span>
                </Button>

                {currentUserId !== discoverPrompt.user_id && isLoggedIn && (
                  <Button
                    variant="default"
                    size="sm"
                    className="gap-1.5 h-9 bg-[#2C106A] hover:bg-[#1E0B4B] text-white"
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{isSaving ? "Saving..." : "Save to Workspace"}</span>
                  </Button>
                )}

                <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 h-9 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50">
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </Button>

                {currentUserId === discoverPrompt.user_id && (
                  <Button variant="destructive" size="sm" className="gap-1.5 h-9" onClick={handleRemoveFromDiscover} disabled={isDeleting}>
                    <Trash className="h-3.5 w-3.5" />
                    <span>{isDeleting ? "Removing..." : "Remove"}</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Author, tags, and share row */}
            <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-y-3">
              <div className="flex items-center flex-1 flex-wrap gap-x-4 gap-y-2">
                <div className="flex items-center text-xs sm:text-sm text-zinc-600">
                  <Avatar className="h-6 w-6 mr-2 border border-zinc-200">
                    <AvatarImage src={user?.avatar_url || undefined} alt={user?.full_name || user?.username || "Anonymous"} className="object-cover" />
                    <AvatarFallback className="bg-[#F5F3FF] text-[#4C1D95] text-xs font-medium">
                      {(user?.full_name || user?.username || "A").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-zinc-800">{user ? user.full_name || user.username || "Anonymous" : "Anonymous"}</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(discoverPrompt.prompt.prompt_tags || tags).length > 0 ? (
                    (discoverPrompt.prompt.prompt_tags || tags).map((tagItem) => {
                      const tag = "tags" in tagItem ? tagItem.tags : tagItem;
                      return (
                        <Badge key={tag.id} variant="outline" className="bg-[#F5F3FF] text-[#4C1D95] border-[#DDD6FE] text-xs font-medium py-0.5">
                          {tag.name}
                        </Badge>
                      );
                    })
                  ) : (
                    <Badge variant="outline" className="bg-[#FAFAFB] text-zinc-500 border-zinc-200 text-xs py-0.5">
                      No tags
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-500 mr-1">Share:</span>
                <button
                  onClick={() => handleShare("twitter")}
                  className="flex items-center justify-center h-8 w-8 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 transition-colors"
                  aria-label="Share on Twitter"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                    <path d="M16.99 0h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817L3.736 19.5H.426l7.73-8.835L0 0h6.826l4.713 6.231L16.99 0Zm-1.161 17.52h1.833L5.83 1.876H3.863L15.829 17.52Z" />
                  </svg>
                  <span className="sr-only">Share on X</span>
                </button>
                <button
                  onClick={() => handleShare("facebook")}
                  className="flex items-center justify-center h-8 w-8 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 transition-colors"
                  aria-label="Share on Facebook"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512" className="h-3.5 w-3.5 fill-current">
                    <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
                  </svg>
                  <span className="sr-only">Share on Facebook</span>
                </button>
                <button
                  onClick={() => handleShare("linkedin")}
                  className="flex items-center justify-center h-8 w-8 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-3.5 w-3.5 fill-current">
                    <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
                  </svg>
                  <span className="sr-only">Share on LinkedIn</span>
                </button>
                <button
                  onClick={() => handleShare("copy")}
                  className="flex items-center justify-center h-8 w-8 rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 transition-colors"
                  aria-label="Copy link"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="sr-only">Copy link</span>
                </button>
              </div>
            </div>
          </div>

          {/* Prompt Body */}
          <div className="px-5 sm:px-8 py-6 space-y-6">
            {/* 4-Platform AI Launch Bar */}
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-zinc-900">Try this prompt in AI</div>
                <p className="text-xs text-zinc-500">Opens with your filled variables ready to run (Gemini copies full text to clipboard).</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {AI_PLATFORMS.map((platform) => (
                  <Button
                    key={platform.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleLaunchAi(platform.id)}
                    className="h-8 px-3 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 gap-1.5"
                  >
                    {renderPlatformIcon(platform.id)}
                    <span>{platform.name}</span>
                    <ExternalLink className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                  </Button>
                ))}
              </div>
            </div>

            {/* Interactive {{variable}} Fill Bar */}
            {detectedVariables.length > 0 && (
              <section className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3" aria-label="Prompt variables">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Braces className="h-4 w-4 text-[#4C1D95]" />
                    <h2 className="text-sm font-semibold text-zinc-950">Fill Variables ({detectedVariables.length})</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasFilledValues && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setVariableValues({})}
                        className="h-7 px-2 text-xs text-zinc-600 hover:text-zinc-950"
                      >
                        Clear
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleCopyFilledPrompt()}
                      className="h-7 px-2.5 text-xs border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE]"
                    >
                      {copiedFilled ? <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                      {copiedFilled ? "Copied" : "Copy Filled"}
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {detectedVariables.map((varName) => (
                    <div key={varName} className="space-y-1">
                      <Label htmlFor={`discover-var-${varName}`} className="text-xs font-mono text-[#4C1D95]">
                        {`{{${varName}}}`}
                      </Label>
                      <Input
                        id={`discover-var-${varName}`}
                        value={variableValues[varName] || ""}
                        onChange={(e) =>
                          setVariableValues((prev) => ({
                            ...prev,
                            [varName]: e.target.value,
                          }))
                        }
                        placeholder={`Value for ${varName}`}
                        className="h-8 text-xs border-zinc-200 bg-white focus-visible:ring-[#2C106A]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-sm font-semibold text-zinc-900">System Prompt</h2>
                <Badge variant="outline" className="border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] font-mono text-xs">
                  {discoverPrompt.prompt.token_count || 0} tokens
                </Badge>
              </div>
              <div className="p-4 sm:p-5 bg-[#FAFAFB] rounded-lg border border-zinc-200 font-mono text-xs sm:text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap wrap-break-word overflow-auto">
                {filledSystemPrompt}
              </div>
            </div>

            {discoverPrompt.prompt.user_prompt && (
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 mb-2.5">User Prompt</h2>
                <div className="p-4 sm:p-5 bg-[#FAFAFB] rounded-lg border border-zinc-200 font-mono text-xs sm:text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap wrap-break-word overflow-auto">
                  {filledUserPrompt}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
