import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  canonicalUrlFor,
  createStructuredData,
  getSeoPage,
  SEO_PAGES,
  SITE_URL,
} from "./seo.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("public SEO routes use unique canonical URLs on techalfa.in", () => {
  const canonicalUrls = SEO_PAGES.map((page) => canonicalUrlFor(page.path));

  assert.equal(SITE_URL, "https://techalfa.in/");
  assert.equal(new Set(canonicalUrls).size, SEO_PAGES.length);
  assert.ok(canonicalUrls.every((url) => new URL(url).hostname === "techalfa.in"));
});

test("structured data includes the TechAlfa India website and organization", () => {
  const graph = createStructuredData(getSeoPage("/"))["@graph"];
  const organization = graph.find((entry) => entry["@type"] === "Organization");
  const website = graph.find((entry) => entry["@type"] === "WebSite");

  assert.equal(organization.name, "TechAlfa India");
  assert.equal(organization.url, SITE_URL);
  assert.equal(organization.contactPoint.email, "techalfa2026@gmail.com");
  assert.equal(website.name, "TechAlfa India");
  assert.equal(website.publisher["@id"], organization["@id"]);
});

test("sitemap lists every public SEO route and robots references the canonical sitemap", async () => {
  const sitemap = await readFile(resolve(projectRoot, "public", "sitemap.xml"), "utf8");
  const robots = await readFile(resolve(projectRoot, "public", "robots.txt"), "utf8");

  for (const page of SEO_PAGES) {
    assert.ok(sitemap.includes(`<loc>${canonicalUrlFor(page.path)}</loc>`), `Missing sitemap URL for ${page.path}`);
  }
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}sitemap.xml`));
  assert.ok(robots.includes("Disallow: /admin"));
});

test("unknown routes remain non-indexable and have no structured data", () => {
  const page = getSeoPage("/not-a-public-page");

  assert.equal(page.indexable, false);
  assert.equal(createStructuredData(page), null);
});
