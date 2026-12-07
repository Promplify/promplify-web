import { DiscoverFeatured } from "@/components/discover/DiscoverFeatured";
import { DiscoverGrid } from "@/components/discover/DiscoverGrid";
import { DiscoverHeader } from "@/components/discover/DiscoverHeader";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDiscoverPrompts, getFeaturedDiscoverPrompts } from "@/services/plazaService";
import { DiscoverPrompt } from "@/types/discover";
import { useEffect, useState } from "react";

const Discover = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [discoverPrompts, setDiscoverPrompts] = useState<DiscoverPrompt[]>([]);
  const [featuredPrompts, setFeaturedPrompts] = useState<DiscoverPrompt[]>([]);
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
    setCurrentPage(1); // Reset to first page
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        canonicalPath="/discover/"
        title="Community Prompts, Shared AI Prompts & Prompt Library - Promplify"
        description="Discover community prompts, browse shared AI prompt examples, and save useful prompts into your own prompt library for repeatable AI workflows."
        keywords="community prompts, shared prompts, AI prompt library, shared AI prompts, ChatGPT prompts, Claude prompts, prompt discovery"
      />
      <Navigation />
      <main className="pt-12 sm:pt-16 pb-12 sm:pb-16">
        <DiscoverHeader />

        {(isLoading || featuredPrompts.length > 0) && (
          <section className="container mx-auto px-3 sm:px-4 md:px-6 max-w-7xl mt-8 sm:mt-10 min-h-[364px]">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Featured Community Prompts</h2>
            {featuredPrompts.length > 0 ? (
              <DiscoverFeatured featuredPrompts={featuredPrompts} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-hidden="true">
                <div className="h-[316px] rounded-xl bg-gray-200/70 animate-pulse" />
                <div className="hidden sm:block h-[316px] rounded-xl bg-gray-200/70 animate-pulse" />
                <div className="hidden lg:block h-[316px] rounded-xl bg-gray-200/70 animate-pulse" />
                <div className="hidden xl:block h-[316px] rounded-xl bg-gray-200/70 animate-pulse" />
              </div>
            )}
          </section>
        )}

        <section className="container mx-auto px-3 sm:px-4 md:px-6 max-w-7xl mt-8 sm:mt-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold">Shared Prompt Library</h2>
            <Tabs defaultValue={sortBy} onValueChange={(value) => handleSortChange(value as "likes_count" | "created_at")}>
              <TabsList>
                <TabsTrigger value="likes_count">Most Popular</TabsTrigger>
                <TabsTrigger value="created_at">Recently Added</TabsTrigger>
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
          />
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Discover;
