import { describe, expect, it } from "vitest";
import { ISSUES, SECTIONS, filterStories, getArchive, getStoriesBySection } from "./issues";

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
        // Preserve the exact WECT link supplied for the Issue #2 bonus story.
        if (story.id === "issue-2-bonus-tree") {
          expect(story.sourceUrl).toBe(
            "http://www.wect.com/2026/12/29/sleeping-teen-wakes-tree-crashing-onto-his-bed-missing-his-face-by-an-inch-or-two/"
          );
        } else {
          expect(story.sourceUrl.startsWith("https://")).toBe(true);
        }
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
    const issue1 = ISSUES.find((issue) => issue.number === 1)!;
    expect(filterStories(issue1, "all").length).toBe(issue1.stories.length);
    expect(filterStories(issue1, "weird").every((s) => s.section === "weird")).toBe(true);
    expect(filterStories(issue1, "wacky").every((s) => s.section === "wacky")).toBe(true);
    expect(
      filterStories(issue1, "out-of-this-world").every((s) => s.section === "out-of-this-world")
    ).toBe(true);
  });
});

describe("current issue and archive", () => {
  it("makes Issue #2, dated January 1, 2027, the default issue", () => {
    expect(ISSUES[0].number).toBe(2);
    expect(ISSUES[0].dateLabel).toBe("JAN 1, 2027");
    expect(ISSUES.map((issue) => issue.number)).toEqual([2, 1]);
  });

  it("keeps all ten approved stories, with the WECT bonus first", () => {
    const current = ISSUES[0];
    expect(current.stories).toHaveLength(10);
    expect(current.stories[0].section).toBe("bonus");
    expect(current.stories[0].kicker).toBe("NOR'EASTER NEAR-MISS");
    expect(current.stories.map((story) => story.kicker)).toEqual([
      "NOR'EASTER NEAR-MISS",
      "SCANDAL ON THE SKYLINE",
      "CANDY-COATED RESCUE",
      "NO YACHTS WERE HARMED",
      "LOW TIDE, HIGH DRAMA",
      "NO BOOM, JUST VROOM",
      "RESOLUTION: HYPOTHERMIA",
      "WEIRD SCIENCE",
      "CLOSE ENCOUNTERS OF THE PRAYERFUL KIND",
      "SPACE JUNK JAMBOREE",
    ]);
    for (const section of SECTIONS) {
      expect(getStoriesBySection(current, section.id)).toHaveLength(3);
    }
    const plunge = current.stories.find((story) => story.id === "issue-2-wacky-plunge");
    expect(plunge?.summary).toContain("is set for New Year's Day");
  });

  it("archives Issue #1 with all of its original stories intact", () => {
    const archive = getArchive();
    expect(archive.map((issue) => issue.number)).toEqual([1]);
    expect(archive[0].dateLabel).toBe("DEC 28, 2026");
    expect(archive[0].stories).toHaveLength(9);
    expect(archive[0].stories[0].id).toBe("issue-1-weird-magnus");
    expect(archive.some((issue) => issue.number === ISSUES[0].number)).toBe(false);
    expect(getArchive([...ISSUES].reverse()).map((issue) => issue.number)).toEqual([1]);
  });

  it("gives each issue its own back-page Fold-In", () => {
    expect(new Set(ISSUES.map((issue) => issue.foldIn.punchline)).size).toBe(ISSUES.length);
    expect(ISSUES[0].foldIn.setup).toContain("What will Coastal NC's biggest New Year's resolution be in 2027?");
    expect(ISSUES[0].foldIn.punchline).toBe("KEEP NC 12 OPEN.");
    expect(ISSUES[0].foldIn.illustration).toBe("new-years-2027");
    expect(getArchive()[0].foldIn.punchline).toContain("ALL THREE WILL SWALLOW YOUR KAYAK");
    expect(getArchive()[0].foldIn.illustration).toBeUndefined();
  });

  it("contains no EGS branding", () => {
    expect(JSON.stringify(ISSUES)).not.toMatch(/\bEGS\b|essential gas services/i);
  });
});
