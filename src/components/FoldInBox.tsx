import { useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import type { FoldInGag } from "../data/issues";
import { FoldInIllustration } from "./FoldInIllustration";

interface FoldInBoxProps {
  foldIn: FoldInGag;
}

export function FoldInBox({ foldIn }: FoldInBoxProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section
      aria-labelledby="fold-in-heading"
      className="ink-shadow-lg mt-8 border-[3px] border-[#181512] bg-[#fcf8ee] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-dashed border-[#181512] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-stamp inline-block -rotate-2 border-2 border-[#181512] bg-[#c92a2a] px-2.5 py-0.5 text-xs font-bold uppercase text-[#fcf8ee]">
            MAD-STYLE GAG
          </span>
          <h2 id="fold-in-heading" className="font-chunky text-xl uppercase text-[#181512] sm:text-2xl">
            {foldIn.title}
          </h2>
        </div>
        <span className="font-stamp text-xs font-bold uppercase text-[#181512]/70">
          ◀ FOLD A TO B ▶
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-news text-base font-bold leading-relaxed text-[#181512] sm:text-lg">
            {foldIn.setup}
          </p>
          <p className="font-stamp mt-1.5 text-xs text-[#181512]/75">{foldIn.clue}</p>
        </div>

        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          aria-expanded={revealed}
          className="no-print font-chunky ink-shadow-sm ink-btn inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 border-[3px] border-[#181512] bg-[#c92a2a] px-5 py-2.5 text-sm uppercase tracking-wide text-[#fcf8ee] hover:bg-[#a61e1e]"
        >
          {revealed ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Unfold Page
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Reveal the Punchline!
            </>
          )}
        </button>
      </div>

      {foldIn.illustration === "new-years-2027" && (
        <div className={revealed ? "hidden print:block" : "block"}>
          <FoldInIllustration />
        </div>
      )}

      {/* Punchline panel (always visible in print, interactive on screen) */}
      <div
        className={
          "mt-4 border-[3px] border-[#181512] bg-[#e6a817] p-4 " +
          (revealed ? "block" : "hidden print:block")
        }
      >
        <p className="font-chunky text-lg uppercase leading-snug text-[#181512] sm:text-xl">
          {foldIn.punchline}
        </p>
        <p className="font-stamp mt-2 text-[11px] font-bold uppercase text-[#181512]/80">
          {foldIn.footnote}
        </p>
      </div>
    </section>
  );
}
