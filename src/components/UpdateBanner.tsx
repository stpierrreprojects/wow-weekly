interface UpdateBannerProps {
  issueNumber: number | null;
  currentIssueNumber: number;
  onRead: () => void;
}

export function UpdateBanner({ issueNumber, currentIssueNumber, onRead }: UpdateBannerProps) {
  const newerIssue = issueNumber !== null && issueNumber > currentIssueNumber;
  const label = newerIssue
    ? `EXTRA! Issue #${issueNumber} is hot off the presses! Tap to read.`
    : "EXTRA! A fresh W.O.W. Weekly update is hot off the presses! Tap to read.";

  return (
    <div className="no-print border-b-[3px] border-[#181512] bg-[#e6a817] px-3 py-2">
      <button
        type="button"
        onClick={onRead}
        data-testid="new-issue-banner"
        className="font-chunky ink-shadow-sm ink-btn mx-auto flex min-h-[48px] w-full max-w-7xl cursor-pointer items-center justify-center border-[3px] border-[#181512] bg-[#c92a2a] px-4 py-2 text-center text-sm uppercase tracking-wide text-[#fcf8ee] sm:text-base"
      >
        {label}
      </button>
    </div>
  );
}
