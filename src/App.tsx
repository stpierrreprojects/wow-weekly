import { useState } from "react";
import { ISSUES, SECTIONS, getStoriesBySection, type SectionId } from "./data/issues";
import { Masthead } from "./components/Masthead";
import { StoryCard } from "./components/StoryCard";
import { FoldInBox } from "./components/FoldInBox";

type FilterValue = "all" | SectionId;

export function App() {
  const [activeIssueNumber, setActiveIssueNumber] = useState<number>(ISSUES[0].number);
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const activeIssue = ISSUES.find((i) => i.number === activeIssueNumber) ?? ISSUES[0];

  const visibleSections =
    activeFilter === "all" ? SECTIONS : SECTIONS.filter((s) => s.id === activeFilter);

  async function handleShare() {
    const shareData = {
      title: `W.O.W. Weekly — Issue #${activeIssue.number}`,
      text: "W.O.W. Weekly: Coastal NC's Finest Waste of Good Wi-Fi — Weird, Out of This World & Wacky local stories!",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareNotice("Shared!");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareNotice("Link copied!");
      } else {
        setShareNotice("Copy URL from address bar");
      }
    } catch {
      setShareNotice("Ready to share!");
    }

    window.setTimeout(() => setShareNotice(null), 2600);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="bg-newsprint-dots min-h-screen text-[#181512]">
      <Masthead
        issues={ISSUES}
        activeIssue={activeIssue}
        onSelectIssue={(num) => {
          setActiveIssueNumber(num);
          setActiveFilter("all");
        }}
        onShare={handleShare}
        onPrint={handlePrint}
        shareNotice={shareNotice}
      />

      {/* Sticky Column Filter / Quick-Jump Bar */}
      <nav
        aria-label="Filter newspaper sections"
        className="no-print sticky top-0 z-20 border-b-[3px] border-[#181512] bg-[#f4ecd8]/95 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-3 py-2.5 sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              aria-pressed={activeFilter === "all"}
              className={
                "font-chunky ink-btn min-h-[44px] cursor-pointer border-2 border-[#181512] px-3.5 py-2 text-xs uppercase tracking-wide sm:text-sm " +
                (activeFilter === "all"
                  ? "ink-shadow-sm bg-[#181512] text-[#e6a817]"
                  : "bg-[#fcf8ee] text-[#181512] hover:bg-[#e6a817]")
              }
            >
              All Sections ({activeIssue.stories.length})
            </button>

            {SECTIONS.map((sec) => {
              const count = getStoriesBySection(activeIssue, sec.id).length;
              const selected = activeFilter === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveFilter(sec.id)}
                  aria-pressed={selected}
                  className={
                    "font-chunky ink-btn min-h-[44px] cursor-pointer border-2 border-[#181512] px-3.5 py-2 text-xs uppercase tracking-wide sm:text-sm " +
                    (selected
                      ? `ink-shadow-sm ${sec.accentBg} ${sec.accentText}`
                      : "bg-[#fcf8ee] text-[#181512] hover:bg-[#e8ddc2]")
                  }
                >
                  {sec.shortTitle} ({count})
                </button>
              );
            })}
          </div>

          <span className="font-stamp hidden text-xs font-bold uppercase text-[#181512]/75 lg:inline">
            CLICK ANY STORY LINK FOR THE REAL LOCAL ARTICLE ↗
          </span>
        </div>
      </nav>

      {/* Main Broadsheet Grid */}
      <main className="mx-auto max-w-7xl px-3 py-6 sm:px-5 sm:py-8">
        <div
          className={
            activeFilter === "all"
              ? "print-grid-3 grid grid-cols-1 gap-7 lg:grid-cols-3 lg:gap-6"
              : "grid grid-cols-1 gap-6"
          }
        >
          {visibleSections.map((section) => {
            const stories = getStoriesBySection(activeIssue, section.id);
            return (
              <section
                key={section.id}
                aria-labelledby={`section-heading-${section.id}`}
                className="flex flex-col"
              >
                {/* Bold Stamped Comic Section Header */}
                <div className="ink-shadow mb-4 border-[3px] border-[#181512] bg-[#fcf8ee]">
                  <div
                    className={
                      "flex items-center justify-between gap-2 border-b-[3px] border-[#181512] px-3.5 py-2.5 " +
                      section.accentBg +
                      " " +
                      section.accentText
                    }
                  >
                    <h2
                      id={`section-heading-${section.id}`}
                      className="font-comic text-3xl leading-none tracking-wider"
                    >
                      {section.title}
                    </h2>
                    <span className="font-stamp -rotate-2 border-2 border-[#181512] bg-[#fcf8ee] px-2 py-0.5 text-[10px] font-bold uppercase text-[#181512]">
                      {section.stamp}
                    </span>
                  </div>
                  <p className="halftone-band font-stamp px-3.5 py-2 text-[11px] font-bold uppercase leading-snug text-[#181512]">
                    {section.tagline}
                  </p>
                </div>

                {/* Stories Stack (or 3-col grid when filtered to a single section on desktop) */}
                <div
                  className={
                    activeFilter === "all"
                      ? "flex flex-1 flex-col gap-5"
                      : "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                  }
                >
                  {stories.map((story) => (
                    <StoryCard key={story.id} story={story} section={section} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Interactive Back-Page Fold-In */}
        <FoldInBox key={activeIssue.number} foldIn={activeIssue.foldIn} />
      </main>

      {/* Standalone Retro Tabloid Footer (Zero EGS branding) */}
      <footer className="mt-8 border-t-4 border-[#181512] bg-[#181512] px-4 py-6 text-[#f4ecd8]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-chunky text-base uppercase tracking-wide text-[#e6a817]">
              W.O.W. WEEKLY · COASTAL NC&apos;S FINEST WASTE OF GOOD WI-FI
            </p>
            <p className="font-stamp mt-1 text-xs text-[#f4ecd8]/80">
              100% independent local comedy rag. Every story links straight to the real Coastal NC
              news source.
            </p>
          </div>
          <div className="font-stamp border-2 border-[#e6a817] px-3 py-1.5 text-[11px] font-bold uppercase text-[#e6a817]">
            ISSUE #{activeIssue.number} · {activeIssue.dateLabel}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
