import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../App";
import { Masthead } from "../components/Masthead";
import { FoldInBox } from "../components/FoldInBox";
import { ISSUES, getArchive } from "./issues";

const noop = () => {};

describe("issue rendering", () => {
  it("renders the newest issue first and offers archived issues", () => {
    const html = renderToStaticMarkup(createElement(App));
    expect(html).toContain("ISSUE #2");
    expect(html).toContain("JAN 1, 2027");
    expect(html).toContain("SEEN ON WECT / NEIGHBORS TO THE NORTH");
    expect(html).toContain("BACK ISSUES ARCHIVE");
    expect(html.indexOf("Sleeping Teen")).toBeLessThan(html.indexOf("Cape Hatteras Lighthouse Goes Topless"));
    expect((html.match(/<article/g) ?? []).length).toBe(10);
    expect(html).toContain("Issue #1 · DEC 28, 2026");
  });

  it("renders the correct masthead and fold-in for current and archived issues", () => {
    for (const issue of [ISSUES[0], ...getArchive()]) {
      const masthead = renderToStaticMarkup(
        createElement(Masthead, {
          issues: ISSUES,
          activeIssue: issue,
          onSelectIssue: noop,
          onShare: noop,
          onPrint: noop,
          shareNotice: null,
          openedIssues: [1, 2],
        })
      );
      expect(masthead).toContain("ISSUE #" + issue.number);
      expect(masthead).toContain(issue.dateLabel);
      const fold = renderToStaticMarkup(createElement(FoldInBox, { foldIn: issue.foldIn }));
      expect(fold).toContain(issue.foldIn.punchline.split(" ").slice(0, 2).join(" "));
      expect(fold.includes('data-testid="fold-in-illustration"')).toBe(issue.number === 2);
    }
  });
});
