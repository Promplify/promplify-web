import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export interface SEOProps {
  canonicalPath?: string;
  title?: string;
  description?: string;
  keywords?: string;
  imageUrl?: string;
  robots?: string;
  ogType?: string;
  structuredData?: Record<string, unknown>;
}

export function SEO({ canonicalPath, title, description, keywords, imageUrl, robots, ogType = "website", structuredData }: SEOProps) {
  const location = useLocation();
  const baseUrl = "https://promplify.com";
  const defaultImage = `${baseUrl}/og-promplify.png`;
  const serializedStructuredData = structuredData ? JSON.stringify(structuredData) : null;

  useEffect(() => {
    const resolvedCanonical = canonicalPath ? `${baseUrl}${canonicalPath}` : `${baseUrl}${location.pathname}`;

    // Remove existing canonical tags
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    if (existingCanonical) {
      existingCanonical.remove();
    }

    // Create new canonical tag
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = resolvedCanonical;
    document.head.appendChild(link);

    // Update title - use the passed title directly without adding extra app name
    if (title) {
      document.title = title;
    }

    if (description) {
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute("content", description);
      } else {
        const meta = document.createElement("meta");
        meta.name = "description";
        meta.content = description;
        document.head.appendChild(meta);
      }
    }

    // Update keywords
    if (keywords) {
      const metaKeywords = document.querySelector('meta[name="keywords"]');
      if (metaKeywords) {
        metaKeywords.setAttribute("content", keywords);
      } else {
        const meta = document.createElement("meta");
        meta.name = "keywords";
        meta.content = keywords;
        document.head.appendChild(meta);
      }
    }

    // Update or add Open Graph and Twitter card metadata
    const resolvedImage = imageUrl || defaultImage;
    const ogTags = {
      "og:url": resolvedCanonical,
      "og:type": ogType,
      "og:title": title || document.title,
      "og:description": description || "",
      "og:image": resolvedImage,
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:site_name": "Promplify",
      "twitter:card": "summary_large_image",
      "twitter:site": "@promplify",
      "twitter:creator": "@promplify",
      "twitter:title": title || document.title,
      "twitter:description": description || "",
      "twitter:image": resolvedImage,
      "twitter:image:alt": title ? `${title} - Promplify` : "Promplify — Version, reuse, and ship AI prompts",
    };

    // Set value for each OG and Twitter tag
    Object.entries(ogTags).forEach(([property, content]) => {
      let meta = document.querySelector(`meta[property="${property}"]`) || document.querySelector(`meta[name="${property}"]`);

      if (meta) {
        meta.setAttribute(property.startsWith("og:") ? "property" : "name", property);
        meta.setAttribute("content", content);
      } else {
        meta = document.createElement("meta");
        meta.setAttribute(property.startsWith("og:") ? "property" : "name", property);
        meta.setAttribute("content", content);
        document.head.appendChild(meta);
      }
    });

    // Update robots directive.
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement("meta");
      metaRobots.setAttribute("name", "robots");
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute("content", robots || "index,follow");

    // Optional per-route JSON-LD structured data
    let structuredDataScript = document.querySelector<HTMLScriptElement>('script[data-seo-structured-data="true"]');
    if (serializedStructuredData) {
      if (!structuredDataScript) {
        structuredDataScript = document.createElement("script");
        structuredDataScript.type = "application/ld+json";
        structuredDataScript.setAttribute("data-seo-structured-data", "true");
        document.head.appendChild(structuredDataScript);
      }
      structuredDataScript.textContent = serializedStructuredData;
    } else if (structuredDataScript) {
      structuredDataScript.remove();
    }

    // Cleanup function
    return () => {
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.remove();
      }
      const routeScript = document.querySelector('script[data-seo-structured-data="true"]');
      if (routeScript) {
        routeScript.remove();
      }
    };
  }, [location.pathname, canonicalPath, title, description, keywords, imageUrl, robots, ogType, serializedStructuredData, defaultImage]);

  return null;
}
