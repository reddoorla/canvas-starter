// @vitest-environment node
//
// vite.config.ts hands the production origin to $lib/seo through `define`.
// The prerender tests mock $lib/seo and CI builds without URL, so nothing else
// notices if that define is dropped: robots.txt then names kit's placeholder.
import { describe, it, expect } from "vitest";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfigFromFile } from "vite";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function defineUnder(url: string | undefined) {
  const saved = process.env.URL;
  if (url === undefined) delete process.env.URL;
  else process.env.URL = url;
  try {
    const loaded = await loadConfigFromFile(
      { command: "build", mode: "production" },
      join(repoRoot, "vite.config.ts"),
      repoRoot,
    );
    if (!loaded) throw new Error("vite.config.ts did not load");
    return loaded.config.define ?? {};
  } finally {
    if (saved === undefined) delete process.env.URL;
    else process.env.URL = saved;
  }
}

describe("vite.config.ts build origin", () => {
  it("defines __REDDOOR_SITE_ORIGIN__ as the production URL when Netlify sets URL", async () => {
    const define = await defineUnder("https://www.example.com/");
    expect(define.__REDDOOR_SITE_ORIGIN__).toBe(JSON.stringify("https://www.example.com"));
  });

  it("defines it as null when URL is unset, so kit's placeholder stays in local builds", async () => {
    const define = await defineUnder(undefined);
    expect(define.__REDDOOR_SITE_ORIGIN__).toBe("null");
  });
});
