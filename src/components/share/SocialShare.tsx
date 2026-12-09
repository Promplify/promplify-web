import { Button } from "@/components/ui/button";
import { trackPromptShared, trackShareLinkCopied } from "@/lib/analytics";
import { Facebook, Linkedin, Share2 } from "lucide-react";
import { toast } from "sonner";

interface SocialShareProps {
  title: string;
  url: string;
  description?: string;
  className?: string;
}

export function SocialShare({ title, url, description = "", className = "" }: SocialShareProps) {
  const encodedUrl = encodeURIComponent(url);

  const shareContent = {
    twitter: {
      text: `Check out this AI prompt template: "${title}"${description ? `\n\n${description}` : ""}`,
    },
    facebook: {
      quote: `Check out this AI prompt template: "${title}"${description ? `\n\n${description}` : ""}`,
    },
    linkedin: {
      title: `${title} - AI Prompt Template`,
      summary: description || "Discover and use high-quality AI prompt templates on Promplify",
    },
  };

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareContent.twitter.text)}&url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodeURIComponent(shareContent.facebook.quote)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodeURIComponent(shareContent.linkedin.title)}&summary=${encodeURIComponent(
      shareContent.linkedin.summary
    )}&source=Promplify`,
  };

  const handleShare = async (platform: "twitter" | "facebook" | "linkedin") => {
    const shareUrl = shareLinks[platform];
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
      const surfaces = {
        twitter: "template_x",
        facebook: "template_facebook",
        linkedin: "template_linkedin",
      } as const;
      trackPromptShared(surfaces[platform]);
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareText = `${title}\n${description}\n\nCheck out this AI prompt template on Promplify:\n${url}`;
      await navigator.clipboard.writeText(shareText);
      trackPromptShared("template_copy_link");
      trackShareLinkCopied("template_copy_link");
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-zinc-500 mr-1">Share:</span>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 rounded-md border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950"
        onClick={() => handleShare("twitter")}
        aria-label="Share on X"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M16.99 0h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817L3.736 19.5H.426l7.73-8.835L0 0h6.826l4.713 6.231L16.99 0Zm-1.161 17.52h1.833L5.83 1.876H3.863L15.829 17.52Z" />
        </svg>
        <span className="sr-only">Share on X</span>
      </Button>

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 rounded-md border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950"
        onClick={() => handleShare("facebook")}
        aria-label="Share on Facebook"
      >
        <Facebook className="h-3.5 w-3.5" />
        <span className="sr-only">Share on Facebook</span>
      </Button>

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 rounded-md border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950"
        onClick={() => handleShare("linkedin")}
        aria-label="Share on LinkedIn"
      >
        <Linkedin className="h-3.5 w-3.5" />
        <span className="sr-only">Share on LinkedIn</span>
      </Button>

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 rounded-md border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950"
        onClick={handleCopyLink}
        aria-label="Copy link"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span className="sr-only">Copy link</span>
      </Button>
    </div>
  );
}
