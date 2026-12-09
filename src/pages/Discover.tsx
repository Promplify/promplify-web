import { DiscoverFeatured } from "@/components/discover/DiscoverFeatured";
import { DiscoverGrid } from "@/components/discover/DiscoverGrid";
import { DiscoverHeader } from "@/components/discover/DiscoverHeader";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabase";
import { getDiscoverPrompts, getFeaturedDiscoverPrompts } from "@/services/plazaService";
import { DiscoverProfile, DiscoverPrompt } from "@/types/discover";
import { useEffect, useState } from "react";

const Discover = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [discoverPrompts, setDiscoverPrompts] = useState<DiscoverPrompt[]>([]);
  const [featuredPrompts, setFeaturedPrompts] = useState<DiscoverPrompt[]>([]);
  const [authorsById, setAuthorsById] = useState<Record<string, DiscoverProfile>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [sortBy, setSortBy] = useState<"likes_count" | "created_at">("likes_count");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const fetchDiscoverContent = async () => {
      setIsLoading(true);
      try {
        const offset = (currentPage - 1) * itemsPerPage;
        const [featuredData, { data, count }] = await Promise.all([getFeaturedDiscoverPrompts(5), getDiscoverPrompts(itemsPerPage, offset, sortBy)]);

        setFeaturedPrompts(featuredData);
        setDiscoverPrompts(data);
        setTotalCount(count || 0);

        const userIds = Array.from(new Set([...featuredData, ...data].map((item) => item.user_id).filter(Boolean)));
        if (userIds.length > 0) {
          try {
            const { data: authorRows } = await supabase.from("public_authors").select("id, username, full_name, avatar_url").in("id", userIds);
            if (Array.isArray(authorRows)) {
              const nextAuthors: Record<string, DiscoverProfile> = {};
              for (const row of authorRows) {
                if (row?.id) {
                  nextAuthors[row.id] = row as DiscoverProfile;
                }
              }
              setAuthorsById(nextAuthors);
            }
          } catch (authorErr) {
            console.warn("Failed to load discover authors:", authorErr);
          }
        }
      } catch (error) {
        console.error("Error fetching discover content:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiscoverContent();
  }, [currentPage, sortBy]);

  const handleSortChange = (value: "likes_count" | "created_at") => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-zinc-950 flex flex-col">
      <SEO
        canonicalPath="/discover/"
        title="Community Prompts & Shared AI Prompts | Promplify"
        description="Discover community prompts, browse shared AI prompt examples, and save useful prompts into your own prompt library for repeatable AI workflows."
        keywords="community prompts, shared prompts, AI prompt library, shared AI prompts, ChatGPT prompts, Claude prompts, prompt discovery"
      />
      <Navigation />
      <main className="flex-1 min-h-screen pb-14 sm:pb-16">
        <DiscoverHeader />

        <section className="max-w-7xl mx-auto px-4 sm:px-7 mt-8 sm:mt-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">Shared Prompt Library</h2>
              <p className="text-sm text-zinc-600 mt-0.5">Inspect prompt instructions, tags, and community favorites.</p>
            </div>
            <Tabs value={sortBy} onValueChange={(value) => handleSortChange(value as "likes_count" | "created_at")}>
              <TabsList className="bg-white border border-zinc-200 p-1">
                <TabsTrigger value="likes_count" className="data-[state=active]:bg-[#F5F3FF] data-[state=active]:text-[#4C1D95] text-xs sm:text-sm">
                  Most Popular
                </TabsTrigger>
                <TabsTrigger value="created_at" className="data-[state=active]:bg-[#F5F3FF] data-[state=active]:text-[#4C1D95] text-xs sm:text-sm">
                  Recently Added
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <DiscoverGrid
            prompts={discoverPrompts}
            isLoading={isLoading}
            currentPage={currentPage}
            totalItems={totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            authorsById={authorsById}
          />
        </section>

        {featuredPrompts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-7 mt-12 sm:mt-14 min-h-[340px]">
            <div className="mb-5">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">Featured Community Prompts</h2>
              <p className="text-sm text-zinc-600 mt-0.5">Curated examples highlighted for clarity and reusability.</p>
            </div>
            <DiscoverFeatured featuredPrompts={featuredPrompts} authorsById={authorsById} />
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Discover;
