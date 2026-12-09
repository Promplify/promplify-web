import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/lib/supabase";
import { likeDiscoverPrompt, unlikeDiscoverPrompt } from "@/services/plazaService";
import { DiscoverProfile, DiscoverPrompt } from "@/types/discover";
import { ThumbsUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface DiscoverCardProps {
  discoverPrompt: DiscoverPrompt;
  featured?: boolean;
  author?: DiscoverProfile;
}

type DiscoverTagItem = {
  id?: string;
  name?: string;
  tags?: {
    id?: string;
    name?: string;
  };
};

export function DiscoverCard({ discoverPrompt, featured = false, author }: DiscoverCardProps) {
  const [liked, setLiked] = useState(discoverPrompt.user_has_liked || false);
  const [likesCount, setLikesCount] = useState(discoverPrompt.likes_count || 0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      setIsLoggedIn(!!data.session);
    };

    checkSession();
  }, []);

  useEffect(() => {
    setLikesCount(discoverPrompt.likes_count || 0);
  }, [discoverPrompt.likes_count]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.error("Please log in first");
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      if (liked) {
        await unlikeDiscoverPrompt(discoverPrompt.id);
        setLiked(false);
        setLikesCount((prev) => Math.max(0, prev - 1));
        toast.success("Like removed");
      } else {
        await likeDiscoverPrompt(discoverPrompt.id);
        setLiked(true);
        setLikesCount((prev) => prev + 1);
        toast.success("Prompt liked");
      }
    } catch (error) {
      console.error("Like operation failed:", error);
      toast.error("Operation failed, please try again");
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToDetail = () => {
    navigate(`/discover/prompt/${discoverPrompt.id}`);
  };

  const title = discoverPrompt.prompt?.title || "Untitled";
  const description = discoverPrompt.prompt?.description || "";
  const snippetSource =
    discoverPrompt.prompt?.system_prompt ||
    discoverPrompt.prompt?.user_prompt ||
    discoverPrompt.prompt?.content ||
    description ||
    "No prompt preview available.";

  const authorName = author?.full_name || (author?.username ? `@${author.username}` : "Community author");
  const authorInitial = (author?.full_name || author?.username || "C").charAt(0).toUpperCase();

  const promptTags: DiscoverTagItem[] = Array.isArray(discoverPrompt.prompt?.prompt_tags) ? discoverPrompt.prompt.prompt_tags : [];
  const tagsList = promptTags.slice(0, 2).map((tagItem, index) => {
    const tag = tagItem.tags || tagItem;
    return {
      id: tag?.id || `tag-${index}`,
      name: tag?.name || "Tag",
    };
  });

  return (
    <article
      className="group bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 p-5 flex flex-col h-full min-h-[296px] transition-colors cursor-pointer"
      onClick={navigateToDetail}
    >
      {/* Author & Featured / Token Meta */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="h-5 w-5 border border-zinc-200 shrink-0">
            <AvatarImage src={author?.avatar_url || undefined} alt={authorName} className="object-cover" />
            <AvatarFallback className="bg-[#F5F3FF] text-[#4C1D95] text-[10px] font-medium">{authorInitial}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-zinc-600 truncate">{authorName}</span>
        </div>

        {featured ? (
          <Badge
            variant="secondary"
            className="bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-[11px] font-medium px-2 py-0.5 shrink-0 hover:bg-[#F5F3FF]"
          >
            Featured
          </Badge>
        ) : discoverPrompt.prompt?.token_count ? (
          <span className="font-mono text-[11px] text-zinc-500 shrink-0">{discoverPrompt.prompt.token_count} tok</span>
        ) : null}
      </div>

      {/* Title & Description */}
      <h3 className="font-semibold text-zinc-950 text-base leading-snug mb-1.5 line-clamp-1 group-hover:text-[#2C106A] transition-colors">{title}</h3>
      {description ? <p className="text-zinc-600 text-xs leading-relaxed mb-3 line-clamp-2">{description}</p> : <div className="mb-2" />}

      {/* Monospace Prompt Snippet Preview */}
      <div className="font-mono text-xs leading-relaxed text-zinc-700 bg-[#FAFAFB] border border-zinc-200 rounded-lg p-3 mb-4 flex-1 min-h-[104px] overflow-hidden">
        <div className="whitespace-pre-wrap line-clamp-4">{snippetSource}</div>
      </div>

      {/* Bottom Tags & Like Button */}
      <div className="mt-auto pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
          {tagsList.length > 0 ? (
            tagsList.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="px-2 py-0.5 rounded-md text-[11px] font-medium border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] truncate max-w-[110px]"
              >
                {tag.name}
              </Badge>
            ))
          ) : (
            <Badge variant="outline" className="px-2 py-0.5 rounded-md text-[11px] font-normal text-zinc-500 border-zinc-200 bg-[#FAFAFB]">
              Prompt
            </Badge>
          )}
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={`px-2.5 py-1 h-7 min-w-[54px] rounded-md shrink-0 gap-1 ${
                  liked
                    ? "bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] border-[#DDD6FE]"
                    : "bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 border-zinc-200"
                } transition-colors`}
                onClick={handleLike}
                disabled={isLoading}
              >
                <ThumbsUp className={`h-3 w-3 ${liked ? "fill-[#4C1D95] stroke-[#4C1D95]" : "stroke-zinc-500"}`} strokeWidth={2} />
                <span className="font-mono text-xs font-medium">{likesCount}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-zinc-950 text-white py-1 px-2 text-xs rounded">
              <p>{isLoggedIn ? (liked ? "Unlike" : "Like") : "Log in to like"}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </article>
  );
}
