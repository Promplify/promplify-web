import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { trackPromptCopied, trackPromptCreated, trackPromptOptimized, trackPromptShared, trackPromptUpdated, trackShareLinkCopied } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/errors";
import { extractPromptVariables, substitutePromptVariables } from "@/lib/promptVariables";
import { supabase } from "@/lib/supabase";
import { sharePromptToDiscover } from "@/services/plazaService";
import { createPrompt, createTag, deletePrompt, getCategories, getPromptById, getTags, optimizeSystemPrompt, updatePrompt } from "@/services/promptService";
import { createShareLink } from "@/services/shareService";
import { Category, Prompt, Tag } from "@/types/prompt";
import type { Session } from "@supabase/supabase-js";
import { countTokens } from "gpt-tokenizer/model/gpt-4";
import {
  AlertCircle,
  Bot,
  Braces,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  History,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SiClaude } from "react-icons/si";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

type PromptVersion = {
  version: string;
  content: string | null;
  system_prompt: string | null;
  user_prompt: string | null;
  token_count: number | null;
  created_at: string;
};

interface EditorSnapshot {
  title: string;
  description: string;
  system_prompt: string;
  user_prompt: string;
  category_id: string | null;
  tagIds: string;
}

interface PromptEditorProps {
  promptId?: string | null;
  resetKey?: number;
  onSave?: (savedPromptId?: string) => void;
  onDelete?: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
}

const createEmptyPrompt = (): Prompt => ({
  id: "",
  user_id: "",
  title: "",
  description: "",
  content: "",
  version: "1.0.0",
  token_count: 0,
  system_tokens: 0,
  user_tokens: 0,
  performance: 0,
  is_favorite: false,
  model: "gpt-4",
  temperature: 0.7,
  max_tokens: 2000,
  prompt_tags: [],
  category_id: null,
  system_prompt: "",
  user_prompt: "",
});

const buildEditorSnapshot = (p: Partial<Prompt>): EditorSnapshot => ({
  title: p.title || "",
  description: p.description || "",
  system_prompt: p.system_prompt || "",
  user_prompt: p.user_prompt || "",
  category_id: p.category_id || null,
  tagIds: (p.prompt_tags || [])
    .map((pt) => pt.tags?.id)
    .filter((id): id is string => Boolean(id))
    .sort()
    .join(","),
});

export function PromptEditor({ promptId, resetKey = 0, onSave, onDelete, onDirtyChange }: PromptEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  const [newTag, setNewTag] = useState("");
  const [prompt, setPrompt] = useState<Prompt>(createEmptyPrompt);
  const [savedSnapshot, setSavedSnapshot] = useState<EditorSnapshot | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [versionHistory, setVersionHistory] = useState<PromptVersion[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeError, setOptimizeError] = useState<string | null>(null);
  const [previousSystemPrompt, setPreviousSystemPrompt] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [isSharing, setIsSharing] = useState(false);
  const [isSharingToDiscover, setIsSharingToDiscover] = useState(false);
  const [isMetadataOpen, setIsMetadataOpen] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [showVariablePreview, setShowVariablePreview] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const getSession = async () => {
      try {
        const {
          data: { session: currentSession },
          error,
        } = await supabase.auth.getSession();
        if (error) {
          console.error("Error getting session:", error);
          toast.error("Session error, please try logging in again");
          return;
        }
        setSession(currentSession);
      } catch (error) {
        console.error("Error getting session:", error);
        toast.error("Session error, please try logging in again");
      }
    };

    void getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();
        if (!currentSession?.user?.id) return;

        try {
          const categories = await getCategories(currentSession.user.id);
          setAvailableCategories(categories || []);
        } catch (error) {
          console.error("Error fetching categories:", error);
          setAvailableCategories([]);
        }
      } catch (error) {
        console.error("Error in loadCategories:", error);
        toast.error("Failed to load categories");
      }
    };

    void loadCategories();
  }, [session?.user?.id]);

  useEffect(() => {
    let active = true;

    const loadPrompt = async () => {
      setOptimizeError(null);
      setPreviousSystemPrompt(null);
      setVariableValues({});
      setShowVariablePreview(false);

      if (!promptId) {
        const empty = createEmptyPrompt();
        if (active) {
          setIsLoading(false);
          setPrompt(empty);
          setSavedSnapshot(null);
        }
        return;
      }

      if (promptId === "new") {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();
        if (!currentSession?.user?.id) {
          if (active) {
            setIsLoading(false);
          }
          toast.error("Please login first");
          return;
        }

        const blank = createEmptyPrompt();
        if (active) {
          setIsLoading(false);
          setPrompt(blank);
          setSavedSnapshot(buildEditorSnapshot(blank));
        }
        return;
      }

      setIsLoading(true);
      try {
        const data = await getPromptById(promptId);
        if (active) {
          const normalizedData: Prompt = {
            ...data,
            title: data.title ?? "",
            description: data.description ?? "",
            content: data.content ?? "",
            system_prompt: data.system_prompt ?? "",
            user_prompt: data.user_prompt ?? "",
          };
          setPrompt(normalizedData);
          setSavedSnapshot(buildEditorSnapshot(normalizedData));
        }
      } catch (error) {
        console.error("Error loading prompt:", error);
        toast.error("Failed to load prompt");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    const loadTags = async () => {
      try {
        const tags = await getTags();
        if (active) {
          setAvailableTags(tags);
        }
      } catch (error) {
        console.error("Error loading tags:", error);
      }
    };

    void loadPrompt();
    void loadTags();

    return () => {
      active = false;
    };
  }, [promptId, resetKey]);

  const calculateTokens = useCallback(() => {
    const systemTokens = countTokens(prompt.system_prompt || "");
    const userTokens = countTokens(prompt.user_prompt || "");
    const totalTokens = systemTokens + userTokens;

    setPrompt((prev) => {
      if (prev.token_count === totalTokens && prev.system_tokens === systemTokens && prev.user_tokens === userTokens) {
        return prev;
      }
      return {
        ...prev,
        token_count: totalTokens,
        system_tokens: systemTokens,
        user_tokens: userTokens,
      };
    });
  }, [prompt.system_prompt, prompt.user_prompt]);

  useEffect(() => {
    calculateTokens();
  }, [calculateTokens]);

  const isDirty = useMemo(() => {
    if (!promptId || isLoading || !savedSnapshot) return false;
    const current = buildEditorSnapshot(prompt);
    return (
      current.title !== savedSnapshot.title ||
      current.description !== savedSnapshot.description ||
      current.system_prompt !== savedSnapshot.system_prompt ||
      current.user_prompt !== savedSnapshot.user_prompt ||
      current.category_id !== savedSnapshot.category_id ||
      current.tagIds !== savedSnapshot.tagIds
    );
  }, [promptId, isLoading, savedSnapshot, prompt]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const detectedVariables = useMemo(
    () => extractPromptVariables(prompt.system_prompt || "", prompt.user_prompt || ""),
    [prompt.system_prompt, prompt.user_prompt]
  );

  const filledSystemPrompt = useMemo(() => substitutePromptVariables(prompt.system_prompt || "", variableValues), [prompt.system_prompt, variableValues]);

  const filledUserPrompt = useMemo(() => substitutePromptVariables(prompt.user_prompt || "", variableValues), [prompt.user_prompt, variableValues]);

  const buildCombinedPrompt = useCallback((systemText: string, userText: string) => {
    if (systemText && userText) {
      return `${systemText}\n\n${userText}`;
    }
    return systemText || userText || "";
  }, []);

  const handleCopyText = async (id: string, text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
      toast.success(successMessage);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleCopyContent = () => {
    const combinedPrompt = `System: ${filledSystemPrompt}\n\nUser: ${filledUserPrompt}`;
    void navigator.clipboard.writeText(combinedPrompt);
    trackPromptCopied("dashboard");
    toast.success("Content copied to clipboard");
  };

  const handleCopyFilledPrompt = () => {
    const combined = buildCombinedPrompt(filledSystemPrompt, filledUserPrompt);
    void navigator.clipboard.writeText(combined);
    trackPromptCopied("dashboard");
    toast.success("Filled prompt copied to clipboard");
  };

  const handleSave = async () => {
    const safeTitle = prompt.title ?? "";
    const safeDescription = prompt.description ?? "";
    const safeContent = prompt.content ?? "";
    const safeSystemPrompt = prompt.system_prompt ?? "";
    const safeUserPrompt = prompt.user_prompt ?? "";

    if (!safeTitle.trim() || !safeSystemPrompt.trim()) {
      toast.error("Title and system prompt are required");
      return;
    }

    const {
      data: { session: currentSession },
    } = await supabase.auth.getSession();
    if (!currentSession?.user?.id) {
      toast.error("Please login to save prompt");
      return;
    }

    try {
      setIsSaving(true);
      const systemTokens = countTokens(safeSystemPrompt);
      const userTokens = countTokens(safeUserPrompt);
      const totalTokens = systemTokens + userTokens;
      let nextVersion = prompt.version || "1.0.0";

      if (promptId && promptId !== "new") {
        const { data: currentPrompt } = await supabase.from("prompts").select("system_prompt, user_prompt, version").eq("id", promptId).single();

        const contentChanged =
          currentPrompt && ((currentPrompt.system_prompt ?? "") !== safeSystemPrompt || (currentPrompt.user_prompt ?? "") !== safeUserPrompt);

        if (contentChanged && currentPrompt?.version === nextVersion) {
          const [major = 1, minor = 0, patch = 0] = nextVersion.split(".").map((part) => Number.parseInt(part, 10) || 0);
          nextVersion = `${major}.${minor}.${patch + 1}`;
          toast.info(`Content changed, version automatically incremented to v${nextVersion}`);
        }

        if (currentPrompt?.version !== nextVersion) {
          const { data: existingVersions } = await supabase.from("prompt_versions").select("version").eq("prompt_id", promptId);

          const versions = existingVersions?.map((v) => v.version) || [];
          if (versions.includes(nextVersion)) {
            const requestedVersion = nextVersion;
            const [major = 1, minor = 0, patch = 0] = nextVersion.split(".").map((part) => Number.parseInt(part, 10) || 0);
            let newPatch = patch;
            do {
              newPatch++;
              nextVersion = `${major}.${minor}.${newPatch}`;
            } while (versions.includes(nextVersion));

            toast.info(`Version ${requestedVersion} already exists, automatically incremented to v${nextVersion}`);
          }

          const { error: versionError } = await supabase.from("prompt_versions").insert({
            prompt_id: promptId,
            version: currentPrompt?.version,
            content: safeContent,
            system_prompt: currentPrompt?.system_prompt ?? "",
            user_prompt: currentPrompt?.user_prompt ?? "",
            token_count: totalTokens,
            created_by: currentSession.user.id,
          });

          if (versionError) throw versionError;
        }
      }

      const nextPromptState: Prompt = {
        ...prompt,
        title: safeTitle,
        description: safeDescription,
        content: safeContent,
        system_prompt: safeSystemPrompt,
        user_prompt: safeUserPrompt,
        version: nextVersion,
        token_count: totalTokens,
        system_tokens: systemTokens,
        user_tokens: userTokens,
        category_id: prompt.category_id || null,
        performance: prompt.performance || 0,
      };

      const promptData = {
        ...nextPromptState,
        id: promptId === "new" ? uuidv4() : (promptId as string),
        user_id: currentSession.user.id,
      };

      if (promptId === "new") {
        const newPrompt = await createPrompt(promptData);
        setPrompt({ ...nextPromptState, id: newPrompt.id, user_id: currentSession.user.id });
        setSavedSnapshot(buildEditorSnapshot(nextPromptState));
        trackPromptCreated("dashboard");
        toast.success("Prompt created successfully");
        onSave?.(newPrompt.id);
      } else if (promptId) {
        const { id: _id, created_at: _createdAt, updated_at: _updatedAt, ...updateData } = promptData;
        await updatePrompt(promptId, updateData);
        setPrompt(nextPromptState);
        setSavedSnapshot(buildEditorSnapshot(nextPromptState));
        trackPromptUpdated("dashboard");
        toast.success("Prompt updated successfully");
        onSave?.(promptId);
      }
    } catch (error) {
      console.error("Error saving prompt:", error);
      toast.error("Failed to save prompt");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!promptId || promptId === "new") return;

    try {
      setIsDeleting(true);
      await deletePrompt(promptId);
      setSavedSnapshot(null);
      toast.success("Prompt deleted successfully");
      onDelete?.();
    } catch (error) {
      console.error("Error deleting prompt:", error);
      toast.error("Failed to delete prompt");
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const fetchVersionHistory = async () => {
    if (!promptId || promptId === "new") return;

    setIsLoadingVersions(true);
    try {
      const { data, error } = await supabase.rpc("get_prompt_versions", { p_prompt_id: promptId });
      if (error) throw error;
      setVersionHistory(data || []);
    } catch (error) {
      console.error("Error fetching version history:", error);
      toast.error("Failed to load version history");
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const restoreVersion = (version: PromptVersion) => {
    setPrompt((prev) => ({
      ...prev,
      title: prev.title ?? "",
      description: prev.description ?? "",
      content: version.content ?? "",
      system_prompt: version.system_prompt ?? "",
      user_prompt: version.user_prompt ?? "",
    }));
    setShowVersionHistory(false);
    toast.success(`Restored content from v${version.version}. Click Save to persist.`);
  };

  const handleOpenInAI = async (platform: "chatgpt" | "claude") => {
    const content = buildCombinedPrompt(filledSystemPrompt, filledUserPrompt);
    if (!content.trim()) {
      toast.error("Enter a prompt first");
      return;
    }

    const targetUrl =
      platform === "chatgpt" ? `https://chatgpt.com/?q=${encodeURIComponent(content)}` : `https://claude.ai/new?q=${encodeURIComponent(content)}`;

    const fallbackUrl = platform === "chatgpt" ? "https://chatgpt.com/" : "https://claude.ai/new";
    const label = platform === "chatgpt" ? "ChatGPT" : "Claude";

    if (targetUrl.length <= 2000) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      toast.info(`Prompt copied to clipboard — press Cmd/Ctrl+V in ${label} to paste.`);
    } catch {
      toast.error("Prompt is too long for URL launch. Copy it manually before pasting.");
    }
    window.open(fallbackUrl, "_blank", "noopener,noreferrer");
  };

  const handleOptimizeSystemPrompt = async () => {
    if (!prompt.system_prompt) {
      toast.error("System prompt is empty");
      return;
    }

    setOptimizeError(null);
    const snapshotBeforeOptimize = prompt.system_prompt;

    try {
      setIsOptimizing(true);
      const optimizedPrompt = await optimizeSystemPrompt(prompt.system_prompt);

      setPreviousSystemPrompt(snapshotBeforeOptimize);
      setPrompt((prev) => ({
        ...prev,
        system_prompt: optimizedPrompt,
      }));

      trackPromptOptimized("dashboard");
      toast.success("System prompt optimized successfully");
    } catch (error) {
      console.error("Error optimizing system prompt:", error);
      const message = getErrorMessage(error, "Failed to optimize system prompt");
      setOptimizeError(message);
      toast.error(message);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleUndoOptimization = () => {
    if (previousSystemPrompt !== null) {
      setPrompt((prev) => ({
        ...prev,
        system_prompt: previousSystemPrompt,
      }));
      setPreviousSystemPrompt(null);
      setOptimizeError(null);
      toast.success("Optimization undone");
    }
  };

  const handleShare = async () => {
    if (!promptId || promptId === "new" || !session?.user?.id) return;

    try {
      setIsSharing(true);
      const { shareUrl: url } = await createShareLink(promptId, session.user.id);
      setShareUrl(url);
      setShowShareDialog(true);
      trackPromptShared("private_link");
    } catch (error) {
      console.error("Error sharing prompt:", error);
      toast.error("Failed to create share link");
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyShareLink = () => {
    void navigator.clipboard.writeText(shareUrl);
    trackShareLinkCopied("private_link");
    toast.success("Share link copied to clipboard");
  };

  const handleShareToDiscover = async () => {
    if (!promptId || promptId === "new") return;

    try {
      setIsSharingToDiscover(true);
      await sharePromptToDiscover(promptId);
      trackPromptShared("discover");
      toast.success("Successfully shared to Discover!");
    } catch (error: unknown) {
      console.error("Error sharing to discover:", error);
      if (getErrorMessage(error, "") === "Prompt already shared to discover") {
        toast.error("This prompt is already shared to Discover");
      } else {
        toast.error("Sharing failed, please try again");
      }
    } finally {
      setIsSharingToDiscover(false);
    }
  };

  const selectedCategoryName = useMemo(() => {
    if (!prompt.category_id) return "Uncategorized";
    return availableCategories.find((c) => c.id === prompt.category_id)?.name || "Uncategorized";
  }, [availableCategories, prompt.category_id]);

  const curlSnippet =
    promptId && promptId !== "new"
      ? `curl --location 'https://api.promplify.com/prompts/${promptId}' \\\n  --header 'Authorization: Bearer $PROMPLIFY_API_TOKEN'`
      : "";

  if (isLoading) {
    return (
      <div className="flex-1 h-full bg-[#FAFAFB] p-4 sm:p-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="bg-white border border-zinc-200 p-5 rounded-xl space-y-4">
            <Skeleton className="h-9 w-1/2 animate-pulse" />
            <Skeleton className="h-48 w-full animate-pulse" />
            <Skeleton className="h-36 w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!promptId) {
    return (
      <div className="flex flex-1 h-full items-center justify-center bg-[#FAFAFB] p-6">
        <div className="mx-auto max-w-md rounded-xl border border-dashed border-zinc-200 bg-white p-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#4C1D95]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-semibold text-zinc-950">Choose a prompt</h2>
          <p className="mt-1 text-sm text-zinc-500">Select a prompt from the sidebar or create a new one to start editing.</p>
        </div>
      </div>
    );
  }

  const isSavedPrompt = Boolean(promptId && promptId !== "new");
  const hasFilledValues = Object.values(variableValues).some((v) => Boolean(v));

  return (
    <div className="flex-1 h-full bg-[#FAFAFB] flex flex-col overflow-hidden">
      {/* Compact Workbench Action Bar */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-4 sm:px-6 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (!isSavedPrompt) return;
              setShowVersionHistory(true);
              void fetchVersionHistory();
            }}
            disabled={!isSavedPrompt}
            title={isSavedPrompt ? "View version history" : "Save prompt to track versions"}
            className="inline-flex items-center gap-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] px-2.5 py-0.5 text-xs font-mono font-medium text-[#4C1D95] transition-colors hover:bg-[#EDE9FE] disabled:opacity-75 disabled:cursor-default cursor-pointer"
          >
            <span>v{prompt.version || "1.0.0"}</span>
            {isSavedPrompt && <History className="h-3 w-3 opacity-75" />}
          </button>

          <span
            className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 bg-[#FAFAFB] px-2.5 py-0.5 text-xs font-mono text-zinc-600"
            title={`System: ${prompt.system_tokens || 0} + User: ${prompt.user_tokens || 0}`}
          >
            {prompt.token_count || 0} tokens
          </span>

          {isDirty && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 shadow-none">
                <span>Try in AI</span>
                <ExternalLink className="w-3 h-3 ml-1.5 text-zinc-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white border-zinc-200">
              <DropdownMenuItem onClick={() => void handleOpenInAI("chatgpt")} className="gap-2 cursor-pointer">
                <Bot aria-hidden="true" className="h-4 w-4" />
                ChatGPT
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void handleOpenInAI("claude")} className="gap-2 cursor-pointer">
                <SiClaude aria-hidden="true" className="h-4 w-4" />
                Claude
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyContent}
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
              <DropdownMenuItem onClick={handleShare} disabled={!isSavedPrompt || isSharing} className="gap-2 cursor-pointer">
                <Share2 size={14} />
                Create Share Link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleShareToDiscover} disabled={!isSavedPrompt || isSharingToDiscover} className="gap-2 cursor-pointer">
                <ExternalLink size={14} />
                Share to Discover
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {isSavedPrompt && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              disabled={isDeleting}
              className="h-8 px-2 text-xs text-zinc-500 hover:text-red-600 hover:bg-red-50"
              aria-label="Delete prompt"
              title="Delete prompt"
            >
              <Trash2 size={14} />
            </Button>
          )}

          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="h-8 px-3.5 text-xs font-medium bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none"
          >
            <Save size={13} className="mr-1.5" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Scrollable Editor Surface (~75% First-Screen Focus on Title + Prompts) */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          {/* Primary Prompt Surface */}
          <section className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="prompt-title" className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Prompt Title
                </Label>
                <span className="text-[11px] text-zinc-400">Required</span>
              </div>
              <Input
                id="prompt-title"
                type="text"
                className="h-10 text-base font-semibold text-zinc-950 bg-white border-zinc-200 focus-visible:ring-[#2C106A]"
                placeholder="e.g., PR Architecture Reviewer"
                value={prompt.title}
                onChange={(e) => setPrompt({ ...prompt, title: e.target.value })}
              />
            </div>

            {/* System Prompt */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="system-prompt" className="text-sm font-medium text-zinc-900">
                    System Prompt
                  </Label>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-mono text-zinc-600">{prompt.system_tokens || 0} tokens</span>
                </div>

                <div className="flex items-center gap-2">
                  {previousSystemPrompt !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleUndoOptimization}
                      className="h-7 px-2.5 text-xs border-zinc-200 text-zinc-700 hover:bg-zinc-50 shadow-none"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Undo
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleOptimizeSystemPrompt}
                    disabled={isOptimizing || !prompt.system_prompt}
                    className="h-7 px-2.5 text-xs border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] shadow-none"
                  >
                    <Sparkles className={`h-3.5 w-3.5 mr-1 ${isOptimizing ? "animate-spin" : ""}`} />
                    {isOptimizing ? "Optimizing..." : "AI Optimize"}
                  </Button>
                </div>
              </div>

              {optimizeError && (
                <div role="alert" className="flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                    <span>{optimizeError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOptimizeError(null)}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                    aria-label="Dismiss optimization error"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <Textarea
                id="system-prompt"
                value={prompt.system_prompt}
                onChange={(e) => {
                  if (optimizeError) setOptimizeError(null);
                  setPrompt({ ...prompt, system_prompt: e.target.value });
                }}
                placeholder="Define the model role, constraints, and output format. Use {{variable_name}} for reusable placeholders..."
                className="min-h-[220px] font-mono text-sm leading-relaxed border-zinc-200 bg-white text-zinc-950 focus-visible:ring-[#2C106A] resize-y"
              />
            </div>

            {/* User Prompt */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="user-prompt" className="text-sm font-medium text-zinc-900">
                    User Prompt
                  </Label>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] font-mono text-zinc-600">{prompt.user_tokens || 0} tokens</span>
                </div>
                <span className="text-[11px] text-zinc-400 hidden sm:inline">Supports Markdown, XML tags, and {"{{variables}}"}</span>
              </div>
              <Textarea
                id="user-prompt"
                value={prompt.user_prompt}
                onChange={(e) => setPrompt({ ...prompt, user_prompt: e.target.value })}
                placeholder="Optional user message template, e.g., Review this {{language}} snippet for {{service_name}}..."
                className="min-h-[140px] font-mono text-sm leading-relaxed border-zinc-200 bg-white text-zinc-950 focus-visible:ring-[#2C106A] resize-y"
              />
            </div>
          </section>

          {/* Auto-Detected {{variables}} Interactive Bar */}
          {detectedVariables.length > 0 && (
            <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3" aria-label="Template variables">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Braces className="h-4 w-4 text-[#4C1D95]" />
                  <h3 className="text-sm font-semibold text-zinc-950">Variables ({detectedVariables.length})</h3>
                  <span className="text-xs text-zinc-500 hidden sm:inline">Fill values to preview or copy without modifying the saved template.</span>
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
                    onClick={() => setShowVariablePreview((prev) => !prev)}
                    className="h-7 px-2.5 text-xs border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 shadow-none"
                  >
                    {showVariablePreview ? <EyeOff className="h-3.5 w-3.5 mr-1" /> : <Eye className="h-3.5 w-3.5 mr-1" />}
                    {showVariablePreview ? "Hide Preview" : "Preview"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyFilledPrompt}
                    className="h-7 px-2.5 text-xs border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] shadow-none"
                  >
                    <Copy className="h-3.5 w-3.5 mr-1" />
                    Copy Filled
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {detectedVariables.map((varName) => (
                  <div key={varName} className="space-y-1">
                    <Label htmlFor={`var-${varName}`} className="text-xs font-mono text-[#4C1D95]">
                      {`{{${varName}}}`}
                    </Label>
                    <Input
                      id={`var-${varName}`}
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

              {showVariablePreview && (
                <div className="mt-2 space-y-2.5 rounded-lg border border-zinc-200 bg-[#FAFAFB] p-3">
                  {filledSystemPrompt && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">System Preview</div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs text-zinc-800 bg-white border border-zinc-200 rounded-md p-2.5">
                        {filledSystemPrompt}
                      </pre>
                    </div>
                  )}
                  {filledUserPrompt && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">User Preview</div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs text-zinc-800 bg-white border border-zinc-200 rounded-md p-2.5">
                        {filledUserPrompt}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Collapsible Metadata & API Drawer */}
          <Collapsible open={isMetadataOpen} onOpenChange={setIsMetadataOpen} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="w-full px-4 sm:px-5 py-3 flex items-center justify-between text-left hover:bg-[#FAFAFB] transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <span className="text-sm font-semibold text-zinc-950">Metadata &amp; API</span>
                  <span className="text-xs text-zinc-500 truncate">
                    {selectedCategoryName} &middot; {prompt.prompt_tags?.length || 0} {prompt.prompt_tags?.length === 1 ? "tag" : "tags"} &middot; v
                    {prompt.version || "1.0.0"}
                  </span>
                </div>
                <ChevronDown className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ${isMetadataOpen ? "rotate-180" : ""}`} />
              </button>
            </CollapsibleTrigger>

            <CollapsibleContent className="border-t border-zinc-200 p-4 sm:p-5 space-y-5">
              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="prompt-description" className="text-sm font-medium text-zinc-800">
                  Description
                </Label>
                <Input
                  id="prompt-description"
                  type="text"
                  className="border-zinc-200 bg-white focus-visible:ring-[#2C106A]"
                  placeholder="Briefly describe the purpose of this prompt"
                  value={prompt.description || ""}
                  onChange={(e) => setPrompt({ ...prompt, description: e.target.value })}
                />
              </div>

              {/* Category & Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-zinc-800">Category</Label>
                  <Select
                    value={prompt.category_id || "none"}
                    onValueChange={(value) => {
                      const newCategoryId = value === "none" ? null : value;
                      setPrompt((prev) => ({ ...prev, category_id: newCategoryId }));
                    }}
                  >
                    <SelectTrigger className="w-full border-zinc-200 bg-white">
                      <SelectValue placeholder="Uncategorized" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-zinc-200">
                      <SelectItem value="none">Uncategorized</SelectItem>
                      {availableCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prompt-tag-input" className="text-sm font-medium text-zinc-800">
                    Tags
                  </Label>
                  <div className="relative">
                    <Input
                      id="prompt-tag-input"
                      type="text"
                      placeholder="Type to search or create tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={async (e) => {
                        if (e.key === "Enter" && newTag.trim()) {
                          e.preventDefault();
                          const trimmedTag = newTag.trim();
                          const existingTag = availableTags.find((tag) => tag.name.toLowerCase() === trimmedTag.toLowerCase());

                          try {
                            if (existingTag) {
                              if (!prompt.prompt_tags?.some((pt) => pt.tags.id === existingTag.id)) {
                                setPrompt((prev) => ({
                                  ...prev,
                                  prompt_tags: [...(prev.prompt_tags || []), { tags: existingTag }],
                                }));
                                toast.success(`Added tag: ${existingTag.name}`);
                              } else {
                                toast.error("Tag already added");
                              }
                            } else {
                              const newTagObj = await createTag(trimmedTag);
                              setAvailableTags((prev) => [...prev, newTagObj]);
                              setPrompt((prev) => ({
                                ...prev,
                                prompt_tags: [...(prev.prompt_tags || []), { tags: newTagObj }],
                              }));
                              toast.success(`Created and added tag: ${trimmedTag}`);
                            }
                            setNewTag("");
                          } catch (error) {
                            console.error("Error handling tag:", error);
                            toast.error(getErrorMessage(error, "Failed to handle tag"));
                          }
                        }
                      }}
                      className="border-zinc-200 bg-white focus-visible:ring-[#2C106A]"
                    />

                    {newTag && (
                      <div className="absolute z-20 w-full mt-1 bg-white border border-zinc-200 rounded-md shadow-lg max-h-48 overflow-auto">
                        {availableTags
                          .filter((tag) => tag.name.toLowerCase().includes(newTag.toLowerCase()) && !prompt.prompt_tags?.some((pt) => pt.tags.id === tag.id))
                          .map((tag) => (
                            <button
                              key={tag.id}
                              type="button"
                              className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-50 flex items-center justify-between cursor-pointer"
                              onClick={() => {
                                setPrompt((prev) => ({
                                  ...prev,
                                  prompt_tags: [...(prev.prompt_tags || []), { tags: tag }],
                                }));
                                setNewTag("");
                                toast.success(`Added tag: ${tag.name}`);
                              }}
                            >
                              <span>{tag.name}</span>
                              <span className="text-xs text-zinc-400">Add</span>
                            </button>
                          ))}
                        {newTag.trim() && !availableTags.some((tag) => tag.name.toLowerCase() === newTag.trim().toLowerCase()) && (
                          <button
                            type="button"
                            className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-50 flex items-center justify-between text-[#4C1D95] cursor-pointer"
                            onClick={async () => {
                              try {
                                const newTagObj = await createTag(newTag.trim());
                                setAvailableTags((prev) => [...prev, newTagObj]);
                                setPrompt((prev) => ({
                                  ...prev,
                                  prompt_tags: [...(prev.prompt_tags || []), { tags: newTagObj }],
                                }));
                                setNewTag("");
                                toast.success(`Created and added tag: ${newTag.trim()}`);
                              } catch (error) {
                                console.error("Error creating tag:", error);
                                toast.error(getErrorMessage(error, "Failed to create tag"));
                              }
                            }}
                          >
                            <span>Create tag &ldquo;{newTag.trim()}&rdquo;</span>
                            <span className="text-xs">Enter</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {prompt.prompt_tags && prompt.prompt_tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {prompt.prompt_tags.map(({ tags }) => (
                        <span
                          key={tags.id}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE]"
                        >
                          <span>{tags.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPrompt((prev) => ({
                                ...prev,
                                prompt_tags: prev.prompt_tags?.filter((pt) => pt.tags.id !== tags.id),
                              }));
                            }}
                            className="rounded-full p-0.5 hover:bg-[#DDD6FE] transition-colors cursor-pointer"
                            aria-label={`Remove tag ${tags.name}`}
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Prompt UUID & REST API Snippet */}
              <div className="space-y-3 pt-2 border-t border-zinc-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900">REST API Access &amp; Versioning</h4>
                    <p className="text-xs text-zinc-500">SemVer increments automatically on content changes when you save.</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!isSavedPrompt}
                    onClick={() => {
                      setShowVersionHistory(true);
                      void fetchVersionHistory();
                    }}
                    className="h-8 text-xs border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 shadow-none"
                  >
                    <History className="h-3.5 w-3.5 mr-1.5 text-zinc-500" />
                    Version History (v{prompt.version || "1.0.0"})
                  </Button>
                </div>

                {isSavedPrompt ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="prompt-uuid" className="text-xs text-zinc-500 shrink-0">
                        Prompt UUID
                      </Label>
                      <Input id="prompt-uuid" value={promptId} readOnly className="h-8 font-mono text-xs bg-[#FAFAFB] border-zinc-200 text-zinc-800" />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleCopyText("uuid", promptId, "Prompt UUID copied")}
                        className="h-8 px-2.5 text-xs border-zinc-200 bg-white shadow-none shrink-0"
                      >
                        {copiedId === "uuid" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>

                    <div className="rounded-lg bg-[#0F1117] border border-[#27272A] p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-mono text-zinc-400">cURL</span>
                        <button
                          type="button"
                          onClick={() => void handleCopyText("curl", curlSnippet, "cURL snippet copied")}
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-300 hover:text-white cursor-pointer"
                        >
                          {copiedId === "curl" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedId === "curl" ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <pre className="overflow-x-auto font-mono text-xs text-zinc-100 leading-relaxed">{curlSnippet}</pre>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 rounded-lg border border-dashed border-zinc-200 bg-[#FAFAFB] p-3">
                    Save this prompt first to generate its UUID, REST API cURL snippet, and version history.
                  </p>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>

      {/* Version History Modal */}
      <Dialog open={showVersionHistory} onOpenChange={setShowVersionHistory}>
        <DialogContent className="max-w-2xl bg-white border-zinc-200">
          <DialogHeader>
            <DialogTitle className="text-zinc-950">Version History</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto pr-1">
            {isLoadingVersions ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ))}
              </div>
            ) : versionHistory.length === 0 ? (
              <div className="text-center py-8 text-sm text-zinc-500">No previous versions recorded yet.</div>
            ) : (
              <div className="space-y-4">
                {versionHistory.map((version, index) => (
                  <div key={`${version.version}-${index}`} className="border border-zinc-200 rounded-lg p-4 hover:border-zinc-300 transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE]">
                          v{version.version}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono bg-zinc-100 text-zinc-700">
                          {version.token_count} tokens
                        </span>
                        <time className="text-xs text-zinc-500" dateTime={version.created_at}>
                          {new Date(version.created_at).toLocaleString()}
                        </time>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => restoreVersion(version)}
                        className="h-7 px-2.5 text-xs border-zinc-200 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 shadow-none"
                      >
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Restore
                      </Button>
                    </div>
                    <div className="space-y-2.5">
                      {version.system_prompt && (
                        <div className="space-y-1">
                          <Label className="text-xs font-medium text-zinc-700">System Prompt</Label>
                          <div className="bg-[#FAFAFB] p-2.5 rounded-md text-xs font-mono text-zinc-800 border border-zinc-200 whitespace-pre-wrap">
                            {version.system_prompt}
                          </div>
                        </div>
                      )}
                      {version.user_prompt && (
                        <div className="space-y-1">
                          <Label className="text-xs font-medium text-zinc-700">User Prompt</Label>
                          <div className="bg-[#FAFAFB] p-2.5 rounded-md text-xs font-mono text-zinc-800 border border-zinc-200 whitespace-pre-wrap">
                            {version.user_prompt}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Prompt Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-white border-zinc-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-zinc-950">Delete this prompt?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600">
              This action cannot be undone. This will permanently delete the prompt and all its version history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white" disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Share Link Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md bg-white border-zinc-200">
          <DialogHeader>
            <DialogTitle className="text-zinc-950">Share Prompt</DialogTitle>
          </DialogHeader>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="share-link" className="sr-only">
                Share Link
              </Label>
              <Input id="share-link" value={shareUrl} readOnly className="h-9 border-zinc-200 font-mono text-xs" />
            </div>
            <Button size="sm" onClick={handleCopyShareLink} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
              <Copy className="h-4 w-4" />
              <span className="sr-only">Copy share link</span>
            </Button>
          </div>
          <p className="text-xs text-zinc-500 mt-1">Anyone with this link will be able to view and save this prompt.</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
