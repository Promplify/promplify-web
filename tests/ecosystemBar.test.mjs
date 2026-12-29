import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ECOSYSTEM_LINKS } from "../src/lib/ecosystemLinks.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const expectedMcpUrl = "https://gugudata.io/mcp/?utm_source=promplify.com&utm_medium=referral&utm_campaign=ecosystem_bar&utm_content=gugudata_mcp";
const expectedSbomUrl = "https://sbompack.com/?utm_source=promplify.com&utm_medium=referral&utm_campaign=ecosystem_bar&utm_content=sbompack";

test("ECOSYSTEM_LINKS builds exact UTM URLs with dofollow rel=noopener", () => {
  assert.equal(ECOSYSTEM_LINKS.length, 2);

  const [mcp, sbom] = ECOSYSTEM_LINKS;
  assert.equal(mcp.id, "gugudata_mcp");
  assert.equal(mcp.href, expectedMcpUrl);
  assert.equal(mcp.rel, "noopener");
  assert.equal(mcp.label, "GuGuData Remote MCP");

  assert.equal(sbom.id, "sbompack");
  assert.equal(sbom.href, expectedSbomUrl);
  assert.equal(sbom.rel, "noopener");
  assert.equal(sbom.label, "SBOMPack");
});

test("EcosystemBar mounts only on public Navigation and stays off Dashboard and Auth", async () => {
  const [navigation, dashboardHeader, authPage, ecosystemBar] = await Promise.all([
    readFile(path.join(repoRoot, "src/components/landing/Navigation.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/components/dashboard/DashboardHeader.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/pages/Auth.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/components/landing/EcosystemBar.tsx"), "utf8"),
  ]);

  assert.match(navigation, /import \{ EcosystemBar \} from "\.\/EcosystemBar";/);
  assert.match(navigation, /<EcosystemBar \/>\s*<header className="sticky top-0/);
  assert.doesNotMatch(dashboardHeader, /EcosystemBar/);
  assert.doesNotMatch(authPage, /EcosystemBar/);
  assert.doesNotMatch(ecosystemBar, /nofollow|noreferrer/i);
});

test("index.html and generated public static shells include ecosystem links while auth routes exclude them", async () => {
  const indexHtml = await readFile(path.join(repoRoot, "index.html"), "utf8");
  const escapedMcp = expectedMcpUrl.replaceAll("&", "&amp;");
  const escapedSbom = expectedSbomUrl.replaceAll("&", "&amp;");

  assert.ok(indexHtml.includes(`href="${escapedMcp}"`), "index.html must include MCP link");
  assert.ok(indexHtml.includes(`href="${escapedSbom}"`), "index.html must include SBOMPack link");
  assert.match(indexHtml, /aria-label="Ecosystem tools"[\s\S]*?rel="noopener"/);
  assert.doesNotMatch(indexHtml, /aria-label="Ecosystem tools"[\s\S]*?(nofollow|noreferrer)/i);

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "promplify-ecosystem-shell-"));
  try {
    const tempDist = path.join(tempDir, "dist");
    await cp(path.join(repoRoot, "index.html"), path.join(tempDist, "index.html"), { recursive: true });

    const run = spawnSync(process.execPath, [path.join(repoRoot, "scripts/generate-static-route-html.mjs")], {
      cwd: tempDir,
      encoding: "utf8",
    });
    assert.equal(run.status, 0, run.stderr || "Static route generator failed");

    for (const slug of ["about", "templates", "discover"]) {
      const html = await readFile(path.join(tempDist, slug, "index.html"), "utf8");
      assert.ok(html.includes(`href="${escapedMcp}"`), `${slug} static shell must include MCP link`);
      assert.ok(html.includes(`href="${escapedSbom}"`), `${slug} static shell must include SBOMPack link`);
      assert.doesNotMatch(html, /aria-label="Ecosystem tools"[\s\S]*?(nofollow|noreferrer)/i);
    }

    const authHtml = await readFile(path.join(tempDist, "auth", "index.html"), "utf8");
    assert.doesNotMatch(authHtml, /aria-label="Ecosystem tools"/);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
