import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import os from "node:os";

describe("service worker offline navigation", () => {
  it("unwraps redirected fallback responses and serves the root page if needed", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wow-sw-"));
    try {
      fs.mkdirSync(path.join(tmp, "dist"));
      fs.writeFileSync(path.join(tmp, "dist", "index.html"), "<html>current issue</html>");
      execFileSync(process.execPath, [path.resolve("pwa/generate-sw.mjs")], { cwd: tmp, stdio: "pipe" });
      const source = fs.readFileSync(path.join(tmp, "dist", "sw.js"), "utf8");
      const handlers: Record<string, (event: unknown) => void> = {};
      const redirected = new Response("<html>redirected fallback</html>", {
        headers: { "content-type": "text/html" },
      });
      Object.defineProperty(redirected, "redirected", { value: true });
      const entries = new Map<string, Response>([["/index.html", redirected]]);
      const cache = {
        match: async (key: string) => entries.get(key),
        put: async () => {},
      };
      const context = {
        URL,
        Response,
        self: {
          location: { origin: "https://wow.example" },
          addEventListener: (name: string, fn: (event: unknown) => void) => {
            handlers[name] = fn;
          },
        },
        caches: {
          open: async () => cache,
          match: async (key: string) => entries.get(key),
        },
        fetch: async () => {
          throw new Error("offline");
        },
      };
      vm.runInNewContext(source, context);
      const navigate = async () => {
        let result: Promise<Response> | undefined;
        handlers.fetch({
          request: { method: "GET", mode: "navigate", url: "https://wow.example/" },
          respondWith: (promise: Promise<Response>) => {
            result = promise;
          },
        });
        return await result!;
      };

      const fallback = await navigate();
      expect(fallback.redirected).toBe(false);
      expect(await fallback.text()).toBe("<html>redirected fallback</html>");

      entries.set("/", new Response("<html>current issue</html>"));
      entries.delete("/index.html");
      const root = await navigate();
      expect(root.redirected).toBe(false);
      expect(await root.text()).toBe("<html>current issue</html>");
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
