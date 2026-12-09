import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AI_PLATFORMS, type AiPlatformId } from "@/lib/aiPlatforms";
import { Bot, Copy, ExternalLink, History, PanelRight, Save, Share2, Trash2 } from "lucide-react";
import { SiClaude, SiGooglegemini, SiPerplexity } from "react-icons/si";

const renderAiPlatformIcon = (platformId: AiPlatformId) => {
  switch (platformId) {
    case "chatgpt":
      return <Bot aria-hidden="true" className="h-4 w-4" />;
    case "claude":
      return <SiClaude aria-hidden="true" className="h-4 w-4" />;
    case "gemini":
      return <SiGooglegemini aria-hidden="true" className="h-4 w-4" />;
    case "perplexity":
      return <SiPerplexity aria-hidden="true" className="h-4 w-4" />;
  }
};

interface PromptEditorToolbarProps {
  version: string;
  tokenCount: number;
  systemTokens: number;
  userTokens: number;
  isSavedPrompt: boolean;
  isDirty: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isSharing: boolean;
  isSharingToDiscover: boolean;
  isInspectorOpen: boolean;
  detectedVariablesCount: number;
  onOpenVersionHistory: () => void;
  onOpenInAI: (platformId: AiPlatformId) => void;
  onCopyContent: () => void;
  onShare: () => void;
  onShareToDiscover: () => void;
  onToggleInspector: () => void;
  onOpenMobileInspector: () => void;
  onRequestDelete: () => void;
  onSave: () => void;
}

export function PromptEditorToolbar({
  version,
  tokenCount,
  systemTokens,
  userTokens,
  isSavedPrompt,
  isDirty,
  isSaving,
  isDeleting,
  isSharing,
  isSharingToDiscover,
  isInspectorOpen,
  detectedVariablesCount,
  onOpenVersionHistory,
  onOpenInAI,
  onCopyContent,
  onShare,
  onShareToDiscover,
  onToggleInspector,
  onOpenMobileInspector,
  onRequestDelete,
  onSave,
}: PromptEditorToolbarProps) {
  return (
    <div className="flex-none z-10 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-5 sm:px-7 lg:px-8 min-h-12 py-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenVersionHistory}
          disabled={!isSavedPrompt}
          title={isSavedPrompt ? "View version history" : "Save prompt to track versions"}
          className="inline-flex items-center gap-1 rounded-md bg-[#F5F3FF] border border-[#DDD6FE] px-2 py-0.5 text-xs font-mono font-medium text-[#4C1D95] transition-colors hover:bg-[#EDE9FE] disabled:opacity-75 disabled:cursor-default cursor-pointer"
        >
          <span>v{version || "1.0.0"}</span>
          {isSavedPrompt && <History className="h-3 w-3 opacity-75" />}
        </button>

        <span className="hidden sm:inline-flex items-center text-xs font-mono text-zinc-500" title={`System: ${systemTokens || 0} + User: ${userTokens || 0}`}>
          {tokenCount || 0} tokens
        </span>

        {isDirty && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Unsaved
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 shadow-none">
              <span>Try in AI</span>
              <ExternalLink className="w-3 h-3 ml-1.5 text-zinc-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white border-zinc-200">
            {AI_PLATFORMS.map((platform) => (
              <DropdownMenuItem key={platform.id} onClick={() => onOpenInAI(platform.id)} className="gap-2 cursor-pointer">
                {renderAiPlatformIcon(platform.id)}
                {platform.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="sm"
          onClick={onCopyContent}
          className="h-8 px-2.5 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 shadow-none"
        >
          <Copy size={13} className="sm:mr-1.5 text-zinc-500" />
          <span className="hidden sm:inline">Copy</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={!isSavedPrompt || isSharing || isSharingToDiscover}
              className="h-8 px-2.5 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 shadow-none"
            >
              <Share2 size={13} className="sm:mr-1.5 text-zinc-500" />
              <span className="hidden sm:inline">{isSharing || isSharingToDiscover ? "Sharing..." : "Share"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-white border-zinc-200">
            <DropdownMenuItem onClick={onShare} disabled={!isSavedPrompt || isSharing} className="gap-2 cursor-pointer">
              <Share2 size={14} />
              Create Share Link
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onShareToDiscover} disabled={!isSavedPrompt || isSharingToDiscover} className="gap-2 cursor-pointer">
              <ExternalLink size={14} />
              Share to Discover
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Desktop Inspector Toggle (xl+) */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleInspector}
          className={`hidden xl:inline-flex h-8 w-8 p-0 text-xs shadow-none ${
            isInspectorOpen ? "bg-zinc-100 text-zinc-950" : "text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100"
          }`}
          aria-label={isInspectorOpen ? "Hide inspector panel" : "Show inspector panel"}
          title={isInspectorOpen ? "Hide inspector" : "Show inspector"}
        >
          <PanelRight size={15} />
        </Button>

        {/* Compact Inspector Drawer Trigger (<xl) */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenMobileInspector}
          className="xl:hidden h-8 px-2.5 text-xs border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 shadow-none"
          aria-label="Open inspector panel"
        >
          <PanelRight size={13} className="sm:mr-1.5 text-zinc-500" />
          <span className="hidden sm:inline">Inspector</span>
          {detectedVariablesCount > 0 && <span className="ml-1 rounded bg-[#F5F3FF] px-1 text-[10px] font-mono text-[#4C1D95]">{detectedVariablesCount}</span>}
        </Button>

        {isSavedPrompt && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRequestDelete}
            disabled={isDeleting}
            className="h-8 w-8 p-0 text-xs text-zinc-400 hover:text-red-600 hover:bg-red-50"
            aria-label="Delete prompt"
            title="Delete prompt"
          >
            <Trash2 size={14} />
          </Button>
        )}

        <Button
          size="sm"
          onClick={onSave}
          disabled={isSaving}
          className="h-8 px-3.5 text-xs font-medium bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none"
        >
          <Save size={13} className="mr-1.5" />
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
