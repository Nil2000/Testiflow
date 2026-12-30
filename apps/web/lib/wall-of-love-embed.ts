/** Pure helpers for the Wall of Love embed. No framework imports. */

export const WALL_EMBED_THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "auto", label: "Match visitor's device" },
] as const;

export type WallEmbedTheme = (typeof WALL_EMBED_THEMES)[number]["value"];

/** Message types shared with `public/embed-wall.js`. Published snippets depend on them. */
export const WALL_EMBED_HEIGHT_MESSAGE = "testiflow:wall-height";
export const WALL_EMBED_PING_MESSAGE = "testiflow:wall-ping";

export function parseWallEmbedTheme(value: unknown): WallEmbedTheme {
  return value === "light" || value === "dark" ? value : "auto";
}

function escapeAttribute(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** The fixed height is what sites that strip scripts fall back to; the wall then scrolls. */
export function buildWallEmbedCode({
  origin,
  spaceName,
  theme,
}: {
  origin: string;
  spaceName: string;
  theme: WallEmbedTheme;
}) {
  const query = theme === "auto" ? "" : `?theme=${theme}`;
  const src = `${origin}/embed/wall/${encodeURIComponent(spaceName)}${query}`;

  return `<iframe
  src="${escapeAttribute(src)}"
  data-testiflow-wall
  width="100%"
  height="600"
  style="border: none;"
  loading="lazy"
  allow="fullscreen"
  title="${escapeAttribute(`Testimonials for ${spaceName}`)}">
</iframe>
<script async src="${escapeAttribute(origin)}/embed-wall.js"></script>`;
}
