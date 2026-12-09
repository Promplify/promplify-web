import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, cp, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("public/logo.svg is a compact geometric SVG without embedded fonts", async () => {
  const logoPath = path.join(repoRoot, "public/logo.svg");
  const info = await stat(logoPath);
  assert.ok(info.size > 0 && info.size < 1536, `Expected logo.svg < 1536 bytes, got ${info.size}`);

  const svg = await readFile(logoPath, "utf8");
  assert.match(svg, /<svg\b/);
  assert.doesNotMatch(svg, /@font-face|font-family|<text\b|fonts\.googleapis|data:font/i);
});

test("public/og-promplify.png exists with exact 1200x630 PNG IHDR dimensions", async () => {
  const ogPath = path.join(repoRoot, "public/og-promplify.png");
  const png = await readFile(ogPath);
  assert.ok(png.length >= 24, "PNG file too short for IHDR header");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.subarray(12, 16).toString("ascii"), "IHDR");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("generates light static SEO shells for /about/ and /changelog/ with og-promplify.png", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "promplify-static-routes-"));
  try {
    const tempDist = path.join(tempDir, "dist");
    await cp(path.join(repoRoot, "index.html"), path.join(tempDist, "index.html"), { recursive: true });

    const run = spawnSync(process.execPath, [path.join(repoRoot, "scripts/generate-static-route-html.mjs")], {
      cwd: tempDir,
      encoding: "utf8",
    });
    assert.equal(run.status, 0, run.stderr || "Static route generator failed");

    const targets = [
      {
        dir: tempDist,
        label: "generated temp dist",
      },
    ];

    const builtAboutPath = path.join(repoRoot, "dist/about/index.html");
    const builtChangelogPath = path.join(repoRoot, "dist/changelog/index.html");
    const hasBuiltDist = await Promise.all([access(builtAboutPath), access(builtChangelogPath)])
      .then(() => true)
      .catch(() => false);
    if (hasBuiltDist) {
      targets.push({
        dir: path.join(repoRoot, "dist"),
        label: "built dist",
      });
    }

    for (const target of targets) {
      for (const route of [
        { slug: "about", expectedTitle: "About | Promplify" },
        { slug: "changelog", expectedTitle: "Changelog | Promplify" },
      ]) {
        const html = await readFile(path.join(target.dir, route.slug, "index.html"), "utf8");
        assert.ok(html.includes(`<title>${route.expectedTitle}</title>`), `${target.label} ${route.slug} title`);
        assert.match(html, /https:\/\/promplify\.com\/og-promplify\.png/, `${target.label} ${route.slug} og image`);
        assert.match(html, /background:\s*#ffffff/i, `${target.label} ${route.slug} light shell`);
        assert.doesNotMatch(html, /bg-black|#000000|#000;|#09090b;\s*color:\s*#ffffff/i, `${target.label} ${route.slug} no dark shell`);
      }
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("Privacy and Terms disclose GuGuData, LLC accurately without false security or licensing claims", async () => {
  const [privacy, terms, about] = await Promise.all([
    readFile(path.join(repoRoot, "src/pages/Privacy.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/pages/Terms.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/pages/About.tsx"), "utf8"),
  ]);

  for (const [name, content] of [
    ["Privacy.tsx", privacy],
    ["Terms.tsx", terms],
    ["About.tsx", about],
  ]) {
    assert.match(content, /GuGuData, LLC/, `${name} must disclose GuGuData, LLC`);
    assert.match(content, /1111B S Governors Ave STE 3590/, `${name} must include registered Delaware address`);
  }

  assert.match(terms, /MIT License/);
  assert.match(terms, /100% ownership and full commercial rights/);
  assert.doesNotMatch(terms, /non-commercial only|strictly non-commercial|not for commercial/i);

  assert.match(privacy, /does not currently offer client-side end-to-end zero-knowledge encryption \(E2EE\) or built-in multi-factor authentication \(MFA\)/);
  assert.doesNotMatch(privacy, /protected with end-to-end encryption|zero-knowledge encryption enabled|MFA is enabled by default/i);
});

test("Hero, Features, and Navigation omit Product Hunt and Coming soon remnants", async () => {
  const [hero, features, navigation] = await Promise.all([
    readFile(path.join(repoRoot, "src/components/landing/Hero.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/components/landing/Features.tsx"), "utf8"),
    readFile(path.join(repoRoot, "src/components/landing/Navigation.tsx"), "utf8"),
  ]);

  for (const [name, content] of [
    ["Hero.tsx", hero],
    ["Features.tsx", features],
    ["Navigation.tsx", navigation],
  ]) {
    assert.doesNotMatch(content, /product\s*hunt|producthunt|coming\s*soon/i, `${name} should not contain Product Hunt or Coming soon copy`);
  }
});
