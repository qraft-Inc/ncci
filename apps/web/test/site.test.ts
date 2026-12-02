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
