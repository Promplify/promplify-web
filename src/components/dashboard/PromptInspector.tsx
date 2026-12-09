import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AI_PLATFORMS, type AiPlatformId } from "@/lib/aiPlatforms";
import { Category, Prompt, Tag } from "@/types/prompt";
import { Bot, Braces, Check, Copy, ExternalLink, Eye, EyeOff, History, X } from "lucide-react";
import { SiClaude, SiGooglegemini, SiPerplexity } from "react-icons/si";
import { Link } from "react-router-dom";

const renderPlatformIcon = (platformId: AiPlatformId) => {
  switch (platformId) {
    case "chatgpt":
      return <Bot aria-hidden="true" className="h-3.5 w-3.5" />;
    case "claude":
      return <SiClaude aria-hidden="true" className="h-3.5 w-3.5" />;
    case "gemini":
      return <SiGooglegemini aria-hidden="true" className="h-3.5 w-3.5" />;
    case "perplexity":
      return <SiPerplexity aria-hidden="true" className="h-3.5 w-3.5" />;
  }
};

interface PromptInspectorProps {
  promptId: string;
  isSavedPrompt: boolean;
  prompt: Prompt;
  detectedVariables: string[];
  variableValues: Record<string, string>;
  hasFilledValues: boolean;
  showVariablePreview: boolean;
  filledSystemPrompt: string;
  filledUserPrompt: string;
  availableCategories: Category[];
  availableTags: Tag[];
  newTag: string;
  copiedId: string | null;
  curlSnippet: string;
  onVariableValueChange: (name: string, value: string) => void;
  onClearVariables: () => void;
  onToggleVariablePreview: () => void;
  onCopyFilledPrompt: () => void;
  onOpenInAI: (platformId: AiPlatformId) => void;
  onDescriptionChange: (description: string) => void;
  onCategoryChange: (categoryId: string | null) => void;
  onNewTagChange: (value: string) => void;
  onAddTagByName: (name: string) => Promise<void>;
  onSelectExistingTag: (tag: Tag) => void;
  onRemoveTag: (tagId: string) => void;
  onOpenVersionHistory: () => void;
  onCopyText: (id: string, text: string, successMessage: string) => Promise<void>;
}

export function PromptInspector({
  promptId,
  isSavedPrompt,
  prompt,
  detectedVariables,
  variableValues,
  hasFilledValues,
  showVariablePreview,
  filledSystemPrompt,
  filledUserPrompt,
  availableCategories,
  availableTags,
  newTag,
  copiedId,
  curlSnippet,
  onVariableValueChange,
  onClearVariables,
  onToggleVariablePreview,
  onCopyFilledPrompt,
  onOpenInAI,
  onDescriptionChange,
  onCategoryChange,
  onNewTagChange,
  onAddTagByName,
  onSelectExistingTag,
  onRemoveTag,
  onOpenVersionHistory,
  onCopyText,
}: PromptInspectorProps) {
  const filteredTagSuggestions = newTag
    ? availableTags.filter((tag) => tag.name.toLowerCase().includes(newTag.toLowerCase()) && !prompt.prompt_tags?.some((pt) => pt.tags.id === tag.id))
    : [];
  const canCreateTag = Boolean(newTag.trim()) && !availableTags.some((tag) => tag.name.toLowerCase() === newTag.trim().toLowerCase());

  return (
    <div className="min-h-full flex flex-col divide-y divide-zinc-200/80 text-sm">
      {/* Variables & Quick Launch */}
      <section className="p-4 sm:p-5 space-y-3.5" aria-label="Template variables">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Braces className="h-3.5 w-3.5 text-[#4C1D95]" />
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
              Variables {detectedVariables.length > 0 ? `(${detectedVariables.length})` : ""}
            </h3>
          </div>
          {detectedVariables.length > 0 && (
            <div className="flex items-center gap-1">
              {hasFilledValues && (
                <button
                  type="button"
                  onClick={onClearVariables}
                  className="rounded px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-900 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onToggleVariablePreview}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                {showVariablePreview ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                <span>{showVariablePreview ? "Hide" : "Preview"}</span>
              </button>
            </div>
          )}
        </div>

        {detectedVariables.length > 0 ? (
          <>
            <div className="space-y-2.5">
              {detectedVariables.map((varName) => (
                <div key={varName} className="space-y-1">
                  <Label htmlFor={`var-${varName}`} className="block text-[11px] font-mono text-[#4C1D95]">
                    {`{{${varName}}}`}
                  </Label>
                  <Input
                    id={`var-${varName}`}
                    value={variableValues[varName] || ""}
                    onChange={(e) => onVariableValueChange(varName, e.target.value)}
                    placeholder={`Value for ${varName}`}
                    className="h-8 text-xs border-zinc-200 bg-white focus:border-zinc-400"
                  />
                </div>
              ))}
            </div>

            {showVariablePreview && (
              <div className="space-y-2 rounded-lg border border-zinc-200 bg-white p-2.5">
                {filledSystemPrompt && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">System Preview</div>
                    <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-800">
                      {filledSystemPrompt}
                    </pre>
                  </div>
                )}
                {filledUserPrompt && (
                  <div className="space-y-1 border-t border-zinc-100 pt-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">User Preview</div>
                    <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-800">
                      {filledUserPrompt}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCopyFilledPrompt}
              className="w-full h-8 text-xs border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95] hover:bg-[#EDE9FE] shadow-none"
            >
              <Copy className="h-3.5 w-3.5 mr-1.5" />
              Copy Filled Prompt
            </Button>
          </>
        ) : (
          <p className="text-xs leading-relaxed text-zinc-500">
            Wrap placeholders in <code className="font-mono text-[11px] text-[#4C1D95] bg-[#F5F3FF] px-1 py-0.5 rounded">{"{{name}}"}</code> inside your prompt
            to fill and test values here.
          </p>
        )}

        {/* Quick 4-Platform Launch Grid */}
        <div className="pt-1 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-400">Launch in AI</div>
          <div className="grid grid-cols-2 gap-1.5">
            {AI_PLATFORMS.map((platform) => (
              <button
                key={platform.id}
                type="button"
                onClick={() => onOpenInAI(platform.id)}
                className="inline-flex items-center justify-center gap-1.5 h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs font-medium text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                {renderPlatformIcon(platform.id)}
                <span>{platform.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Details & Organization */}
      <section className="p-4 sm:p-5 space-y-3.5" aria-label="Prompt metadata">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">Details</h3>

        <div className="space-y-1.5">
          <Label htmlFor="prompt-description" className="text-xs font-medium text-zinc-700">
            Description
          </Label>
          <Textarea
            id="prompt-description"
            rows={2}
            className="min-h-[60px] text-xs leading-relaxed border-zinc-200 bg-white focus:border-zinc-400 resize-none"
            placeholder="Brief note about when to use this prompt"
            value={prompt.description || ""}
            onChange={(e) => onDescriptionChange(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-zinc-700">Category</Label>
          <Select value={prompt.category_id || "none"} onValueChange={(value) => onCategoryChange(value === "none" ? null : value)}>
            <SelectTrigger className="h-8 w-full text-xs border-zinc-200 bg-white">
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
          <Label htmlFor="prompt-tag-input" className="text-xs font-medium text-zinc-700">
            Tags
          </Label>
          <div className="relative">
            <Input
              id="prompt-tag-input"
              type="text"
              placeholder="Search or press Enter to add tag..."
              value={newTag}
              onChange={(e) => onNewTagChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newTag.trim()) {
                  e.preventDefault();
                  void onAddTagByName(newTag.trim());
                }
              }}
              className="h-8 text-xs border-zinc-200 bg-white focus:border-zinc-400"
            />

            {newTag && (filteredTagSuggestions.length > 0 || canCreateTag) && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-zinc-200 rounded-md shadow-md max-h-44 overflow-auto">
                {filteredTagSuggestions.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-zinc-50 flex items-center justify-between cursor-pointer"
                    onClick={() => onSelectExistingTag(tag)}
                  >
                    <span className="text-zinc-800">{tag.name}</span>
                    <span className="text-[11px] text-zinc-400">Add</span>
                  </button>
                ))}
                {canCreateTag && (
                  <button
                    type="button"
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-zinc-50 flex items-center justify-between text-[#4C1D95] cursor-pointer"
                    onClick={() => void onAddTagByName(newTag.trim())}
                  >
                    <span>Create &ldquo;{newTag.trim()}&rdquo;</span>
                    <span className="text-[11px]">Enter</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {prompt.prompt_tags && prompt.prompt_tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {prompt.prompt_tags.map(({ tags }) => (
                <span
                  key={tags.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE]"
                >
                  <span>{tags.name}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveTag(tags.id)}
                    className="rounded p-0.5 hover:bg-[#DDD6FE] transition-colors cursor-pointer"
                    aria-label={`Remove tag ${tags.name}`}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REST API & Versioning */}
      <section className="p-4 sm:p-5 space-y-3 flex-1" aria-label="API and versioning">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">REST API &amp; Versions</h3>
          <button
            type="button"
            disabled={!isSavedPrompt}
            onClick={onOpenVersionHistory}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4C1D95] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer disabled:cursor-default"
          >
            <History className="h-3 w-3" />
            <span>v{prompt.version || "1.0.0"}</span>
          </button>
        </div>

        {isSavedPrompt ? (
          <div className="space-y-2.5">
            <div className="space-y-1">
              <Label htmlFor="prompt-uuid" className="text-[11px] font-medium text-zinc-500">
                Prompt UUID
              </Label>
              <div className="flex items-center gap-1.5">
                <Input id="prompt-uuid" value={promptId} readOnly className="h-7 font-mono text-[11px] bg-white border-zinc-200 text-zinc-700" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void onCopyText("uuid", promptId, "Prompt UUID copied")}
                  className="h-7 w-7 p-0 border-zinc-200 bg-white shadow-none shrink-0"
                  aria-label="Copy prompt UUID"
                >
                  {copiedId === "uuid" ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 text-zinc-500" />}
                </Button>
              </div>
            </div>

            <div className="rounded-lg bg-[#0F1117] border border-[#27272A] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10.5px] font-mono text-zinc-400">cURL</span>
                <button
                  type="button"
                  onClick={() => void onCopyText("curl", curlSnippet, "cURL snippet copied")}
                  className="inline-flex items-center gap-1 text-[10.5px] text-zinc-300 hover:text-white cursor-pointer"
                >
                  {copiedId === "curl" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedId === "curl" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap break-all font-mono text-[11px] text-zinc-100 leading-relaxed">{curlSnippet}</pre>
            </div>
          </div>
        ) : (
          <p className="text-xs leading-relaxed text-zinc-500">Save this prompt first to generate its UUID, cURL endpoint, and revision history.</p>
        )}
      </section>

      {/* Grounded Inspector Footer */}
      <div className="mt-auto px-4 sm:px-5 py-3 bg-white/75 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
        <span className="font-mono">
          Sys {prompt.system_tokens || 0} &middot; User {prompt.user_tokens || 0} tok
        </span>
        <Link to="/api-docs/" className="inline-flex items-center gap-1 font-medium text-[#4C1D95] hover:underline">
          <span>API Docs</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
