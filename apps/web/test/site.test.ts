/**
 * Content checks on the BUILT public website (run `npm run build:web` first).
 * Enforces SOT-01, SOT-10, SOT-11 and THREAT_MODEL §5.7 on what visitors actually receive.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pillars } from "@ncci/config";

const DIST = join(import.meta.dirname, "..", "dist");

function files(dir: string, ext: string[]): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p, ext) : ext.some((e) => p.endsWith(e)) ? [p] : [];
  });
}

describe("built public website", () => {
  it("has been built", () => {
    expect(existsSync(join(DIST, "index.html")), "Run `npm run build:web` before the site tests").toBe(true);
  });

  const html = existsSync(DIST) ? files(DIST, [".html"]).map((f) => ({ f, s: readFileSync(f, "utf8") })) : [];
  const assets = existsSync(DIST) ? files(DIST, [".html", ".css", ".js"]).map((f) => readFileSync(f, "utf8")).join("\n") : "";

  it("shows all four authoritative pillar names on the home page", () => {
    const home = html.find((h) => h.f.endsWith(join("dist", "index.html")))!;
    for (const p of pillars) expect(home.s).toContain(p.name.replace(/&/g, "&amp;"));
  });

  it("never uses superseded or prohibited wording", () => {
    for (const { f, s } of html) {
      expect(s, f).not.toMatch(/Protection &(amp;)? Sustainable Work/);
      expect(s, f).not.toMatch(/Republic of Uganda/);
      expect(s, f).not.toMatch(/ncci-uganda\.org/);
      expect(s, f).not.toMatch(/\bUGX\b/); // no prices on the public site
      expect(s, f).not.toMatch(/3 delivery days|36 hours/); // superseded fixed package model
    }
  });

  it("uses the canonical nccipartners.com domain", () => {
    const home = html.find((h) => h.f.endsWith(join("dist", "index.html")))!;
    expect(home.s).toContain('rel="canonical" href="https://nccipartners.com/"');
  });

  it("loads no third-party fonts, scripts or analytics", () => {
    expect(assets).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|googletagmanager|google-analytics/);
    for (const { f, s } of html) {
      const external = [...s.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)]
        .map((m) => m[1]!)
        .filter((u) => !u.startsWith("https://nccipartners.com"));
      expect(external, f).toEqual([]);
    }
  });

  it("renders no partner branding while none is authorised", () => {
    for (const { s } of html) expect(s).not.toContain('aria-label="Institutional partners"');
  });
});

describe("Netlify hosting (D-35)", () => {
  const ROOT = join(import.meta.dirname, "..", "..", "..");
  const toml = readFileSync(join(ROOT, "netlify.toml"), "utf8");
  const html = existsSync(DIST) ? files(DIST, [".html"]).map((f) => readFileSync(f, "utf8")) : [];

  it("publishes the website build from the repository root", () => {
    expect(toml).toMatch(/command = "npm run build:web"/);
    expect(toml).toMatch(/publish = "apps\/web\/dist"/);
  });

  it("serves a branded 404 page for pages still being prepared", () => {
    expect(existsSync(join(DIST, "404.html"))).toBe(true);
  });

  it("uses a same-origin Content-Security-Policy with no third-party hosts", () => {
    const csp = toml.match(/Content-Security-Policy = "([^"]+)"/)?.[1] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/https?:|unsafe-inline|unsafe-eval|\*/);
  });

  it("has no inline scripts, styles or event handlers that the CSP would block", () => {
    for (const s of html) {
      expect(s).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
      expect(s).not.toMatch(/<style[\s>]/);
      expect(s).not.toMatch(/\sstyle="/);
      expect(s).not.toMatch(/\son[a-z]+="/);
    }
  });
});

describe("brand governance rules (docs/BRAND.md §9, §10)", () => {
  const pages = existsSync(DIST)
    ? files(DIST, [".html"]).map((f) => ({ f: f.split("\\").join("/"), s: readFileSync(f, "utf8") }))
    : [];
  const page = (suffix: string) => pages.find((p) => p.f.endsWith(suffix))!;

  it("builds the pillar hub, the four pillar pages and the ecosystem page", () => {
    expect(page("dist/pillars/index.html")).toBeTruthy();
    for (const p of pillars) expect(page(`dist/pillars/${p.slug}/index.html`), p.slug).toBeTruthy();
    expect(page("dist/ecosystem/index.html")).toBeTruthy();
  });

  it("sets lang=\"en\" and exactly one h1 on every page", () => {
    for (const { f, s } of pages) {
      expect(s, f).toMatch(/<html lang="en"/);
      expect(s.match(/<h1[\s>]/g)?.length, f).toBe(1);
    }
  });

  it("states that NCCI is not a government department on the home page hero and in every footer", () => {
    expect(page("dist/index.html").s.split("<footer")[0]).toContain("NCCI is not a government department.");
    for (const { f, s } of pages) expect(s.split("<footer")[1] ?? "", f).toContain("NCCI is not a government department.");
  });

  it("keeps the no-advice and directory disclaimers in every footer", () => {
    for (const { f, s } of pages) {
      const footer = s.split("<footer")[1] ?? "";
      expect(footer, f).toContain("does not provide medical, psychological, legal or financial");
      expect(footer, f).toContain("are not an endorsement");
    }
  });

  it("repeats the anonymity safeguard wherever assessment is described", () => {
    for (const suffix of ["dist/index.html", "dist/ecosystem/index.html"]) {
      expect(page(suffix).s).toMatch(/anonymous/);
      expect(page(suffix).s).toMatch(/never used for disciplinary/);
    }
  });

  it("themes each pillar page with its own pillar number", () => {
    for (const p of pillars) {
      expect(page(`dist/pillars/${p.slug}/index.html`).s).toContain(`<body data-pillar="${p.number}"`);
    }
  });

  it("never gives a digital system card a pillar colour", () => {
    for (const { f, s } of pages) {
      for (const card of s.match(/<li[^>]*class="card card--system[^"]*"[^>]*>/g) ?? []) {
        expect(card, f).not.toContain("data-pillar");
      }
    }
  });

  it("marks the Knowledge Hub and Learning Academy as previews in the navigation", () => {
    const home = page("dist/index.html").s;
    expect(home).toMatch(/Knowledge Hub\s*<span class="chip chip--preview">Preview<\/span>/);
    expect(home).toMatch(/Learning Academy\s*<span class="chip chip--preview">Preview<\/span>/);
  });

  it("keeps only the style guide out of search results", () => {
    for (const { f, s } of pages) {
      const noindex = s.includes('name="robots" content="noindex');
      expect(noindex, f).toBe(f.endsWith("dist/styleguide/index.html"));
    }
  });

  it("uses the official NCCI logo, self-hosted and labelled with the full name, in header and footer", () => {
    for (const { f, s } of pages) {
      const logos = s.match(/<img[^>]*class="brand__logo[^"]*"[^>]*>/g) ?? [];
      expect(logos.length, f).toBe(2);
      for (const img of logos) {
        expect(img, f).toContain('alt="National Care for Caretakers Initiative"');
        expect(img, f).toMatch(/src="\/_astro\/logo\.[^"]+\.webp"/);
        expect(img, f).toMatch(/width="\d+" height="\d+"/);
      }
    }
  });

  it("publishes the Master Concept Note on the Resources page, self-hosted and unmodified (D-37)", async () => {
    const { programmeDocuments } = await import("../src/lib/resources.ts");
    const { createHash } = await import("node:crypto");
    const resources = page("dist/resources/index.html").s;
    expect(resources).toContain("No professional advice");
    for (const doc of programmeDocuments) {
      expect(resources).toContain(`href="${doc.href}"`);
      const file = join(DIST, ...doc.href.split("/").filter(Boolean));
      const bytes = readFileSync(file);
      expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
      expect(bytes.length).toBe(doc.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(doc.sha256);
      for (const n of doc.notices) expect(resources).toContain(n);
    }
    for (const { f, s } of pages) expect(s, f).not.toMatch(/imagekit\.io/);
  });

  it("shows no partners section or partner logos while no partner is authorised (D-34, D-38)", () => {
    for (const { f, s } of pages) {
      expect(s, f).not.toContain("partners-home");
      expect(s, f).not.toContain("Prepared in consultation with</");
      expect(s, f).not.toMatch(/_astro\/shhmu\./);
      expect(s, f).not.toContain("Local preview only");
    }
  });

  it("shows each pillar's lens and guiding question on the home page, the hub and its own page (D-40)", () => {
    const enc = (t: string) => t.replace(/&/g, "&amp;");
    for (const p of pillars) {
      for (const suffix of ["dist/index.html", "dist/pillars/index.html", `dist/pillars/${p.slug}/index.html`]) {
        const s = page(suffix).s;
        expect(s, `${suffix} ${p.code}`).toContain(p.guidingQuestion);
        expect(s, `${suffix} ${p.code}`).toContain(enc(p.focus));
        expect(s, `${suffix} ${p.code}`).toContain(p.lensAim);
      }
    }
  });

  it("never uses the word \"pilot\" on the website (D-39)", () => {
    for (const { f, s } of pages) expect(s.match(/pilot/gi), f).toBeNull();
    for (const f of files(DIST, [".css", ".js"])) expect(readFileSync(f, "utf8").match(/pilot/gi), f).toBeNull();
  });

  it("does not use the old \"NC\" monogram as the brand", () => {
    for (const { f, s } of pages) expect(s, f).not.toMatch(/>\s*NC\s*</);
  });
});
