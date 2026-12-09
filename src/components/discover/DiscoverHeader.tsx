import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function DiscoverHeader() {
  const navigate = useNavigate();

  return (
    <section className="border-b border-zinc-200 bg-white py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-7">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 mb-4 px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] text-xs font-medium border border-[#DDD6FE]">
            <span>Community Prompts &middot; Shared Prompt Library</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 mb-3">Discover Shared AI Prompts</h1>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed mb-6">
            Browse community prompts, inspect shared system prompt structures, and save useful examples into your own prompt workspace.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => navigate("/dashboard")} className="bg-[#2C106A] hover:bg-[#1E0B4B] text-white h-10 px-4">
              Share a Prompt
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="outline"
              onClick={() => document.getElementById("all-prompts")?.scrollIntoView({ behavior: "smooth" })}
              className="border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 h-10 px-4"
            >
              Browse All Prompts
            </Button>
          </div>
          <p className="text-xs text-zinc-500 mt-4 leading-5">
            Review community-contributed prompts carefully before using them in legal, medical, financial, or sensitive production workflows.
          </p>
        </div>
      </div>
    </section>
  );
}
