import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Navigation } from "@/components/landing/Navigation";
import { ResourcesSection } from "@/components/landing/ResourcesSection";
import { SEO } from "@/components/SEO";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#09090B]">
      <SEO
        canonicalPath="/"
        title="AI Prompt Library, Templates & Prompt Management | Promplify"
        description="Build a reusable AI prompt library with curated AI prompt templates, version history, token tracking, and API access for ChatGPT, Claude, and Gemini."
        keywords="AI prompt library, AI prompt templates, prompt management, prompt optimization, ChatGPT prompts, Claude prompts, AI workflow, prompt engineering, LLM prompts"
      />
      <Navigation />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <ResourcesSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
