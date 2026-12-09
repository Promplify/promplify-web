import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DiscoverProfile, DiscoverPrompt } from "@/types/discover";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DiscoverCard } from "./DiscoverCard";

interface DiscoverGridProps {
  prompts: DiscoverPrompt[];
  isLoading: boolean;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  authorsById?: Record<string, DiscoverProfile>;
}

export function DiscoverGrid({ prompts, isLoading, currentPage, totalItems, itemsPerPage, onPageChange, authorsById }: DiscoverGridProps) {
  const navigate = useNavigate();
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const renderPagination = () => {
    const pages = [];
    const maxButtons = window.innerWidth < 640 ? 3 : 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxButtons - 1);

    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={currentPage === i ? "default" : "outline"}
          className={`h-9 w-9 ${currentPage === i ? "bg-[#2C106A] hover:bg-[#1E0B4B] text-white" : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"}`}
          onClick={() => onPageChange(i)}
        >
          {i}
        </Button>
      );
    }

    return (
      <div className="flex items-center justify-center space-x-1.5 sm:space-x-2 mt-8">
        <Button
          variant="outline"
          className="h-9 px-3 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only">Previous</span>
        </Button>

        {startPage > 1 && (
          <>
            <Button variant="outline" className="h-9 w-9 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50" onClick={() => onPageChange(1)}>
              1
            </Button>
            {startPage > 2 && <span className="mx-1 text-zinc-400">...</span>}
          </>
        )}

        {pages}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="mx-1 text-zinc-400">...</span>}
            <Button variant="outline" className="h-9 w-9 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50" onClick={() => onPageChange(totalPages)}>
              {totalPages}
            </Button>
          </>
        )}

        <Button
          variant="outline"
          className="h-9 px-3 border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
          <span className="sr-only">Next</span>
        </Button>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div key="discover-grid-loading" id="all-prompts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 min-h-[620px]">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="bg-white rounded-xl border border-zinc-200 p-5 flex flex-col min-h-[296px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="h-5 w-2/3 mb-2" />
            <Skeleton className="h-3.5 w-full mb-3" />
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFB] p-3 mb-4 flex-1 space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-4/6" />
            </div>
            <div className="mt-auto pt-3 border-t border-zinc-100 flex justify-between items-center">
              <Skeleton className="h-5 w-16 rounded-md" />
              <Skeleton className="h-7 w-14 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (prompts.length === 0) {
    return (
      <div key="discover-grid-empty" id="all-prompts" className="text-center py-14 px-4 rounded-xl border border-zinc-200 bg-white min-h-[320px]">
        <h3 className="text-base font-semibold text-zinc-950">No prompts found</h3>
        <p className="mt-1 text-sm text-zinc-600">Be the first to share a structured prompt with the community.</p>
        <div className="mt-6">
          <Button onClick={() => navigate("/dashboard")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white">
            Share a Prompt
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div key="discover-grid-loaded" className="min-h-[620px]">
      <div id="all-prompts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {prompts.map((prompt) => (
          <DiscoverCard key={prompt.id} discoverPrompt={prompt} author={authorsById?.[prompt.user_id]} />
        ))}
      </div>

      {totalPages > 1 && renderPagination()}
    </div>
  );
}
