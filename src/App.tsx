import { useEffect, useRef, useState } from "react";
import { BONUS_SECTION, ISSUES, SECTIONS, getArchive, getStoriesBySection, type SectionId } from "./data/issues";
import { Masthead } from "./components/Masthead";
import { StoryCard } from "./components/StoryCard";
import { FoldInBox } from "./components/FoldInBox";
import { UpdateBanner } from "./components/UpdateBanner";
import { NotifyButton } from "./components/NotifyButton";
import { markIssueOpened, readOpenedIssues, readWaitingIssueNumber } from "./lib/notifications";

type FilterValue = "all" | SectionId;

export function App() {
  const [activeIssueNumber, setActiveIssueNumber] = useState<number>(ISSUES[0].number);
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const [waitingIssueNumber, setWaitingIssueNumber] = useState<number | null>(null);
  const [openedIssues, setOpenedIssues] = useState<number[]>(() => readOpenedIssues());
  const waitingWorker = useRef<ServiceWorker | null>(null);
  const reloadOnControllerChange = useRef(false);

  const activeIssue = ISSUES.find((i) => i.number === activeIssueNumber) ?? ISSUES[0];

  useEffect(() => {
    setOpenedIssues(markIssueOpened(activeIssue.number));
  }, [activeIssue.number]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let cancelled = false;

    async function noteWaiting(worker: ServiceWorker | null) {
      if (!worker || !navigator.serviceWorker.controller) return;
      waitingWorker.current = worker;
      const issueNumber = await readWaitingIssueNumber();
      if (!cancelled) {
        setWaitingIssueNumber(issueNumber);
        setUpdateReady(true);
      }
    }

    function watch(reg: ServiceWorkerRegistration) {
      if (reg.waiting) void noteWaiting(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed") void noteWaiting(reg.waiting ?? installing);
        });
      });
    }

    navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg) watch(reg);
    });
    const onController = () => {
      if (reloadOnControllerChange.current) window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onController);
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      navigator.serviceWorker.getRegistration().then((reg) => reg?.update().catch(() => {}));
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("controllerchange", onController);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    const title = `W.O.W. Weekly — Issue #${activeIssue.number} — Coastal NC's Finest Waste of Good Wi-Fi`;
    document.title = title;
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", title);
    const description = `Issue #${activeIssue.number}: Weird, Out of This World & Wacky local stories from Wilmington, Topsail, Outer Banks, and Coastal NC.`;
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
  }, [activeIssue]);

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

  function selectIssue(num: number) {
    setActiveIssueNumber(num);
    setActiveFilter("all");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const bonusStories = activeFilter === "all" ? getStoriesBySection(activeIssue, "bonus") : [];
  const archive = getArchive();

  function handlePrint() {
    window.print();
  }

  function applyUpdate() {
    const worker = waitingWorker.current;
    reloadOnControllerChange.current = true;
    if (worker) worker.postMessage({ type: "SKIP_WAITING" });
    else window.location.reload();
  }

  return (
    <div className="bg-newsprint-dots min-h-screen text-[#181512]">
      {updateReady && (
        <UpdateBanner
          issueNumber={waitingIssueNumber}
          currentIssueNumber={ISSUES[0].number}
          onRead={applyUpdate}
        />
      )}
      <Masthead
        issues={ISSUES}
        activeIssue={activeIssue}
        onSelectIssue={selectIssue}
        onShare={handleShare}
        onPrint={handlePrint}
        shareNotice={shareNotice}
        openedIssues={openedIssues}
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
        {activeIssue.number !== ISSUES[0].number && (
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-[3px] border-[#181512] bg-[#fcf8ee] p-3">
            <p className="font-stamp text-xs font-bold uppercase">
              From the archive: Issue #{activeIssue.number} · {activeIssue.dateLabel}
            </p>
            <button
              type="button"
              onClick={() => selectIssue(ISSUES[0].number)}
              className="font-stamp ink-btn min-h-[44px] cursor-pointer border-2 border-[#181512] bg-[#e6a817] px-3 py-2 text-xs font-bold uppercase"
            >
              Back to current Issue #{ISSUES[0].number}
            </button>
          </div>
        )}

        {bonusStories.length > 0 && (
          <section aria-labelledby="section-heading-bonus" className="mb-7">
            <div className="ink-shadow mb-4 flex flex-wrap items-center justify-between gap-2 border-[3px] border-[#181512] bg-[#181512] px-3.5 py-2.5 text-[#e6a817]">
              <h2 id="section-heading-bonus" className="font-comic text-2xl leading-none tracking-wider sm:text-3xl">
                {BONUS_SECTION.title}
              </h2>
              <span className="font-stamp -rotate-2 border-2 border-[#181512] bg-[#fcf8ee] px-2 py-0.5 text-[10px] font-bold uppercase text-[#181512]">
                {BONUS_SECTION.stamp}
              </span>
            </div>
            <div className="flex flex-col gap-5">
              {bonusStories.map((story) => (
                <StoryCard key={story.id} story={story} section={BONUS_SECTION} />
              ))}
            </div>
          </section>
        )}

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
        <NotifyButton />

        {archive.length > 0 && (
          <section aria-labelledby="archive-heading" className="no-print ink-shadow mt-8 border-[3px] border-[#181512] bg-[#fcf8ee] p-4 sm:p-5">
            <h2 id="archive-heading" className="font-comic text-3xl leading-none tracking-wider">
              BACK ISSUES ARCHIVE
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {archive.map((issue) => (
                <button
                  key={issue.number}
                  type="button"
                  onClick={() => selectIssue(issue.number)}
                  aria-pressed={activeIssue.number === issue.number}
                  className="ink-shadow-sm ink-btn cursor-pointer border-2 border-[#181512] bg-[#f4ecd8] p-3 text-left hover:bg-[#e6a817]"
                >
                  <span className="font-chunky block text-sm uppercase">
                    Issue #{issue.number} · {issue.dateLabel}
                    {!openedIssues.includes(issue.number) && (
                      <span className="ml-2 inline-block -rotate-3 border border-[#181512] bg-[#c92a2a] px-1 text-[10px] text-[#fcf8ee]">
                        NEW
                      </span>
                    )}
                  </span>
                  <span className="font-news mt-1 block text-sm">{issue.stories[0]?.headline}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Standalone Retro Tabloid Footer (Zero EGS branding) */}
      <footer className="mt-8 border-t-4 border-[#181512] bg-[#181512] px-4 py-6 text-[#f4ecd8]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-chunky text-base uppercase tracking-wide text-[#e6a817]">
              W.O.W. WEEKLY · COASTAL NC&apos;S FINEST WASTE OF GOOD WI-FI
            </p>
            <p className="font-stamp mt-1 text-xs text-[#f4ecd8]/80">
              100% independent local comedy rag. Every story links straight to the real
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
