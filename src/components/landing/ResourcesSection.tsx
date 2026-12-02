import { ArrowRight, BookOpen, Code2, Compass } from "lucide-react";
import { Link } from "react-router-dom";

const resources = [
  {
    icon: BookOpen,
    title: "AI Prompt Templates",
    description: "Browse ready-to-use prompt templates for ChatGPT, Claude, and Gemini across engineering, writing, research, and marketing workflows.",
    cta: "Browse templates",
    to: "/templates/",
  },
  {
    icon: Compass,
    title: "Community Prompt Library",
    description: "Discover tested prompts shared by developers and creators, inspect prompt structures, and save working examples to your library.",
    cta: "Explore community prompts",
    to: "/discover/",
  },
  {
    icon: Code2,
    title: "Prompt Management REST API",
    description: "Decouple prompts from application code. Retrieve pinned prompt versions programmatically with scoped API tokens.",
    cta: "Read API documentation",
    to: "/api-docs/",
  },
];

const faqs = [
  {
    question: "How does Promplify organize and version AI prompts?",
    answer:
      "Store system prompts, variables, tags, and categories in one workspace. Every edit is tracked so you can compare revisions, reuse proven prompts, and keep outputs consistent across tasks.",
  },
  {
    question: "Can I use Promplify prompts with ChatGPT, Claude, and other LLMs?",
    answer:
      "Yes. Promplify is model-agnostic, includes built-in token counting, and works with ChatGPT, Claude, Gemini, and custom OpenAI-compatible model pipelines.",
  },
  {
    question: "How do teams integrate managed prompts into production apps?",
    answer:
      "Create scoped API tokens in your account settings and fetch specific prompt versions over HTTPS JSON endpoints without redeploying your application.",
  },
];

export const ResourcesSection = () => {
  return (
    <section className="py-16 bg-white border-t border-gray-100" aria-labelledby="prompt-resources-heading">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <h2 id="prompt-resources-heading" className="text-2xl sm:text-3xl font-bold mb-3 text-gray-900">
            Explore Prompt Templates, Community Examples, and API Docs
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
            Start from curated prompt templates, adapt community-tested workflows, or connect versioned prompts directly to your production services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
          {resources.map((item) => (
            <div key={item.to} className="flex flex-col justify-between py-2">
              <div>
                <div className="inline-flex items-center gap-2 text-primary font-semibold mb-2">
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">{item.description}</p>
              </div>
              <Link to={item.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-purple-700 transition-colors">
                {item.cta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-10">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Prompt Management FAQ</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h4 className="text-base font-semibold text-gray-900 mb-2">{faq.question}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
