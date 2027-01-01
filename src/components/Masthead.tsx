import { Printer, Share2, Newspaper } from "lucide-react";
import type { Issue } from "../data/issues";
import { InstallButton } from "./InstallButton";
import { NotifyButton } from "./NotifyButton";

interface MastheadProps {
  issues: Issue[];
  activeIssue: Issue;
  onSelectIssue: (issueNumber: number) => void;
  onShare: () => void;
  onPrint: () => void;
  shareNotice: string | null;
  openedIssues: number[];
}

export function Masthead({
  issues,
  activeIssue,
  onSelectIssue,
  onShare,
  onPrint,
  shareNotice,
  openedIssues,
}: MastheadProps) {
  return (
    <header className="border-b-4 border-[#181512] bg-[#f4ecd8]">
      {/* Top utility strip: Issue Archive + Share / Print */}
      <div className="no-print relative z-30 border-b-2 border-[#181512] bg-[#181512] text-[#fcf8ee]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-stamp inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#e6a817]">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              Issue Archive:
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select Issue">
              {issues.map((issue) => {
                const selected = issue.number === activeIssue.number;
                return (
                  <button
                    key={issue.number}
                    type="button"
                    onClick={() => onSelectIssue(issue.number)}
                    aria-pressed={selected}
                    className={
                      "font-stamp min-h-[36px] cursor-pointer border-2 px-2.5 py-1 text-xs font-bold uppercase transition " +
                      (selected
                        ? "border-[#e6a817] bg-[#e6a817] text-[#181512]"
                        : "border-[#fcf8ee]/40 bg-transparent text-[#fcf8ee] hover:border-[#e6a817]")
                    }
                  >
                    #{issue.number} · {issue.dateLabel}
                    {!openedIssues.includes(issue.number) && issue.number !== activeIssue.number && (
                      <span className="ml-1 inline-block -rotate-3 border border-[#181512] bg-[#c92a2a] px-1 text-[10px] text-[#fcf8ee]">
                        NEW
                      </span>
                    )}
                  </button>
                );
              })}
              <span className="font-stamp hidden text-[11px] text-[#fcf8ee]/70 sm:inline">
                (New issues drop weekly!)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <InstallButton />
            <NotifyButton />
            {shareNotice && (
              <span
                role="status"
                className="font-stamp border border-[#e6a817] bg-[#e6a817]/20 px-2 py-1 text-[11px] font-bold text-[#e6a817]"
              >
                {shareNotice}
              </span>
            )}
            <button
              type="button"
              onClick={onShare}
              className="font-stamp inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-2 border-[#fcf8ee] bg-[#c92a2a] px-3 py-1.5 text-xs font-bold uppercase text-[#fcf8ee] hover:bg-[#a61e1e]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="font-stamp inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-2 border-[#fcf8ee] bg-[#fcf8ee] px-3 py-1.5 text-xs font-bold uppercase text-[#181512] hover:bg-[#e6a817]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main Vintage Tabloid Masthead */}
      <div className="mx-auto max-w-7xl px-3 pb-4 pt-4 sm:px-5 sm:pt-5">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[190px_1fr_190px] lg:grid-cols-[210px_1fr_210px]">
          {/* Left Ear Box */}
          <div className="ink-shadow-sm hidden border-[3px] border-[#181512] bg-[#e6a817] px-3 py-2.5 text-center md:block">
            <div className="font-chunky text-sm uppercase leading-tight text-[#181512]">
              PRICE: CHEAP
            </div>
            <div className="font-stamp mt-0.5 text-xs font-bold text-[#c92a2a]">
              (100% FREE!)
            </div>
            <div className="font-stamp mt-1 border-t-2 border-dashed border-[#181512] pt-1 text-[10px] font-bold uppercase text-[#181512]">
              NO REFUNDS · NO SHAME
            </div>
          </div>

          {/* Center Chunky 1980s SVG Block-Letter Nameplate */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-[680px]">
              <svg
                viewBox="0 0 860 148"
                className="h-auto w-full"
                role="img"
                aria-label="W.O.W. Weekly"
              >
                {/* Retro starburst behind W.O.W. */}
                <polygon
                  points="146,12 160,36 188,24 182,52 212,56 190,76 208,100 178,100 180,130 152,116 134,140 124,112 94,122 104,94 76,82 102,64 86,38 116,42 124,14 140,34"
                  fill="#e6a817"
                  stroke="#181512"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Deep 3D comic block shadow */}
                <text
                  x="438"
                  y="116"
                  textAnchor="middle"
                  fontFamily="'Archivo Black', Impact, 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="94"
                  letterSpacing="2"
                  fill="#181512"
                  stroke="#181512"
                  strokeWidth="12"
                  strokeLinejoin="round"
                >
                  W.O.W. WEEKLY
                </text>
                {/* Mid mustard bevel layer */}
                <text
                  x="434"
                  y="111"
                  textAnchor="middle"
                  fontFamily="'Archivo Black', Impact, 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="94"
                  letterSpacing="2"
                  fill="#e6a817"
                  stroke="#181512"
                  strokeWidth="9"
                  strokeLinejoin="round"
                >
                  W.O.W. WEEKLY
                </text>
                {/* Top chunky crimson face */}
                <text
                  x="430"
                  y="106"
                  textAnchor="middle"
                  fontFamily="'Archivo Black', Impact, 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="94"
                  letterSpacing="2"
                  fill="#c92a2a"
                  stroke="#181512"
                  strokeWidth="5.5"
                  strokeLinejoin="round"
                >
                  W.O.W. WEEKLY
                </text>
              </svg>
            </div>
            <h1 className="sr-only">W.O.W. Weekly — Coastal NC&apos;s Finest Waste of Good Wi-Fi</h1>
          </div>

          {/* Right Ear Box */}
          <div className="ink-shadow-sm hidden border-[3px] border-[#181512] bg-[#fcf8ee] px-3 py-2.5 text-center md:block">
            <div className="font-chunky text-sm uppercase leading-tight text-[#181512]">
              ISSUE #{activeIssue.number}
            </div>
            <div className="font-stamp mt-0.5 text-xs font-bold text-[#0b7285]">
              {activeIssue.dateLabel}
            </div>
            <div className="font-stamp mt-1 border-t-2 border-dashed border-[#181512] pt-1 text-[10px] font-bold uppercase text-[#181512]">
              {activeIssue.editionLabel}
            </div>
          </div>
        </div>

        {/* Mobile compact ear strip */}
        <div className="mt-2 flex items-center justify-between gap-2 border-y-2 border-[#181512] bg-[#fcf8ee] px-2.5 py-1.5 text-[11px] font-bold uppercase md:hidden">
          <span className="font-stamp text-[#c92a2a]">{activeIssue.priceTag}</span>
          <span className="font-stamp text-[#181512]">
            ISSUE #{activeIssue.number} · {activeIssue.dateLabel}
          </span>
        </div>

        {/* Subtitle Banner */}
        <div className="ink-shadow-sm mt-3 border-[3px] border-[#181512] bg-[#181512] px-3 py-2 text-center">
          <p className="font-chunky text-sm uppercase tracking-wide text-[#e6a817] sm:text-lg md:text-xl">
            &ldquo;COASTAL NC&apos;S FINEST WASTE OF GOOD WI-FI&rdquo;
          </p>
        </div>

        {/* Motto Strip */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-y-2 border-[#181512] py-1.5 text-center sm:text-left">
          <p className="font-stamp mx-auto text-[11px] font-bold uppercase tracking-wide text-[#181512] sm:mx-0 sm:text-xs">
            {activeIssue.motto}
          </p>
          <span className="font-stamp mx-auto text-[11px] font-bold uppercase text-[#c92a2a] sm:mx-0">
            ★ 100% REAL COASTAL NC STORIES ★
          </span>
        </div>
      </div>
    </header>
  );
}
