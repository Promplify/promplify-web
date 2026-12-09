import { DashboardFooter } from "@/components/dashboard/DashboardFooter";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { PromptEditor } from "@/components/dashboard/PromptEditor";
import { PromptList } from "@/components/dashboard/PromptList";
import { SEO } from "@/components/SEO";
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
import { supabase } from "@/lib/supabase";
import { updateMeta } from "@/utils/meta";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type PendingNavigation = { type: "selectPrompt"; promptId: string } | { type: "newPrompt" } | { type: "selectCategory"; categoryId: string | null };

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showMobilePromptList, setShowMobilePromptList] = useState(false);
  const [isEditorDirty, setIsEditorDirty] = useState(false);
  const [editorResetKey, setEditorResetKey] = useState(0);
  const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation | null>(null);

  const isEditorDirtyRef = useRef(isEditorDirty);
  const selectedPromptIdRef = useRef(selectedPromptId);
  const selectedCategoryIdRef = useRef(selectedCategoryId);

  isEditorDirtyRef.current = isEditorDirty;
  selectedPromptIdRef.current = selectedPromptId;
  selectedCategoryIdRef.current = selectedCategoryId;

  useEffect(() => {
    updateMeta(
      "Workspace | Promplify",
      "Create, organize, version, and reuse your AI prompts in Promplify.",
      "AI prompt management, prompt organization, prompt optimization, AI workflow"
    );
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setIsLoading(false);
    };

    void checkAuth();
  }, [navigate]);

  // Handle prompt selection from template page
  useEffect(() => {
    if (location.state?.selectedPromptId && location.state?.source === "template") {
      setSelectedPromptId(location.state.selectedPromptId);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleRequestNewPrompt = useCallback(() => {
    if (selectedPromptIdRef.current === "new" && !isEditorDirtyRef.current) {
      setShowMobilePromptList(false);
      return;
    }

    if (isEditorDirtyRef.current) {
      setPendingNavigation({ type: "newPrompt" });
      return;
    }

    setSelectedPromptId("new");
    setShowMobilePromptList(false);
  }, []);

  const handlePromptSelect = useCallback((promptId: string) => {
    if (promptId === selectedPromptIdRef.current) {
      setShowMobilePromptList(false);
      return;
    }

    if (isEditorDirtyRef.current) {
      setPendingNavigation({ type: "selectPrompt", promptId });
      return;
    }

    setSelectedPromptId(promptId);
    setShowMobilePromptList(false);
  }, []);

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    if (categoryId === selectedCategoryIdRef.current) {
      return;
    }

    if (isEditorDirtyRef.current) {
      setPendingNavigation({ type: "selectCategory", categoryId });
      return;
    }

    setSelectedCategoryId(categoryId);
  }, []);

  const handleConfirmDiscard = () => {
    if (!pendingNavigation) return;

    setIsEditorDirty(false);
    isEditorDirtyRef.current = false;
    setEditorResetKey((prev) => prev + 1);

    if (pendingNavigation.type === "newPrompt") {
      setSelectedPromptId("new");
      setShowMobilePromptList(false);
    } else if (pendingNavigation.type === "selectPrompt") {
      setSelectedPromptId(pendingNavigation.promptId);
      setShowMobilePromptList(false);
    } else if (pendingNavigation.type === "selectCategory") {
      setSelectedCategoryId(pendingNavigation.categoryId);
    }

    setPendingNavigation(null);
  };

  const handlePromptSave = useCallback((savedPromptId?: string) => {
    setIsEditorDirty(false);
    isEditorDirtyRef.current = false;
    setRefreshTrigger((prev) => prev + 1);

    if (savedPromptId) {
      setSelectedPromptId(savedPromptId);
    } else if (selectedPromptIdRef.current === "new") {
      setSelectedPromptId(null);
    }
  }, []);

  const handlePromptDelete = useCallback(() => {
    setIsEditorDirty(false);
    isEditorDirtyRef.current = false;
    setRefreshTrigger((prev) => prev + 1);
    setSelectedPromptId(null);
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FAFAFB]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2C106A] mx-auto mb-3"></div>
          <p className="text-sm text-zinc-600">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white text-zinc-950">
      <SEO
        canonicalPath="/dashboard"
        title="Workspace | Promplify"
        description="Create, organize, version, and reuse your AI prompts in Promplify."
        keywords="AI prompt management, prompt organization, prompt optimization, AI workflow"
        robots="noindex, nofollow"
      />

      <div className="flex-none">
        <DashboardHeader />
      </div>

      {/* Mobile Sidebar Bar (avoids overlapping editor toolbar Save button) */}
      <div className="flex-none md:hidden flex items-center justify-between gap-2 border-b border-zinc-200 bg-[#FAFAFB] px-4 py-2">
        <button
          type="button"
          onClick={() => setShowMobilePromptList(!showMobilePromptList)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-800 shadow-2xs transition-colors hover:bg-zinc-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#2C106A]"
          aria-label="Toggle prompt list"
          aria-controls="mobile-prompt-list"
          aria-expanded={showMobilePromptList}
        >
          {showMobilePromptList ? <X size={14} /> : <Menu size={14} />}
          <span>{showMobilePromptList ? "Close list" : "All Prompts"}</span>
        </button>
        <button
          type="button"
          onClick={handleRequestNewPrompt}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#2C106A] px-2.5 text-xs font-medium text-white hover:bg-[#1E0B4B] transition-colors"
        >
          <span>+ New Prompt</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Overlay */}
        {showMobilePromptList && (
          <div className="fixed inset-x-0 bottom-0 top-[105px] z-30 bg-zinc-950/30 md:hidden" onClick={() => setShowMobilePromptList(false)} />
        )}

        {/* Prompt List Sidebar / Mobile Drawer */}
        <aside
          id="mobile-prompt-list"
          className={`
            ${showMobilePromptList ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0
            fixed md:relative
            bottom-0 left-0 top-[105px] md:inset-y-0
            z-40 md:z-0
            w-[280px] lg:w-[296px]
            border-r border-zinc-200
            transition-transform duration-300 ease-in-out
            bg-[#FAFAFB] shrink-0
          `}
        >
          <PromptList
            categoryId={selectedCategoryId}
            onCategorySelect={handleCategorySelect}
            onPromptSelect={handlePromptSelect}
            onRequestNewPrompt={handleRequestNewPrompt}
            selectedPromptId={selectedPromptId}
            refreshTrigger={refreshTrigger}
          />
        </aside>

        {/* Prompt Editor */}
        <main className="flex-1 min-w-0 overflow-hidden flex bg-white">
          <PromptEditor
            promptId={selectedPromptId}
            resetKey={editorResetKey}
            onSave={handlePromptSave}
            onDelete={handlePromptDelete}
            onDirtyChange={setIsEditorDirty}
          />
        </main>
      </div>

      <div className="flex-none">
        <DashboardFooter />
      </div>

      {/* Unsaved Changes Confirmation Dialog */}
      <AlertDialog
        open={Boolean(pendingNavigation)}
        onOpenChange={(open) => {
          if (!open) setPendingNavigation(null);
        }}
      >
        <AlertDialogContent className="bg-white border-zinc-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-zinc-950">Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600">
              You have unsaved edits in the current prompt. If you switch now, those changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200">Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDiscard} className="bg-red-600 hover:bg-red-700 text-white">
              Discard changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
