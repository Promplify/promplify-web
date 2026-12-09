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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { createCategory, deleteCategory, getCategories, getPrompts, toggleFavorite } from "@/services/promptService";
import { Category, Prompt } from "@/types/prompt";
import { ArrowDownUp, Heart, LayoutGrid, Plus, Search, Settings, Tag as TagIcon, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

interface PromptListProps {
  categoryId?: string | null;
  onCategorySelect?: (categoryId: string | null) => void;
  onPromptSelect?: (promptId: string) => void;
  onRequestNewPrompt?: () => void;
  selectedPromptId?: string | null;
  onTotalPromptsChange?: (total: number) => void;
  refreshTrigger?: number;
}

const createNewPromptPlaceholder = (userId: string, categoryId?: string | null): Prompt => ({
  id: "new",
  title: "",
  description: "",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  is_favorite: false,
  user_id: userId,
  content: "",
  system_prompt: "",
  user_prompt: "",
  version: "1.0.0",
  token_count: 0,
  system_tokens: 0,
  user_tokens: 0,
  performance: 0,
  category_id: categoryId || null,
  model: "gpt-4",
  temperature: 0.7,
  max_tokens: 2000,
  prompt_tags: [],
});

export function PromptList({
  categoryId,
  onCategorySelect,
  onPromptSelect,
  onRequestNewPrompt,
  selectedPromptId,
  onTotalPromptsChange,
  refreshTrigger,
}: PromptListProps) {
  const [localPrompts, setLocalPrompts] = useState<Prompt[]>([]);
  const [sortByDate, setSortByDate] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>("all");

  // Category management state
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [totalPromptsCount, setTotalPromptsCount] = useState(0);

  const selectedPromptIdRef = useRef(selectedPromptId);
  const onPromptSelectRef = useRef(onPromptSelect);
  const onTotalPromptsChangeRef = useRef(onTotalPromptsChange);

  selectedPromptIdRef.current = selectedPromptId;
  onPromptSelectRef.current = onPromptSelect;
  onTotalPromptsChangeRef.current = onTotalPromptsChange;

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const session = await supabase.auth.getSession();
        if (session.data.session?.user.id) {
          const data = await getCategories(session.data.session.user.id);
          setCategories(data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      }
    };
    void fetchCategories();
  }, [refreshTrigger]);

  // Fetch total prompts count
  useEffect(() => {
    const fetchTotalCount = async () => {
      try {
        const session = await supabase.auth.getSession();
        if (session.data.session?.user.id) {
          const { count } = await supabase.from("prompts").select("*", { count: "exact", head: true }).eq("user_id", session.data.session.user.id);
          setTotalPromptsCount(count || 0);
        } else {
          setTotalPromptsCount(0);
        }
      } catch (error) {
        console.error("Error fetching total prompt count:", error);
        setTotalPromptsCount(0);
      }
    };
    void fetchTotalCount();
  }, [refreshTrigger]);

  const handleCategoryChange = (value: string) => {
    const newCategoryId = value === "all" ? null : value;
    onCategorySelect?.(newCategoryId);
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    try {
      const session = await supabase.auth.getSession();
      if (!session.data.session?.user.id) {
        toast.error("Please login to add categories");
        return;
      }
      const newCategoryData = { name: newCategoryName.trim(), user_id: session.data.session.user.id };
      await createCategory(newCategoryData);
      const data = await getCategories(session.data.session.user.id);
      setCategories(data);
      setNewCategoryName("");
      setIsAddCategoryOpen(false);
      toast.success("Category added successfully");
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category");
    }
  };

  const handleDeleteCategory = (targetCategoryId: string) => {
    setCategoryToDelete(targetCategoryId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    setIsDeleting(true);
    try {
      const session = await supabase.auth.getSession();
      if (!session.data.session?.user.id) throw new Error("User not logged in");
      const userId = session.data.session.user.id;

      const targetCategory = categories.find((c) => c.id !== categoryToDelete);
      const isLastCategory = categories.length === 1;

      if (isLastCategory) {
        const { data: promptsToMove, error: selectError } = await supabase
          .from("prompts")
          .select("id")
          .eq("user_id", userId)
          .eq("category_id", categoryToDelete);

        if (selectError) throw selectError;

        if (promptsToMove && promptsToMove.length > 0) {
          const updates = promptsToMove.map((p) => supabase.from("prompts").update({ category_id: null }).match({ id: p.id }));
          await Promise.all(updates);
        }
      } else if (targetCategory) {
        const { data: promptsToMove, error: selectError } = await supabase
          .from("prompts")
          .select("id")
          .eq("user_id", userId)
          .eq("category_id", categoryToDelete);

        if (selectError) throw selectError;

        if (promptsToMove && promptsToMove.length > 0) {
          const updates = promptsToMove.map((p) => supabase.from("prompts").update({ category_id: targetCategory.id }).match({ id: p.id }));
          await Promise.all(updates);
        }
      } else {
        toast.error("Cannot delete category: no target category available.");
        setIsDeleting(false);
        setShowDeleteDialog(false);
        return;
      }

      await deleteCategory(categoryToDelete);

      const data = await getCategories(userId);
      setCategories(data);

      if (categoryId === categoryToDelete) {
        onCategorySelect?.(null);
      }

      const { count } = await supabase.from("prompts").select("*", { count: "exact", head: true }).eq("user_id", userId);
      setTotalPromptsCount(count || 0);

      const successMessage = isLastCategory ? "Category deleted. Prompts moved to uncategorized." : "Category deleted and prompts moved.";
      toast.success(successMessage);
    } catch (error: unknown) {
      console.error("Error deleting category:", error);
      toast.error(`Failed to delete category: ${getErrorMessage(error, "Unknown error")}`);
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
      setCategoryToDelete(null);
    }
  };

  const fetchPrompts = useCallback(async () => {
    setIsLoading(true);
    try {
      const session = await supabase.auth.getSession();
      if (session.data.session?.user.id) {
        const userId = session.data.session.user.id;

        const { count } = await supabase.from("prompts").select("*", { count: "exact", head: true }).eq("user_id", userId);
        onTotalPromptsChangeRef.current?.(count || 0);

        const data = await getPrompts(userId, categoryId || undefined);
        const currentSelectedId = selectedPromptIdRef.current;

        if (currentSelectedId === "new") {
          setLocalPrompts([createNewPromptPlaceholder(userId, categoryId), ...data]);
        } else {
          setLocalPrompts(data);
        }

        if (!currentSelectedId && data.length > 0) {
          const sortedData = [...data].sort((a, b) => {
            if (a.is_favorite !== b.is_favorite) return a.is_favorite ? -1 : 1;
            return new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime();
          });
          onPromptSelectRef.current?.(sortedData[0].id);
        } else if (currentSelectedId && currentSelectedId !== "new" && data.length > 0 && !data.find((p) => p.id === currentSelectedId)) {
          const sortedData = [...data].sort((a, b) => {
            if (a.is_favorite !== b.is_favorite) return a.is_favorite ? -1 : 1;
            return new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime();
          });
          onPromptSelectRef.current?.(sortedData[0].id);
        }
      } else {
        setLocalPrompts([]);
        onTotalPromptsChangeRef.current?.(0);
      }
    } catch (error) {
      console.error("Error fetching prompts:", error);
      toast.error("Failed to load prompts");
      setLocalPrompts([]);
      onTotalPromptsChangeRef.current?.(0);
    } finally {
      setIsLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    void fetchPrompts();
  }, [fetchPrompts, refreshTrigger]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Keep `"new"` placeholder synchronized strictly with confirmed `selectedPromptId === "new"`
  useEffect(() => {
    if (selectedPromptId === "new") {
      let active = true;
      void supabase.auth.getSession().then(({ data: { session } }) => {
        if (!active || !session?.user?.id) return;
        const userId = session.user.id;
        setLocalPrompts((prev) => {
          if (prev.some((p) => p.id === "new")) return prev;
          return [createNewPromptPlaceholder(userId, categoryId), ...prev];
        });
      });
      return () => {
        active = false;
      };
    }

    setLocalPrompts((prev) => (prev.some((p) => p.id === "new") ? prev.filter((p) => p.id !== "new") : prev));
  }, [selectedPromptId, categoryId]);

  const availableTagOptions = useMemo(() => {
    const tagMap = new Map<string, string>();
    for (const prompt of localPrompts) {
      for (const pt of prompt.prompt_tags || []) {
        if (pt.tags?.id && pt.tags?.name) {
          tagMap.set(pt.tags.id, pt.tags.name);
        }
      }
    }
    return Array.from(tagMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [localPrompts]);

  useEffect(() => {
    if (selectedTagFilter !== "all" && !availableTagOptions.some((tag) => tag.id === selectedTagFilter)) {
      setSelectedTagFilter("all");
    }
  }, [availableTagOptions, selectedTagFilter]);

  const handleToggleFavorite = async (e: React.MouseEvent, id: string, currentFavorite: boolean) => {
    e.stopPropagation();
    try {
      await toggleFavorite(id, !currentFavorite);
      setLocalPrompts((prevPrompts) => prevPrompts.map((p) => (p.id === id ? { ...p, is_favorite: !currentFavorite } : p)));
      toast.success(currentFavorite ? "Removed from favorites" : "Added to favorites");
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite status");
    }
  };

  const normalizedQuery = debouncedSearchTerm.trim().toLowerCase();

  const filteredPrompts = localPrompts.filter((prompt) => {
    if (prompt.id === "new") return true;

    if (showFavoritesOnly && !prompt.is_favorite) {
      return false;
    }

    if (selectedTagFilter !== "all") {
      const hasTag = prompt.prompt_tags?.some((pt) => pt.tags?.id === selectedTagFilter);
      if (!hasTag) return false;
    }

    if (!normalizedQuery) return true;

    const matchesText =
      prompt.title?.toLowerCase().includes(normalizedQuery) ||
      prompt.description?.toLowerCase().includes(normalizedQuery) ||
      prompt.content?.toLowerCase().includes(normalizedQuery) ||
      prompt.system_prompt?.toLowerCase().includes(normalizedQuery) ||
      prompt.user_prompt?.toLowerCase().includes(normalizedQuery);

    const matchesTag = prompt.prompt_tags?.some((pt) => pt.tags?.name?.toLowerCase().includes(normalizedQuery));

    return Boolean(matchesText || matchesTag);
  });

  const sortedPrompts = [...filteredPrompts].sort((a, b) => {
    if (a.id === "new") return -1;
    if (b.id === "new") return 1;

    if (a.is_favorite !== b.is_favorite) {
      return a.is_favorite ? -1 : 1;
    }

    const dateA = new Date(a.updated_at || a.created_at || 0).getTime();
    const dateB = new Date(b.updated_at || b.created_at || 0).getTime();
    return sortByDate ? dateB - dateA : dateA - dateB;
  });

  const handleNewPrompt = () => {
    if (onRequestNewPrompt) {
      onRequestNewPrompt();
      return;
    }

    if (localPrompts.find((p) => p.id === "new")) {
      onPromptSelect?.("new");
      return;
    }

    void supabase.auth.getSession().then((s) => {
      const id = s.data.session?.user.id;
      if (!id) return;
      setLocalPrompts((prev) => [createNewPromptPlaceholder(id, categoryId), ...prev]);
      onPromptSelect?.("new");
    });
  };

  if (isLoading && localPrompts.length === 0) {
    return (
      <div className="w-full h-full bg-[#FAFAFB] flex flex-col">
        <div className="px-3.5 pt-3 pb-2.5 border-b border-zinc-200/80 shrink-0 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-20 animate-pulse" />
            <Skeleton className="h-7 w-16 animate-pulse" />
          </div>
          <Skeleton className="h-8 w-full animate-pulse" />
          <Skeleton className="h-8 w-full animate-pulse" />
        </div>
        <div className="p-2">
          <div className="space-y-1.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 bg-white border border-zinc-200/60 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-32 animate-pulse" />
                  <Skeleton className="h-3.5 w-3.5 animate-pulse" />
                </div>
                <Skeleton className="h-3 w-full animate-pulse" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-14 animate-pulse" />
                  <Skeleton className="h-3 w-14 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const visibleCount = sortedPrompts.filter((p) => p.id !== "new").length;

  return (
    <div className="w-full h-full bg-[#FAFAFB] flex flex-col">
      <div className="px-3.5 pt-3 pb-2.5 border-b border-zinc-200/80 shrink-0 space-y-2">
        {/* Title + Count + New Prompt */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[13px] font-semibold text-zinc-950 tracking-tight">Prompts</h2>
            <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600">{visibleCount}</span>
          </div>
          <Button
            size="sm"
            onClick={handleNewPrompt}
            className="h-7 rounded-md bg-[#2C106A] px-2.5 text-white text-xs font-medium hover:bg-[#1E0B4B] shadow-none"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            New
          </Button>
        </div>

        {/* Search Input */}
        <div className="relative group">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-600 transition-colors" size={14} />
          <Input
            type="text"
            placeholder="Search prompts, body, tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8 pl-8 pr-7 text-xs border-zinc-200 bg-white placeholder:text-zinc-400 focus:border-zinc-400"
            aria-label="Search prompts"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-1.5">
          <Select value={categoryId || "all"} onValueChange={handleCategoryChange}>
            <SelectTrigger className="flex-1 h-8 text-xs border-zinc-200 bg-white text-zinc-800 px-2.5">
              <SelectValue placeholder="Select category">
                {categoryId === null ? (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <LayoutGrid size={13} className="text-zinc-400 shrink-0" />
                    <span className="truncate">All Prompts</span>
                    <span className="text-[11px] font-mono text-zinc-400">({totalPromptsCount})</span>
                  </div>
                ) : (
                  (() => {
                    const selectedCategory = categories.find((c) => c.id === categoryId);
                    return selectedCategory ? (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="truncate">{selectedCategory.name}</span>
                        <span className="text-[11px] font-mono text-zinc-400">({selectedCategory.prompt_count || 0})</span>
                      </div>
                    ) : (
                      "Select category"
                    );
                  })()
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-200">
              <SelectItem value="all">
                <div className="flex items-center justify-between w-full gap-2">
                  <div className="flex items-center gap-2">
                    <LayoutGrid size={13} className="text-zinc-500" />
                    <span>All Prompts</span>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">({totalPromptsCount})</span>
                </div>
              </SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  <div className="flex items-center justify-between w-full gap-2">
                    <span>{category.name}</span>
                    <span className="text-xs font-mono text-zinc-400">({category.prompt_count || 0})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0 border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 shadow-none"
                aria-label="Manage categories"
                title="Manage categories"
              >
                <Settings size={14} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white border-zinc-200">
              <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="cursor-pointer">
                    <Plus size={14} className="mr-2" />
                    Add Category
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-white border-zinc-200">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-zinc-950">
                      <Plus size={18} className="text-[#2C106A]" />
                      Add New Category
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-3">
                    <div className="space-y-2">
                      <Label htmlFor="new-category-name" className="text-sm font-medium text-zinc-800">
                        Category Name
                      </Label>
                      <Input
                        id="new-category-name"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Enter category name"
                        className="border-zinc-200 focus:border-zinc-400"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleAddCategory();
                          }
                        }}
                      />
                    </div>
                    <Button onClick={handleAddCategory} className="w-full bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
                      Add Category
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              {categoryId && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      const selectedCategory = categories.find((c) => c.id === categoryId);
                      if (selectedCategory) {
                        handleDeleteCategory(categoryId);
                      }
                    }}
                    className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={14} className="mr-2" />
                    Delete &ldquo;{categories.find((c) => c.id === categoryId)?.name || "Category"}&rdquo;
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Unified Utility Strip: Favorites + Tag + Sort */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="inline-flex rounded-md bg-zinc-200/60 p-0.5 shrink-0" role="group" aria-label="Filter by favorite status">
            <button
              type="button"
              onClick={() => setShowFavoritesOnly(false)}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-[5px] transition-colors cursor-pointer ${
                !showFavoritesOnly ? "bg-white text-zinc-950 shadow-2xs" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setShowFavoritesOnly(true)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-[5px] transition-colors cursor-pointer ${
                showFavoritesOnly ? "bg-white text-zinc-950 shadow-2xs" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Heart size={10} className={showFavoritesOnly ? "fill-red-500 text-red-500" : "text-zinc-500"} />
              Favorites
            </button>
          </div>

          <div className="flex items-center gap-1 min-w-0">
            {availableTagOptions.length > 0 && (
              <Select value={selectedTagFilter} onValueChange={setSelectedTagFilter}>
                <SelectTrigger className="h-6 w-[84px] text-[11px] border-zinc-200 bg-white text-zinc-700 px-1.5" aria-label="Filter by tag">
                  <div className="flex items-center gap-1 truncate">
                    <TagIcon size={11} className="text-zinc-400 shrink-0" />
                    <SelectValue placeholder="Tag" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white border-zinc-200">
                  <SelectItem value="all">All tags</SelectItem>
                  {availableTagOptions.map((tag) => (
                    <SelectItem key={tag.id} value={tag.id}>
                      {tag.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <button
              type="button"
              onClick={() => setSortByDate(!sortByDate)}
              title={sortByDate ? "Sorted by newest first" : "Sorted by oldest first"}
              className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-950 cursor-pointer shrink-0"
            >
              <ArrowDownUp size={11} />
              <span>{sortByDate ? "New" : "Old"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Prompt Items */}
      <div className="flex-1 overflow-y-auto bg-[#F4F4F6]/80">
        <div className="p-2.5">
          <div className="space-y-2 pb-4">
            {sortedPrompts.length === 0 && (
              <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-8 text-center">
                <p className="text-xs font-medium text-zinc-800">No prompts found</p>
                <p className="mt-1 text-[11px] text-zinc-500">Clear filters or create a new prompt.</p>
              </div>
            )}
            {sortedPrompts.map((prompt) => {
              const isSelected = selectedPromptId === prompt.id;
              return (
                <div
                  key={prompt.id}
                  role="button"
                  tabIndex={0}
                  aria-current={isSelected ? "true" : undefined}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (prompt.id !== "new") onPromptSelect?.(prompt.id);
                    }
                  }}
                  className={`group relative cursor-pointer rounded-lg border px-3.5 py-3 transition-all focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#2C106A] ${
                    isSelected
                      ? "border-[#2C106A]/45 bg-white shadow-[0_2px_8px_-2px_rgba(44,16,106,0.12)] ring-1 ring-[#2C106A]/10 before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-r-full before:bg-[#2C106A]"
                      : "border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)] hover:border-zinc-300 hover:shadow-[0_2px_6px_-2px_rgba(9,9,11,0.06)]"
                  }`}
                  onClick={() => (prompt.id !== "new" ? onPromptSelect?.(prompt.id) : null)}
                >
                  {prompt.id === "new" ? (
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-[13.5px] text-[#4C1D95] truncate italic">Untitled prompt</h3>
                      <span className="text-[10.5px] font-medium text-[#4C1D95] bg-[#F5F3FF] border border-[#DDD6FE] px-1.5 py-0.5 rounded">Draft</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`text-[13.5px] leading-snug truncate flex-1 ${isSelected ? "font-semibold text-[#2C106A]" : "font-semibold text-zinc-900"}`}
                        >
                          {prompt.title}
                        </h3>
                        <button
                          type="button"
                          onClick={(e) => handleToggleFavorite(e, prompt.id, prompt.is_favorite)}
                          className={`-mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-zinc-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#2C106A] cursor-pointer ${
                            prompt.is_favorite ? "text-red-500" : "text-zinc-300 group-hover:text-zinc-500 hover:text-zinc-700"
                          }`}
                          aria-label={prompt.is_favorite ? `Remove ${prompt.title} from favorites` : `Add ${prompt.title} to favorites`}
                        >
                          <Heart size={13} className={prompt.is_favorite ? "fill-red-500 text-red-500" : ""} />
                        </button>
                      </div>
                      {prompt.description && <p className="mt-1 text-xs text-zinc-500 truncate">{prompt.description}</p>}
                      <div className="mt-2.5 pt-2 border-t border-zinc-100 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                        <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                          {prompt.prompt_tags && prompt.prompt_tags.length > 0 ? (
                            prompt.prompt_tags.slice(0, 2).map(({ tags }) => (
                              <span
                                key={tags.id}
                                className="inline-flex items-center truncate max-w-[90px] px-1.5 py-0.5 rounded text-[10.5px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200/70"
                              >
                                {tags.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-zinc-400">
                              {new Date(prompt.updated_at || prompt.created_at || Date.now()).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500 shrink-0">{prompt.token_count || 0} tok</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Delete Category Dialog */}
      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          setShowDeleteDialog(open);
          if (!open) {
            setIsDeleting(false);
          }
        }}
      >
        <AlertDialogContent className="bg-white border-zinc-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-zinc-950">
              <Trash2 size={18} className="text-red-600" />
              Delete Category
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600">
              Are you sure you want to delete this category? All prompts in this category will be moved to the default category. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white" disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
