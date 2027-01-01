import { expect, test } from "vitest";
import {
  normalizeWallOfLoveSettings,
  isWallOfLovePristine,
} from "./wall-of-love-settings";

test("uses list defaults when there is no saved theme", () => {
  expect(normalizeWallOfLoveSettings(null)).toStrictEqual({
    style: "list",
    styleOptions: { columns: "3", showRating: "true" },
    headline: undefined,
    subtitle: undefined,
    hideBranding: false,
  });
});

test("turns the legacy vertical marquee into a list and drops dead keys", () => {
  expect(
    normalizeWallOfLoveSettings({
      wallOfLove: {
        style: "infiniteScrollVertical",
        styleOptions: {
          columns: "2",
          gap: "relaxed",
          cardVariant: "dark",
          showDate: "true",
        },
      },
    }),
  ).toStrictEqual({
    style: "list",
    styleOptions: { columns: "2", showRating: "true" },
    headline: undefined,
    subtitle: undefined,
    hideBranding: false,
  });
});

test("falls back to the layout default for out-of-range counts", () => {
  expect(
    normalizeWallOfLoveSettings({
      wallOfLove: { style: "carousel", styleOptions: { columns: "9" } },
    }).styleOptions,
  ).toStrictEqual({ columns: "2", showRating: "true" });
});

test("keeps rows, not columns, for the marquee", () => {
  expect(
    normalizeWallOfLoveSettings({
      wallOfLove: {
        style: "infiniteScrollHorizontal",
        styleOptions: { rows: "2", showRating: "false" },
      },
    }).styleOptions,
  ).toStrictEqual({ rows: "2", showRating: "false" });
});

test("keeps the headline, subtitle and branding fields", () => {
  expect(
    normalizeWallOfLoveSettings({
      wallOfLove: {
        style: "list",
        headline: "Loved by our users",
        subtitle: "See for yourself",
        hideBranding: true,
      },
    }),
  ).toStrictEqual({
    style: "list",
    styleOptions: { columns: "3", showRating: "true" },
    headline: "Loved by our users",
    subtitle: "See for yourself",
    hideBranding: true,
  });
});

test("detects unsaved changes", () => {
  const saved = normalizeWallOfLoveSettings(null);
  expect(isWallOfLovePristine(saved, saved)).toBe(true);
  expect(isWallOfLovePristine({ ...saved, headline: "New" }, saved)).toBe(
    false,
  );
  expect(
    isWallOfLovePristine(
      {
        ...saved,
        styleOptions: { ...saved.styleOptions, showRating: "false" },
      },
      saved,
    ),
  ).toBe(false);
});
