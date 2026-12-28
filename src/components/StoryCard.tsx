import { ExternalLink, MapPin } from "lucide-react";
import type { SectionMeta, Story } from "../data/issues";

interface StoryCardProps {
  story: Story;
  section: SectionMeta;
}

export function StoryCard({ story, section }: StoryCardProps) {
  return (
    <article className="ink-shadow flex flex-col justify-between border-[3px] border-[#181512] bg-[#fcf8ee] p-4">
      <div>
        {/* Kicker + Date Stamp */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-[#181512] pb-2">
          <span
            className={
              "font-stamp inline-block border-2 border-[#181512] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider " +
              section.badgeBg
            }
          >
            {story.kicker}
          </span>
          <span className="font-stamp text-[11px] font-bold uppercase text-[#181512]/80">
            {story.date}
          </span>
        </div>

        {/* Headline */}
        <h3 className="font-chunky text-lg leading-snug text-[#181512] sm:text-[19px]">
          {story.headline}
        </h3>

        {/* Location Dateline */}
        <p className="font-stamp mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#0b7285]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {story.location}
        </p>

        {/* Newsprint Body */}
        <p className="font-news mt-2.5 text-[14px] leading-relaxed text-[#181512]">
          {story.summary}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {/* Cheeky MAD-style Editor's Note */}
        <div className="border-2 border-dashed border-[#181512] bg-[#f4ecd8] px-3 py-2">
          <p className="font-news text-[13px] italic leading-snug text-[#181512]">
            <span className="font-stamp mr-1.5 not-italic font-bold uppercase text-[#c92a2a]">
              Editor&apos;s Note:
            </span>
            {story.editorsNote}
          </p>
        </div>

        {/* Real Source Link */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="font-stamp text-[11px] font-bold uppercase text-[#181512]/70">
            Source: {story.sourceName}
          </span>
          <a
            href={story.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-stamp ink-btn inline-flex min-h-[40px] items-center gap-1.5 border-2 border-[#181512] bg-[#e6a817] px-3 py-1.5 text-xs font-bold uppercase text-[#181512] hover:bg-[#181512] hover:text-[#e6a817]"
          >
            Read the Real Story
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
