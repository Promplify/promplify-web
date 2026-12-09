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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, RotateCcw } from "lucide-react";

export type PromptVersion = {
  version: string;
  content: string | null;
  system_prompt: string | null;
  user_prompt: string | null;
  token_count: number | null;
  created_at: string;
};

interface PromptEditorDialogsProps {
  showVersionHistory: boolean;
  onShowVersionHistoryChange: (open: boolean) => void;
  isLoadingVersions: boolean;
  versionHistory: PromptVersion[];
  onRestoreVersion: (version: PromptVersion) => void;
  showDeleteDialog: boolean;
  onShowDeleteDialogChange: (open: boolean) => void;
  isDeleting: boolean;
  onConfirmDelete: () => void;
  showShareDialog: boolean;
  onShowShareDialogChange: (open: boolean) => void;
  shareUrl: string;
  onCopyShareLink: () => void;
}

export function PromptEditorDialogs({
  showVersionHistory,
  onShowVersionHistoryChange,
  isLoadingVersions,
  versionHistory,
  onRestoreVersion,
  showDeleteDialog,
  onShowDeleteDialogChange,
  isDeleting,
  onConfirmDelete,
  showShareDialog,
  onShowShareDialogChange,
  shareUrl,
  onCopyShareLink,
}: PromptEditorDialogsProps) {
  return (
    <>
      {/* Version History Modal */}
      <Dialog open={showVersionHistory} onOpenChange={onShowVersionHistoryChange}>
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
                        onClick={() => onRestoreVersion(version)}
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
      <AlertDialog open={showDeleteDialog} onOpenChange={onShowDeleteDialogChange}>
        <AlertDialogContent className="bg-white border-zinc-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-zinc-950">Delete this prompt?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-600">
              This action cannot be undone. This will permanently delete the prompt and all its version history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-200">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white" disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Share Link Dialog */}
      <Dialog open={showShareDialog} onOpenChange={onShowShareDialogChange}>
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
            <Button size="sm" onClick={onCopyShareLink} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">
              <Copy className="h-4 w-4" />
              <span className="sr-only">Copy share link</span>
            </Button>
          </div>
          <p className="text-xs text-zinc-500 mt-1">Anyone with this link will be able to view and save this prompt.</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
