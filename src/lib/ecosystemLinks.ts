export const ECOSYSTEM_UTM_SOURCE = "promplify.com";
export const ECOSYSTEM_UTM_MEDIUM = "referral";
export const ECOSYSTEM_UTM_CAMPAIGN = "ecosystem_bar";

export interface EcosystemLink {
  id: "gugudata_mcp" | "sbompack";
  href: string;
  rel: "noopener";
  label: string;
  desktopSuffix: string;
  mobileSuffix?: string;
}

function buildEcosystemUrl(baseUrl: string, content: EcosystemLink["id"]): string {
  const url = new URL(baseUrl);
  url.searchParams.set("utm_source", ECOSYSTEM_UTM_SOURCE);
  url.searchParams.set("utm_medium", ECOSYSTEM_UTM_MEDIUM);
  url.searchParams.set("utm_campaign", ECOSYSTEM_UTM_CAMPAIGN);
  url.searchParams.set("utm_content", content);
  return url.toString();
}

export const ECOSYSTEM_LINKS: readonly EcosystemLink[] = [
  {
    id: "gugudata_mcp",
    href: buildEcosystemUrl("https://gugudata.io/mcp/", "gugudata_mcp"),
    rel: "noopener",
    label: "GuGuData Remote MCP",
    desktopSuffix: " (145+ Live Data APIs)",
    mobileSuffix: " (145+ APIs)",
  },
  {
    id: "sbompack",
    href: buildEcosystemUrl("https://sbompack.com/", "sbompack"),
    rel: "noopener",
    label: "SBOMPack",
    desktopSuffix: " (SBOM & License Audits)",
  },
] as const;
