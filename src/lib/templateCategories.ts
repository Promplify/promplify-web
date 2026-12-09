export interface TemplateCategory {
  slug: string;
  name: string;
  label: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const TEMPLATE_CATEGORIES: readonly TemplateCategory[] = [
  {
    slug: "coding",
    name: "Coding",
    label: "Coding",
    description: "Structured system prompts for code review, debugging, architecture design, testing, and refactoring across modern languages.",
    seoTitle: "Coding AI Prompt Templates | Promplify",
    seoDescription:
      "Browse reusable coding AI prompt templates for code reviews, debugging, test generation, and software architecture in ChatGPT, Claude, Gemini, and Perplexity.",
  },
  {
    slug: "writing",
    name: "Writing",
    label: "Writing",
    description: "Editorial, technical documentation, editing, and structured long-form writing prompts with clear tone and audience controls.",
    seoTitle: "Writing AI Prompt Templates | Promplify",
    seoDescription:
      "Explore reusable writing AI prompt templates for technical docs, editing, clarity rewrites, and structured drafts ready for ChatGPT, Claude, and Gemini.",
  },
  {
    slug: "marketing",
    name: "Marketing",
    label: "Marketing",
    description: "Campaign positioning, launch messaging, SEO content briefs, and conversion copywriting prompts built for consistent brand voice.",
    seoTitle: "Marketing AI Prompt Templates | Promplify",
    seoDescription: "Discover marketing AI prompt templates for product positioning, launch copy, SEO briefs, and lifecycle messaging with reusable variables.",
  },
  {
    slug: "research",
    name: "Research",
    label: "Research",
    description: "Deep-dive synthesis, competitive analysis, literature review, and fact-checked research prompts designed for rigorous outputs.",
    seoTitle: "Research AI Prompt Templates | Promplify",
    seoDescription:
      "Find research AI prompt templates for competitive intelligence, source synthesis, structured briefs, and Perplexity or Claude deep research workflows.",
  },
  {
    slug: "data-sql",
    name: "Data & SQL",
    label: "Data & SQL",
    description: "SQL query generation, schema analysis, metric definitions, and data transformation prompts with safety and accuracy guardrails.",
    seoTitle: "Data & SQL AI Prompt Templates | Promplify",
    seoDescription: "Use Data & SQL AI prompt templates for PostgreSQL query authoring, schema design, analytics modeling, and data quality audits.",
  },
  {
    slug: "product",
    name: "Product",
    label: "Product",
    description: "PRDs, user interview synthesis, roadmap prioritization, and release note prompts tailored for product teams.",
    seoTitle: "Product AI Prompt Templates | Promplify",
    seoDescription: "Browse product management AI prompt templates for PRDs, user feedback synthesis, feature specs, and release communications.",
  },
  {
    slug: "support",
    name: "Support",
    label: "Support",
    description: "Customer support triage, empathetic troubleshooting replies, bug escalation summaries, and knowledge base drafting prompts.",
    seoTitle: "Support AI Prompt Templates | Promplify",
    seoDescription:
      "Explore customer support AI prompt templates for ticket triage, root-cause summaries, help center articles, and consistent customer replies.",
  },
  {
    slug: "workflows",
    name: "Workflows",
    label: "Workflows",
    description: "Multi-step automation, JSON extraction, agent orchestration, and repeatable operational prompt templates ready for production.",
    seoTitle: "Workflows AI Prompt Templates | Promplify",
    seoDescription:
      "Ship repeatable AI workflows with structured prompt templates for JSON extraction, classification pipelines, and automated multi-step tasks.",
  },
] as const;

export function getTemplateCategoryBySlug(slug?: string | null): TemplateCategory | undefined {
  if (!slug) return undefined;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return undefined;
  return TEMPLATE_CATEGORIES.find((category) => category.slug === normalized);
}

export function getTemplateCategoryByName(name?: string | null): TemplateCategory | undefined {
  if (!name) return undefined;
  const normalized = name.trim().toLowerCase();
  if (!normalized) return undefined;
  return TEMPLATE_CATEGORIES.find((category) => category.name.toLowerCase() === normalized || category.label.toLowerCase() === normalized);
}
