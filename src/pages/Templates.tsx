import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackPromptCreated, trackTemplateCtaClicked, trackTemplateOpened, trackTemplateSearch, trackTemplateUsed } from "@/lib/analytics";
import { buildAuthPath } from "@/lib/authRedirect";
import { fetchPublicPromptTemplates, type PublicPromptTemplate } from "@/lib/publicTemplates";
import { countTokensExact, estimateTokenCount } from "@/lib/tokenCounter";
import { ArrowRight, Search, Sparkles, Tag, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

type Template = PublicPromptTemplate;

const PAGE_SIZE = 15;
const templateQuickFilters = ["ChatGPT", "Claude", "Marketing", "Writing", "Coding", "Workflow"];

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const requestIdRef = useRef(0);
  const latestQueryRef = useRef(debouncedSearchQuery);
  const searchSurfaceRef = useRef<Parameters<typeof trackTemplateSearch>[1]>("search_input");
  const lastTrackedSearchRef = useRef("");
  const navigate = useNavigate();

  const fetchTemplates = useCallback(async (targetPage: number, queryValue: string) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const from = targetPage * PAGE_SIZE;
      const to = from + (PAGE_SIZE - 1);
      const data = await fetchPublicPromptTemplates(from, to, queryValue);

      if (requestId !== requestIdRef.current) return;

      if (data.length < PAGE_SIZE) {
        setHasMore(false);
      }

      if (targetPage === 0) {
        setTemplates(data);
      } else {
        setTemplates((prev) => [...prev, ...data]);
      }
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error("Error fetching templates:", error);
      setHasMore(false);
      toast.error("Failed to load templates");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    latestQueryRef.current = debouncedSearchQuery;
    const query = debouncedSearchQuery.trim();
    if (!query) return;

    const surface = searchSurfaceRef.current;
    const trackingKey = `${surface}:${query}`;
    if (trackingKey !== lastTrackedSearchRef.current) {
      trackTemplateSearch(query, surface);
      lastTrackedSearchRef.current = trackingKey;
    }
    searchSurfaceRef.current = "search_input";
  }, [debouncedSearchQuery]);

  const applyTemplateSearch = (query: string, surface: Parameters<typeof trackTemplateSearch>[1]) => {
    searchSurfaceRef.current = surface;
    setSearchQuery(query);
  };

  const handleLoadMore = () => {
    if (hasMore && !loading && templates.length > 0) {
      setPage((prev) => prev + 1);
    }
  };

  useEffect(() => {
    setPage(0);
    setHasMore(true);
    setTemplates([]);
    fetchTemplates(0, debouncedSearchQuery);
  }, [debouncedSearchQuery, fetchTemplates]);

  useEffect(() => {
    if (page === 0) return;
    fetchTemplates(page, latestQueryRef.current);
  }, [page, fetchTemplates]);

  const handleUseTemplate = async (template: Template) => {
    try {
      const { supabase } = await import("@/lib/supabase");
      const session = await supabase.auth.getSession();
      if (!session.data.session?.user.id) {
        trackTemplateCtaClicked("create_library");
        toast.info("Create an account to save templates to your prompt workspace");
        navigate(buildAuthPath(`/template/${template.id}?use=1`));
        return;
      }

      const [systemTokens, { createPrompt }, { recordTemplateSaved }] = await Promise.all([
        countTokensExact(template.system_prompt || ""),
        import("@/services/promptService"),
        import("@/services/productAnalyticsService"),
      ]);
      const userTokens = 0; // No user prompt initially
      const totalTokens = systemTokens + userTokens;

      const promptData = {
        id: uuidv4(),
        title: template.title,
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
        system_prompt: template.system_prompt,
        user_prompt: "",
        category_id: null,
        user_id: session.data.session.user.id,
      };

      const newPrompt = await createPrompt(promptData);
      try {
        await recordTemplateSaved(newPrompt.id, template.id, "templates");
      } catch {
        console.warn("Failed to record template save");
      }
      trackPromptCreated("template");
      trackTemplateUsed({
        source: "templates",
        templateId: template.id,
        category: template.category || "uncategorized",
      });
      toast.success("Template copied to your prompts");

      navigate("/dashboard", {
        state: {
          selectedPromptId: newPrompt.id,
          source: "template",
        },
      });
    } catch (error) {
      console.error("Error using template:", error);
      toast.error("Failed to use template");
    }
  };

  return (
    <>
      <SEO
        canonicalPath="/templates/"
        title="AI Prompt Templates & Reusable Prompt Library | Promplify"
        description="Browse reusable AI prompt templates for ChatGPT, Claude, and Gemini. Find coding, writing, marketing, and research prompts to save into your prompt library."
        keywords="AI prompt templates, prompt library, ChatGPT prompt templates, Claude prompt templates, reusable prompts, prompt engineering templates, workflow prompts"
      />
      <div className="flex flex-col min-h-screen bg-linear-to-b from-white to-gray-50">
        <Navigation />

        <main className="flex-1 min-h-screen pt-20 sm:pt-24 pb-12 sm:pb-16">
          <div className="container mx-auto px-3 sm:px-4 md:px-6">
            <div className="max-w-4xl mx-auto text-center mb-8">
              <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-sm font-medium border border-primary/10">
                <Sparkles className="w-4 h-4" />
                <span>AI Prompt Templates for ChatGPT and Claude</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-5 text-gray-950">Reusable AI Prompt Templates</h1>
              <p className="text-gray-600 text-base sm:text-lg mb-6 font-medium max-w-3xl mx-auto">
                Start faster with structured prompt templates for writing, coding, research, marketing, and repeatable AI workflows.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  onClick={() => {
                    trackTemplateCtaClicked("create_library");
                    navigate("/auth?mode=register");
                  }}
                  className="w-full sm:w-auto bg-primary hover:bg-[#1F0B4C] text-white"
                >
                  Start building prompts
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    trackTemplateCtaClicked("discover");
                    navigate("/discover/");
                  }}
                  className="w-full sm:w-auto"
                >
                  Explore community prompts
                </Button>
              </div>
            </div>

            {/* Search Section */}
            <div className="max-w-2xl mx-auto mb-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-linear-to-r from-[#2C106A] to-purple-600 rounded-full blur-md opacity-25 group-hover:opacity-30 transition-opacity" />
                <div className="relative flex items-center bg-white rounded-full border border-gray-200 shadow-xs transition-shadow group-hover:shadow-md">
                  <div className="flex-none pl-5">
                    {searchQuery.trim() !== debouncedSearchQuery ? (
                      <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Search className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <Input
                    type="text"
                    placeholder="Search templates by title, content, or category..."
                    value={searchQuery}
                    onChange={(e) => applyTemplateSearch(e.target.value, "search_input")}
                    className="flex-1 h-12 sm:h-14 px-3 sm:px-4 py-3 sm:py-4 bg-transparent border-0 focus:ring-0 focus:outline-hidden text-sm sm:text-base placeholder:text-gray-400"
                    style={{ boxShadow: "none" }}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => applyTemplateSearch("", "search_input")}
                      className="flex-none pr-5 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="max-w-3xl mx-auto mb-8 flex flex-wrap items-center justify-center gap-2">
              {templateQuickFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => applyTemplateSearch(filter, "quick_filter")}
                  className="px-3 py-1.5 rounded-full border border-gray-200 bg-white text-sm text-gray-600 hover:border-primary/30 hover:text-primary transition-colors"
                >
                  {filter}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-10">
              <span>Templates are sourced from</span>
              <a
                href="https://github.com/f/awesome-chatgpt-prompts"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors"
              >
                awesome-chatgpt-prompts
                <svg className="w-3.5 h-3.5 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 7h10v10M7 17L17 7" />
                </svg>
              </a>
              <span className="px-2 text-gray-300">•</span>
              <span>an open-source collection of ChatGPT prompts</span>
            </div>
            <div className="max-w-6xl mx-auto space-y-3 min-h-[1020px]">
              {loading && page === 0 && templates.length === 0 ? (
                <div key="templates-skeleton" className="space-y-3" aria-label="Loading templates">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="min-h-[244px] rounded-lg border border-gray-200 bg-white p-5 animate-pulse">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <div className="h-6 w-1/3 bg-gray-200 rounded mb-3" />
                          <div className="flex gap-2.5">
                            <div className="h-7 w-24 bg-gray-100 rounded-md" />
                            <div className="h-7 w-28 bg-gray-100 rounded-md" />
                          </div>
                        </div>
                        <div className="h-9 w-32 bg-gray-200 rounded-md shrink-0" />
                      </div>
                      <div className="h-28 sm:h-32 w-full bg-gray-100 rounded-md" />
                    </div>
                  ))}
                </div>
              ) : null}
              {!loading && templates.length === 0 && searchQuery ? (
                <div className="text-center py-12 text-sm text-gray-500">No templates found for "{searchQuery}"</div>
              ) : null}
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="group relative bg-white border border-gray-200 hover:border-primary/20 rounded-lg p-5 transition-all duration-300 hover:shadow-md cursor-pointer"
                  onClick={() => {
                    trackTemplateOpened({ templateId: template.id, category: template.category });
                    navigate(`/template/${template.id}`);
                  }}
                >
                  {/* Header Section with Title and Actions */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 leading-tight mb-3 line-clamp-1 group-hover:text-primary transition-colors">
                        {template.title}
                      </h3>
                      <div className="flex items-center flex-wrap gap-2.5 text-sm">
                        <div
                          className="inline-flex items-center px-2.5 py-1 rounded-md bg-linear-to-r from-purple-50 to-purple-50/50 text-purple-700 border border-purple-100/80 shadow-xs shadow-purple-100/50"
                          title="Estimated GPT-4 tokens"
                        >
                          <span className="font-semibold">~{estimateTokenCount(template.system_prompt)}</span>
                          <span className="ml-1 text-purple-500 font-medium">tokens</span>
                        </div>
                        {template.category && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-gray-200"></span>
                            <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-linear-to-r from-[#2C106A]/5 to-purple-50/30 text-primary border border-primary/10 shadow-xs shadow-purple-100/30">
                              <Tag className="w-3.5 h-3.5 mr-1.5 stroke-[2.5] opacity-80" />
                              <span className="font-medium">{template.category}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        onClick={() => handleUseTemplate(template)}
                        className="bg-primary hover:bg-primary/90 text-white font-medium shadow-xs hover:shadow-sm transition-all duration-200 px-5 h-9 rounded-md whitespace-nowrap"
                      >
                        <span className="flex items-center gap-1.5">
                          Use Template
                          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        </span>
                      </Button>
                    </div>
                  </div>

                  {/* Prompt Content */}
                  <div className="relative">
                    <div className="font-mono text-xs sm:text-sm text-gray-600 bg-gray-50/70 px-3 sm:px-5 py-3 sm:py-4 rounded-md border border-gray-200/80 min-h-[100px] sm:h-32 overflow-hidden">
                      <div className="leading-relaxed whitespace-pre-wrap line-clamp-3 sm:line-clamp-4">{template.system_prompt}</div>
                      <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-linear-to-t from-gray-50 via-gray-50/95 to-transparent pointer-events-none"></div>
                    </div>
                  </div>
                </div>
              ))}
              {loading && page > 0 ? (
                <div key="templates-load-more-skeleton" className="space-y-3" aria-label="Loading more templates">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="min-h-[244px] rounded-lg border border-gray-200 bg-white p-5 animate-pulse">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <div className="h-6 w-1/3 bg-gray-200 rounded mb-3" />
                          <div className="flex gap-2.5">
                            <div className="h-7 w-24 bg-gray-100 rounded-md" />
                            <div className="h-7 w-28 bg-gray-100 rounded-md" />
                          </div>
                        </div>
                        <div className="h-9 w-32 bg-gray-200 rounded-md shrink-0" />
                      </div>
                      <div className="h-28 sm:h-32 w-full bg-gray-100 rounded-md" />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* User-triggered pagination prevents unexpected footer layout shifts during scrolling */}
            <div className="h-24 mt-8 flex items-center justify-center relative">
              {loading && page > 0 ? (
                <div className="relative bg-white px-4 py-2 rounded-full border border-gray-100 shadow-xs">
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span>Loading more templates...</span>
                  </div>
                </div>
              ) : hasMore && templates.length > 0 ? (
                <Button type="button" variant="outline" onClick={handleLoadMore} className="px-6 h-10 bg-white hover:bg-gray-50">
                  Load More Templates
                </Button>
              ) : !loading && !hasMore && templates.length > 0 ? (
                <div className="text-center animate-fade-in">
                  <div className="inline-block px-4 py-2 rounded-full bg-gray-50 border border-gray-100">
                    <p className="text-sm font-medium text-gray-600">You've reached the end of the list</p>
                    <p className="text-xs mt-1 text-gray-400">Check back later for more templates</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
