import { Button } from "@/components/ui/button";
import { DiscoverProfile, DiscoverPrompt } from "@/types/discover";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DiscoverCard } from "./DiscoverCard";

interface DiscoverFeaturedProps {
  featuredPrompts: DiscoverPrompt[];
  authorsById?: Record<string, DiscoverProfile>;
}

function getMediaQueryMatch(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(query).matches;
}

// Custom hook to handle media queries synchronously on initial render to prevent layout shifts
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => getMediaQueryMatch(query));

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

export function DiscoverFeatured({ featuredPrompts, authorsById }: DiscoverFeaturedProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const isXl = useMediaQuery("(min-width: 1280px)");
  const isLg = useMediaQuery("(min-width: 1024px)");
  const isSm = useMediaQuery("(min-width: 640px)");

  const slidesToShow = isXl ? 4 : isLg ? 3 : isSm ? 2 : 1;

  const visiblePrompts = useMemo(() => {
    if (featuredPrompts.length === 0) return [];
    const maxStart = Math.max(0, featuredPrompts.length - slidesToShow);
    const startIndex = Math.min(currentSlide, maxStart);
    const endIndex = Math.min(startIndex + slidesToShow, featuredPrompts.length);
    return featuredPrompts.slice(startIndex, endIndex);
  }, [currentSlide, featuredPrompts, slidesToShow]);

  const nextSlide = () => {
    setCurrentSlide((current) => (current + slidesToShow >= featuredPrompts.length ? 0 : current + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((current) => (current === 0 ? Math.max(0, featuredPrompts.length - slidesToShow) : current - 1));
  };

  if (featuredPrompts.length === 0) return null;

  return (
    <div className="relative">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {visiblePrompts.map((prompt) => (
          <DiscoverCard key={prompt.id} discoverPrompt={prompt} featured author={authorsById?.[prompt.user_id]} />
        ))}
      </div>

      {featuredPrompts.length > slidesToShow && (
        <div className="flex items-center justify-end gap-2 mt-4">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-md bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
            onClick={prevSlide}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-md bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
            onClick={nextSlide}
          >
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next</span>
          </Button>
        </div>
      )}
    </div>
  );
}
