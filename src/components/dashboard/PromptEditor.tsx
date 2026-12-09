import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { composePromptLaunchText, launchPromptInAiPlatform, type AiPlatformId } from "@/lib/aiPlatforms";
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
import { AlertCircle, Braces, RotateCcw, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { PromptEditorDialogs, type PromptVersion } from "./PromptEditorDialogs";
import { PromptEditorToolbar } from "./PromptEditorToolbar";
import { PromptInspector } from "./PromptInspector";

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
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [isMobileInspectorOpen, setIsMobileInspectorOpen] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [showVariablePreview, setShowVariablePreview] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [systemPaneRatio, setSystemPaneRatio] = useState<number>(64);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const editorsContainerRef = useRef<HTMLDivElement | null>(null);

  const handleSplitPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const container = editorsContainerRef.current;
    if (!container) return;

    event.preventDefault();
    setIsDraggingSplit(true);

    const updateRatioFromClientY = (clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.height <= 0) return;
      const rawPercent = ((clientY - rect.top) / rect.height) * 100;
      const clamped = Math.min(80, Math.max(25, Math.round(rawPercent)));
      setSystemPaneRatio(clamped);
    };

    updateRatioFromClientY(event.clientY);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      updateRatioFromClientY(moveEvent.clientY);
    };

    const handlePointerUp = () => {
      setIsDraggingSplit(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }, []);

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
    const combined = composePromptLaunchText(prompt.system_prompt, prompt.user_prompt, variableValues);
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

  const handleOpenInAI = async (platformId: AiPlatformId) => {
    const content = composePromptLaunchText(prompt.system_prompt, prompt.user_prompt, variableValues);
    if (!content.trim()) {
      toast.error("Enter a prompt first");
      return;
    }

    await launchPromptInAiPlatform(platformId, content, (type, message) => {
      if (type === "info") {
        toast.info(message);
      } else {
        toast.error(message);
      }
    });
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

  const handleAddTagByName = async (trimmedTag: string) => {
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
      <div className="flex-1 h-full bg-white flex flex-col">
        <div className="h-12 px-5 lg:px-8 border-b border-zinc-200 flex items-center justify-between">
          <Skeleton className="h-5 w-32 animate-pulse" />
          <Skeleton className="h-7 w-40 animate-pulse" />
        </div>
        <div className="flex-1 px-5 sm:px-7 lg:px-9 py-6 space-y-5">
          <Skeleton className="h-8 w-1/3 animate-pulse" />
          <Skeleton className="h-64 w-full animate-pulse" />
          <Skeleton className="h-40 w-full animate-pulse" />
        </div>
      </div>
    );
  }

  if (!promptId) {
    return (
      <div className="flex flex-1 h-full items-center justify-center bg-white p-6">
        <div className="mx-auto max-w-sm text-center">
          <div className="mx-auto mb-3.5 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F3FF] border border-[#DDD6FE] text-[#4C1D95]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold text-zinc-950">Select or create a prompt</h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">Pick a prompt from the sidebar or click New to start drafting.</p>
        </div>
      </div>
    );
  }

  const isSavedPrompt = Boolean(promptId && promptId !== "new");
  const hasFilledValues = Object.values(variableValues).some((v) => Boolean(v));

  const inspectorNode = (
    <PromptInspector
      promptId={promptId}
      isSavedPrompt={isSavedPrompt}
      prompt={prompt}
      detectedVariables={detectedVariables}
      variableValues={variableValues}
      hasFilledValues={hasFilledValues}
      showVariablePreview={showVariablePreview}
      filledSystemPrompt={filledSystemPrompt}
      filledUserPrompt={filledUserPrompt}
      availableCategories={availableCategories}
      availableTags={availableTags}
      newTag={newTag}
      copiedId={copiedId}
      curlSnippet={curlSnippet}
      onVariableValueChange={(name, value) => setVariableValues((prev) => ({ ...prev, [name]: value }))}
      onClearVariables={() => setVariableValues({})}
      onToggleVariablePreview={() => setShowVariablePreview((prev) => !prev)}
      onCopyFilledPrompt={handleCopyFilledPrompt}
      onOpenInAI={(platformId) => void handleOpenInAI(platformId)}
      onDescriptionChange={(description) => setPrompt((prev) => ({ ...prev, description }))}
      onCategoryChange={(categoryId) => setPrompt((prev) => ({ ...prev, category_id: categoryId }))}
      onNewTagChange={setNewTag}
      onAddTagByName={handleAddTagByName}
      onSelectExistingTag={(tag) => {
        setPrompt((prev) => ({
          ...prev,
          prompt_tags: [...(prev.prompt_tags || []), { tags: tag }],
        }));
        setNewTag("");
        toast.success(`Added tag: ${tag.name}`);
      }}
      onRemoveTag={(tagId) => {
        setPrompt((prev) => ({
          ...prev,
          prompt_tags: prev.prompt_tags?.filter((pt) => pt.tags.id !== tagId),
        }));
      }}
      onOpenVersionHistory={() => {
        if (!isSavedPrompt) return;
        setShowVersionHistory(true);
        void fetchVersionHistory();
      }}
      onCopyText={handleCopyText}
    />
  );

  return (
    <div className="flex-1 min-w-0 h-full bg-white flex flex-col overflow-hidden">
      <PromptEditorToolbar
        version={prompt.version || "1.0.0"}
        tokenCount={prompt.token_count || 0}
        systemTokens={prompt.system_tokens || 0}
        userTokens={prompt.user_tokens || 0}
        isSavedPrompt={isSavedPrompt}
        isDirty={isDirty}
        isSaving={isSaving}
        isDeleting={isDeleting}
        isSharing={isSharing}
        isSharingToDiscover={isSharingToDiscover}
        isInspectorOpen={isInspectorOpen}
        detectedVariablesCount={detectedVariables.length}
        onOpenVersionHistory={() => {
          if (!isSavedPrompt) return;
          setShowVersionHistory(true);
          void fetchVersionHistory();
        }}
        onOpenInAI={(platformId) => void handleOpenInAI(platformId)}
        onCopyContent={handleCopyContent}
        onShare={handleShare}
        onShareToDiscover={handleShareToDiscover}
        onToggleInspector={() => setIsInspectorOpen((prev) => !prev)}
        onOpenMobileInspector={() => setIsMobileInspectorOpen(true)}
        onRequestDelete={() => setShowDeleteDialog(true)}
        onSave={handleSave}
      />

      {/* Main Split: Calm Full-Height Writing Canvas + Right Inspector Rail */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <div className="flex-1 min-w-0 min-h-0 bg-white overflow-y-auto md:overflow-hidden flex flex-col">
          <div className="w-full md:flex-1 md:min-h-0 px-5 sm:px-7 lg:px-8 pt-5 pb-4 flex flex-col gap-4">
            {/* Borderless Document Header */}
            <div className="flex-none pb-3.5 border-b border-zinc-100 space-y-1">
              <Label htmlFor="prompt-title" className="sr-only">
                Prompt Title
              </Label>
              <input
                id="prompt-title"
                type="text"
                className="w-full bg-transparent border-0 p-0 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 placeholder:text-zinc-300 focus:outline-hidden"
                placeholder="Untitled prompt"
                value={prompt.title}
                onChange={(e) => setPrompt({ ...prompt, title: e.target.value })}
              />
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
                <span>{selectedCategoryName}</span>
                {prompt.prompt_tags && prompt.prompt_tags.length > 0 && (
                  <>
                    <span className="text-zinc-300">&middot;</span>
                    <span>{prompt.prompt_tags.map(({ tags }) => tags.name).join(", ")}</span>
                  </>
                )}
                {detectedVariables.length > 0 && (
                  <>
                    <span className="text-zinc-300">&middot;</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.innerWidth < 1280) {
                          setIsMobileInspectorOpen(true);
                        } else {
                          setIsInspectorOpen(true);
                        }
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#4C1D95] hover:underline cursor-pointer"
                    >
                      <Braces className="h-3 w-3" />
                      {detectedVariables.length} {detectedVariables.length === 1 ? "variable" : "variables"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Responsive Full-Height System + User Prompt Split */}
            <div ref={editorsContainerRef} className="md:flex-1 md:min-h-0 flex flex-col gap-4 md:gap-0">
              {/* System Prompt */}
              <section
                style={{ "--pane-grow": systemPaneRatio } as CSSProperties}
                className="flex flex-col md:flex-[var(--pane-grow)_1_0%] md:min-h-[150px] gap-2"
              >
                <div className="flex-none flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="system-prompt" className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500">
                      System Prompt
                    </Label>
                    <span className="font-mono text-[11px] text-zinc-400">{prompt.system_tokens || 0} tokens</span>
                  </div>

                  <div className="flex items-center gap-1.5">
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
                      <Sparkles className={`h-3 w-3 mr-1 ${isOptimizing ? "animate-spin" : ""}`} />
                      {isOptimizing ? "Optimizing..." : "AI Optimize"}
                    </Button>
                  </div>
                </div>

                {optimizeError && (
                  <div
                    role="alert"
                    className="flex-none flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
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
                  className="flex-1 min-h-[220px] md:min-h-0 rounded-lg border-zinc-200 bg-[#FAFAFB]/70 px-4 py-3.5 font-mono text-[13.5px] leading-[1.68] text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-300 focus:bg-white focus:border-zinc-400 resize-y md:resize-none"
                />
              </section>

              {/* Draggable Desktop Split Divider */}
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize system and user prompt editors"
                aria-valuenow={systemPaneRatio}
                aria-valuemin={25}
                aria-valuemax={80}
                tabIndex={0}
                title="Drag to resize · Double-click to reset"
                onPointerDown={handleSplitPointerDown}
                onDoubleClick={() => setSystemPaneRatio(64)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSystemPaneRatio((prev) => Math.max(25, prev - 5));
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSystemPaneRatio((prev) => Math.min(80, prev + 5));
                  }
                }}
                className="hidden md:flex flex-none h-4 items-center justify-center cursor-row-resize group select-none focus:outline-hidden"
              >
                <span
                  className={`h-1 w-10 rounded-full transition-colors ${
                    isDraggingSplit ? "bg-[#2C106A]" : "bg-zinc-200 group-hover:bg-zinc-400 group-focus-visible:bg-[#2C106A]"
                  }`}
                />
              </div>

              {/* User Prompt */}
              <section
                style={{ "--pane-grow": 100 - systemPaneRatio } as CSSProperties}
                className="flex flex-col md:flex-[var(--pane-grow)_1_0%] md:min-h-[120px] gap-2 pb-2 md:pb-0"
              >
                <div className="flex-none flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="user-prompt" className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500">
                      User Prompt
                    </Label>
                    <span className="font-mono text-[11px] text-zinc-400">{prompt.user_tokens || 0} tokens</span>
                  </div>
                  <span className="text-[11px] text-zinc-400 hidden sm:inline">Supports Markdown, XML tags, and {"{{variables}}"}</span>
                </div>
                <Textarea
                  id="user-prompt"
                  value={prompt.user_prompt}
                  onChange={(e) => setPrompt({ ...prompt, user_prompt: e.target.value })}
                  placeholder="Optional user message template, e.g., Review this {{language}} snippet for {{service_name}}..."
                  className="flex-1 min-h-[140px] md:min-h-0 rounded-lg border-zinc-200 bg-[#FAFAFB]/70 px-4 py-3.5 font-mono text-[13.5px] leading-[1.68] text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-300 focus:bg-white focus:border-zinc-400 resize-y md:resize-none"
                />
              </section>
            </div>
          </div>
        </div>

        {/* Desktop Right Inspector Rail */}
        {isInspectorOpen && (
          <aside
            aria-label="Prompt inspector"
            className="hidden xl:flex flex-col w-[320px] 2xl:w-[348px] shrink-0 border-l border-zinc-200 bg-[#FAFAFB] overflow-y-auto"
          >
            {inspectorNode}
          </aside>
        )}
      </div>

      {/* Tablet / Mobile Inspector Slide-Over */}
      <Sheet open={isMobileInspectorOpen} onOpenChange={setIsMobileInspectorOpen}>
        <SheetContent side="right" className="w-[320px] sm:w-[360px] bg-[#FAFAFB] border-zinc-200 p-0 overflow-y-auto">
          <SheetHeader className="px-5 py-3.5 bg-white border-b border-zinc-200 text-left">
            <SheetTitle className="text-sm font-semibold text-zinc-950">Inspector</SheetTitle>
          </SheetHeader>
          {inspectorNode}
        </SheetContent>
      </Sheet>

      <PromptEditorDialogs
        showVersionHistory={showVersionHistory}
        onShowVersionHistoryChange={setShowVersionHistory}
        isLoadingVersions={isLoadingVersions}
        versionHistory={versionHistory}
        onRestoreVersion={restoreVersion}
        showDeleteDialog={showDeleteDialog}
        onShowDeleteDialogChange={setShowDeleteDialog}
        isDeleting={isDeleting}
        onConfirmDelete={handleDelete}
        showShareDialog={showShareDialog}
        onShowShareDialogChange={setShowShareDialog}
        shareUrl={shareUrl}
        onCopyShareLink={handleCopyShareLink}
      />
    </div>
  );
}
