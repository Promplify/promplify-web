import {
  type EdgeExecutionContext,
  fetchAppShell,
  handleDiscoverPromptRoute,
  handleShareRoute,
  handleTemplateCategoryRoute,
  handleTemplateDetailRoute,
} from "./_lib/seoEdge.ts";
import { handleSitemapRequest } from "./_lib/sitemap.ts";

const CANONICAL_HOST = "promplify.com";
const APP_SHELL_PATHS = new Set(["/reset-password", "/dashboard", "/profile"]);
const APP_SHELL_PREFIXES = ["/template/", "/share/", "/discover/prompt/"];

const TEMPLATE_CATEGORY_PATTERN = /^\/templates\/([^/]+)(\/?)$/;
const TEMPLATE_DETAIL_PATTERN = /^\/template\/([^/]+)(\/?)$/;
const DISCOVER_PROMPT_PATTERN = /^\/discover\/prompt\/([^/]+)(\/?)$/;
const SHARE_PROMPT_PATTERN = /^\/share\/([^/]+)\/?$/;

export const isAppShellPath = (pathname: string) => APP_SHELL_PATHS.has(pathname) || APP_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

export const onRequest = async (context: EdgeExecutionContext): Promise<Response> => {
  const url = new URL(context.request.url);

  if (url.hostname === `www.${CANONICAL_HOST}`) {
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  }

  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    return context.next();
  }

  if (url.pathname === "/sitemap.xml") {
    return handleSitemapRequest(context, url);
  }

  const categoryMatch = url.pathname.match(TEMPLATE_CATEGORY_PATTERN);
  if (categoryMatch) {
    return handleTemplateCategoryRoute(context, url, categoryMatch[1], categoryMatch[2] === "/");
  }

  const templateMatch = url.pathname.match(TEMPLATE_DETAIL_PATTERN);
  if (templateMatch) {
    return handleTemplateDetailRoute(context, url, templateMatch[1], templateMatch[2] === "/");
  }

  const discoverMatch = url.pathname.match(DISCOVER_PROMPT_PATTERN);
  if (discoverMatch) {
    return handleDiscoverPromptRoute(context, url, discoverMatch[1], discoverMatch[2] === "/");
  }

  if (SHARE_PROMPT_PATTERN.test(url.pathname)) {
    return handleShareRoute(context, url);
  }

  if (isAppShellPath(url.pathname)) {
    const shellResponse = await fetchAppShell(context, url);
    if (shellResponse) {
      return shellResponse;
    }
  }

  return context.next();
};
