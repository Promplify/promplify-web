import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackPromptCreated, trackTemplateCtaClicked, trackTemplateOpened, trackTemplateSearch, trackTemplateUsed } from "@/lib/analytics";
import { buildAuthPath } from "@/lib/authRedirect";
import { fetchPublicPromptTemplates, type PublicPromptTemplate } from "@/lib/publicTemplates";
import { TEMPLATE_CATEGORIES, getTemplateCategoryBySlug } from "@/lib/templateCategories";
import { countTokensExact, estimateTokenCount } from "@/lib/tokenCounter";
import { ArrowRight, ChevronRight, ExternalLink, Search, Tag, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

type Template = PublicPromptTemplate;

const PAGE_SIZE = 15;
const templateQuickFilters = ["ChatGPT", "Claude", "Marketing", "Writing", "Coding", "Workflow"];

export default function Templates() {
  const { category } = useParams<{ category?: string }>();
  const activeCategory = category ? getTemplateCategoryBySlug(category) : undefined;
  const isUnknownCategory = Boolean(category && !activeCategory);
  const activeCategoryName = activeCategory?.name || "";

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(!isUnknownCategory);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const requestIdRef = useRef(0);
  const latestQueryRef = useRef(debouncedSearchQuery);
  const latestCategoryRef = useRef(activeCategoryName);
  const searchSurfaceRef = useRef<Parameters<typeof trackTemplateSearch>[1]>("search_input");
  const lastTrackedSearchRef = useRef("");
  const navigate = useNavigate();

  const fetchTemplates = useCallback(async (targetPage: number, queryValue: string, categoryFilter: string) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const from = targetPage * PAGE_SIZE;
      const to = from + (PAGE_SIZE - 1);
      const data = await fetchPublicPromptTemplates(from, to, queryValue, fetch, undefined, categoryFilter);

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

  useEffect(() => {
    latestCategoryRef.current = activeCategoryName;
  }, [activeCategoryName]);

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
    if (isUnknownCategory) {
      setLoading(false);
      setTemplates([]);
      setHasMore(false);
      return;
    }

    setPage(0);
    setHasMore(true);
    setTemplates([]);
    void fetchTemplates(0, debouncedSearchQuery, activeCategoryName);
  }, [activeCategoryName, debouncedSearchQuery, fetchTemplates, isUnknownCategory]);

  useEffect(() => {
    if (page === 0 || isUnknownCategory) return;
    void fetchTemplates(page, latestQueryRef.current, latestCategoryRef.current);
  }, [page, fetchTemplates, isUnknownCategory]);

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

      const [systemTokens, userTokens, { createPrompt }, { recordTemplateSaved }] = await Promise.all([
        countTokensExact(template.system_prompt || ""),
        countTokensExact(template.user_prompt || ""),
        import("@/services/promptService"),
        import("@/services/productAnalyticsService"),
      ]);
      const totalTokens = systemTokens + userTokens;

      const promptData = {
        id: uuidv4(),
        title: template.title,
        description: template.description || "",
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
        user_prompt: template.user_prompt || "",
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

  if (isUnknownCategory) {
    return (
      <>
        <SEO
          canonicalPath={`/templates/${category}/`}
          title="Category Not Found | Promplify"
          description="The requested prompt template category could not be found."
          robots="noindex, nofollow"
        />
        <div className="flex flex-col min-h-screen bg-white text-zinc-950">
          <Navigation />
          <main className="flex-1 min-h-screen w-full max-w-7xl mx-auto px-4 sm:px-7 py-16 flex items-center justify-center">
            <div className="text-center max-w-md border border-zinc-200 bg-[#FAFAFB] rounded-xl p-8">
              <h1 className="text-2xl font-semibold text-zinc-950 mb-2">Category Not Found</h1>
              <p className="text-sm text-zinc-600 mb-6">
                We could not find a prompt template category matching &ldquo;{category}&rdquo;. Explore our curated categories instead.
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" onClick={() => navigate("/templates/")} className="border-zinc-200 bg-white">
                  Browse All Templates
                </Button>
                <Button onClick={() => navigate("/")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white">
                  Return Home
                </Button>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  const seoTitle = activeCategory ? activeCategory.seoTitle : "AI Prompt Templates & Reusable Prompt Library | Promplify";
  const seoDescription = activeCategory
    ? activeCategory.seoDescription
    : "Browse reusable AI prompt templates for ChatGPT, Claude, Gemini, and Perplexity. Find coding, writing, marketing, and research prompts to save into your prompt library.";
  const canonicalPath = activeCategory ? `/templates/${activeCategory.slug}/` : "/templates/";

  return (
    <>
      <SEO
        canonicalPath={canonicalPath}
        title={seoTitle}
        description={seoDescription}
        keywords="AI prompt templates, prompt library, ChatGPT prompt templates, Claude prompt templates, Gemini prompt templates, Perplexity prompt templates, reusable prompts, prompt engineering templates"
      />
      <div className="flex flex-col min-h-screen bg-white text-zinc-950">
        <Navigation />

        <main className="flex-1 min-h-screen">
          {/* Editorial Header */}
          <section className="border-b border-zinc-200 bg-[#FAFAFB] py-10 sm:py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-7">
              <div className="max-w-3xl">
                {activeCategory ? (
                  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 mb-4">
                    <Link to="/templates/" className="hover:text-zinc-950 transition-colors">
                      Templates
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="font-medium text-zinc-900">{activeCategory.label}</span>
                  </nav>
                ) : (
                  <div className="inline-flex items-center gap-2 mb-4 px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] text-xs font-medium border border-[#DDD6FE]">
                    <span>Prompt Library &middot; Ready for ChatGPT, Claude, Gemini, and Perplexity</span>
                  </div>
                )}

                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 mb-3">
                  {activeCategory ? `${activeCategory.label} Prompt Templates` : "Reusable AI Prompt Templates"}
                </h1>
                <p className="text-zinc-600 text-base sm:text-lg leading-relaxed mb-6">
                  {activeCategory
                    ? activeCategory.description
                    : "Start faster with structured prompt templates for writing, coding, research, marketing, and repeatable AI workflows."}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={() => {
                      trackTemplateCtaClicked("create_library");
                      navigate("/auth?mode=register");
                    }}
                    className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-10 px-4"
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
                    className="border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 h-10 px-4"
                  >
                    Explore community prompts
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* Categories, Search, Filters & Grid */}
          <section className="max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-12">
            {/* Canonical Category Links */}
            <nav aria-label="Template categories" className="flex flex-wrap items-center gap-2 mb-6">
              <Link
                to="/templates/"
                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                  !activeCategory
                    ? "bg-[#2C106A] text-white border-[#2C106A]"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                }`}
              >
                All Categories
              </Link>
              {TEMPLATE_CATEGORIES.map((cat) => {
                const isActive = activeCategory?.slug === cat.slug;
                return (
                  <Link
                    key={cat.slug}
                    to={`/templates/${cat.slug}/`}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                      isActive ? "bg-[#2C106A] text-white border-[#2C106A]" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-col gap-4 mb-8">
              <div className="relative max-w-2xl">
                <div className="flex items-center bg-white rounded-lg border border-zinc-200 focus-within:border-zinc-400 transition-colors">
                  <div className="flex-none pl-3.5">
                    {searchQuery.trim() !== debouncedSearchQuery ? (
                      <div className="w-4 h-4 border-2 border-[#2C106A] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Search className="w-4 h-4 text-zinc-400" />
                    )}
                  </div>
                  <Input
                    type="text"
                    placeholder={
                      activeCategory ? `Search ${activeCategory.label} templates...` : "Search templates by title, description, or prompt content..."
                    }
                    value={searchQuery}
                    onChange={(e) => applyTemplateSearch(e.target.value, "search_input")}
                    className="flex-1 h-11 px-3 bg-transparent border-0 focus-visible:ring-0 focus:outline-hidden text-sm text-zinc-950 placeholder:text-zinc-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => applyTemplateSearch("", "search_input")}
                      className="flex-none pr-3.5 text-zinc-400 hover:text-zinc-700 transition-colors"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {templateQuickFilters.map((filter) => {
                    const isSelected = searchQuery.trim().toLowerCase() === filter.toLowerCase();
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => applyTemplateSearch(isSelected ? "" : filter, "quick_filter")}
                        className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                          isSelected
                            ? "bg-[#F5F3FF] text-[#4C1D95] border-[#DDD6FE]"
                            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                        }`}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span>Community &amp; curated library</span>
                  <span aria-hidden="true">&middot;</span>
                  <a
                    href="https://github.com/f/awesome-chatgpt-prompts"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-700 hover:text-[#2C106A] font-medium transition-colors"
                  >
                    awesome-chatgpt-prompts
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </div>
              </div>
            </div>

            <div className="min-h-[720px]">
              {loading && page === 0 && templates.length === 0 ? (
                <div key="templates-skeleton" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-label="Loading templates">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="min-h-[280px] rounded-xl border border-zinc-200 bg-white p-5 flex flex-col animate-pulse">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="h-5 w-20 bg-zinc-100 rounded" />
                        <div className="h-4 w-16 bg-zinc-100 rounded" />
                      </div>
                      <div className="h-5 w-2/3 bg-zinc-200 rounded mb-4" />
                      <div className="h-28 w-full bg-zinc-100 rounded-lg mb-4 flex-1" />
                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                        <div className="h-4 w-24 bg-zinc-100 rounded" />
                        <div className="h-8 w-28 bg-zinc-200 rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {!loading && templates.length === 0 ? (
                <div className="text-center py-16 rounded-xl border border-zinc-200 bg-[#FAFAFB]">
                  <p className="text-sm font-medium text-zinc-900 mb-1">
                    {searchQuery
                      ? `No templates found for "${searchQuery}"`
                      : activeCategory
                        ? `No templates available in ${activeCategory.label} yet`
                        : "No templates available right now"}
                  </p>
                  <p className="text-xs text-zinc-500 mb-4">
                    {searchQuery ? "Try a broader keyword or clear the active filter." : "Explore other categories or browse all templates."}
                  </p>
                  {searchQuery ? (
                    <Button variant="outline" size="sm" onClick={() => applyTemplateSearch("", "search_input")} className="border-zinc-200 bg-white">
                      Reset Search
                    </Button>
                  ) : activeCategory ? (
                    <Button variant="outline" size="sm" onClick={() => navigate("/templates/")} className="border-zinc-200 bg-white">
                      View All Templates
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {templates.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {templates.map((template) => {
                    const combinedPreviewText = `${template.system_prompt || ""}\n${template.user_prompt || ""}`;
                    return (
                      <article
                        key={template.id}
                        className="group bg-white border border-zinc-200 hover:border-zinc-300 rounded-xl p-5 flex flex-col h-full transition-colors cursor-pointer"
                        onClick={() => {
                          trackTemplateOpened({ templateId: template.id, category: template.category });
                          navigate(`/template/${template.id}`);
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          {template.category ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-xs font-medium">
                              <Tag className="w-3 h-3" />
                              {template.category}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 text-xs font-medium">Template</span>
                          )}
                          <span className="font-mono text-xs text-zinc-500" title="Estimated GPT-4 tokens">
                            ~{estimateTokenCount(combinedPreviewText)} tokens
                          </span>
                        </div>

                        <h3 className="text-base font-semibold text-zinc-950 leading-snug mb-1.5 line-clamp-1 group-hover:text-[#2C106A] transition-colors">
                          {template.title}
                        </h3>

                        {template.description && <p className="text-xs text-zinc-600 leading-relaxed mb-3 line-clamp-2">{template.description}</p>}

                        <div className="font-mono text-xs leading-relaxed text-zinc-600 bg-[#FAFAFB] px-3.5 py-3 rounded-lg border border-zinc-200 mb-4 flex-1 min-h-[112px] overflow-hidden">
                          <div className="whitespace-pre-wrap line-clamp-4">{template.system_prompt}</div>
                        </div>

                        <div className="mt-auto pt-3 border-t border-zinc-100 flex items-center justify-between gap-3" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => {
                              trackTemplateOpened({ templateId: template.id, category: template.category });
                              navigate(`/template/${template.id}`);
                            }}
                            className="text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
                          >
                            View details &rarr;
                          </button>
                          <Button
                            size="sm"
                            onClick={() => handleUseTemplate(template)}
                            className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white font-medium h-8 px-3 rounded-md whitespace-nowrap text-xs"
                          >
                            <span className="flex items-center gap-1.5">
                              Use Template
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {loading && page > 0 ? (
                <div
                  key="templates-load-more-skeleton"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5"
                  aria-label="Loading more templates"
                >
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="min-h-[280px] rounded-xl border border-zinc-200 bg-white p-5 flex flex-col animate-pulse">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="h-5 w-20 bg-zinc-100 rounded" />
                        <div className="h-4 w-16 bg-zinc-100 rounded" />
                      </div>
                      <div className="h-5 w-2/3 bg-zinc-200 rounded mb-4" />
                      <div className="h-28 w-full bg-zinc-100 rounded-lg mb-4 flex-1" />
                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                        <div className="h-4 w-24 bg-zinc-100 rounded" />
                        <div className="h-8 w-28 bg-zinc-200 rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* User-triggered pagination prevents unexpected footer layout shifts during scrolling */}
            <div className="h-20 mt-8 flex items-center justify-center relative">
              {loading && page > 0 ? (
                <div className="bg-white px-4 py-2 rounded-lg border border-zinc-200">
                  <div className="flex items-center gap-2.5 text-sm text-zinc-600">
                    <div className="w-4 h-4 border-2 border-[#2C106A] border-t-transparent rounded-full animate-spin" />
                    <span>Loading more templates...</span>
                  </div>
                </div>
              ) : hasMore && templates.length > 0 ? (
                <Button type="button" variant="outline" onClick={handleLoadMore} className="px-6 h-10 bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-900">
                  Load More Templates
                </Button>
              ) : !loading && !hasMore && templates.length > 0 ? (
                <p className="text-xs text-zinc-500">All matching templates are loaded.</p>
              ) : null}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
