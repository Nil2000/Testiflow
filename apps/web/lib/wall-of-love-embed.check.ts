/** Runnable check for wall-of-love-embed.ts. Run with: bun apps/web/lib/wall-of-love-embed.check.ts */
import assert from "node:assert";
import { buildWallEmbedCode, parseWallEmbedTheme } from "./wall-of-love-embed";

assert.equal(parseWallEmbedTheme("dark"), "dark");
assert.equal(parseWallEmbedTheme(undefined), "auto");
assert.equal(parseWallEmbedTheme(["light", "dark"]), "auto");

const origin = "https://example.com";
const code = buildWallEmbedCode({ origin, spaceName: "acme", theme: "light" });
assert.ok(code.includes('src="https://example.com/embed/wall/acme?theme=light"'));
assert.ok(code.includes('<script async src="https://example.com/embed-wall.js">'));

// "auto" is the route's default, so it stays out of the URL.
assert.ok(
  buildWallEmbedCode({ origin, spaceName: "acme", theme: "auto" }).includes(
    'src="https://example.com/embed/wall/acme"',
  ),
);

// Space names are free text and must not break out of the attributes.
const hostile = buildWallEmbedCode({
  origin,
  spaceName: 'a "b" <c>/d',
  theme: "auto",
});
assert.ok(hostile.includes("/embed/wall/a%20%22b%22%20%3Cc%3E%2Fd"));
assert.ok(hostile.includes("Testimonials for a &quot;b&quot; &lt;c&gt;/d"));

console.log("wall-of-love-embed checks passed");
