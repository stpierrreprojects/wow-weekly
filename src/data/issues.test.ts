import { describe, expect, it } from "vitest";
import { ISSUES, SECTIONS, filterStories, getStoriesBySection } from "./issues";

describe("W.O.W. Weekly issues dataset", () => {
  it("contains at least one issue with unique issue numbers", () => {
    expect(ISSUES.length).toBeGreaterThan(0);
    const numbers = ISSUES.map((i) => i.number);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("populates all three columns (weird, wacky, out-of-this-world) in every issue", () => {
    for (const issue of ISSUES) {
      for (const section of SECTIONS) {
        const stories = getStoriesBySection(issue, section.id);
        expect(stories.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("validates every story has required fields, unique IDs, and live https URLs", () => {
    const seenIds = new Set<string>();
    for (const issue of ISSUES) {
      for (const story of issue.stories) {
        expect(seenIds.has(story.id)).toBe(false);
        seenIds.add(story.id);

        expect(story.headline.trim().length).toBeGreaterThan(10);
        expect(story.summary.trim().length).toBeGreaterThan(40);
        expect(story.editorsNote.trim().length).toBeGreaterThan(10);
        expect(story.location.trim().length).toBeGreaterThan(3);
        expect(story.date.trim().length).toBeGreaterThan(3);
        expect(story.sourceName.trim().length).toBeGreaterThan(1);
        expect(story.sourceUrl.startsWith("https://")).toBe(true);
        expect(() => new URL(story.sourceUrl)).not.toThrow();
      }
    }
  });

  it("validates every issue has a complete back-page Fold-In gag", () => {
    for (const issue of ISSUES) {
      expect(issue.foldIn.setup.trim().length).toBeGreaterThan(10);
      expect(issue.foldIn.punchline.trim().length).toBeGreaterThan(10);
    }
  });

  it("filters stories accurately by section or all", () => {
    const issue1 = ISSUES[0];
    expect(filterStories(issue1, "all").length).toBe(issue1.stories.length);
    expect(filterStories(issue1, "weird").every((s) => s.section === "weird")).toBe(true);
    expect(filterStories(issue1, "wacky").every((s) => s.section === "wacky")).toBe(true);
    expect(
      filterStories(issue1, "out-of-this-world").every((s) => s.section === "out-of-this-world")
    ).toBe(true);
  });
});
