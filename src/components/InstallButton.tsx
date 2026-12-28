import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  Download,
  X,
  Share,
  MoreVertical,
  MonitorDown,
  ExternalLink,
  Copy,
  Check,
  Menu,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  clearDeferredPrompt,
  getDeferredPrompt,
  isRunningStandalone,
  subscribeInstall,
  wasInstalled,
} from "../lib/install";
import { buildChromeIntentUrl, detectBrowser, type InstallPlatform } from "../lib/browserDetect";

function useDeferredPrompt() {
  return useSyncExternalStore(subscribeInstall, getDeferredPrompt, () => null);
}

function useWasInstalled() {
  return useSyncExternalStore(subscribeInstall, wasInstalled, () => false);
}

type GuideId = "ios" | "android-chrome" | "samsung" | "desktop";

function GuideCard({ id }: { id: GuideId }) {
  const card = "border-2 border-[#181512] bg-[#fcf8ee] p-2.5";
  const title = "font-chunky flex items-center gap-1.5 text-xs uppercase";
  const body = "font-news mt-1 text-sm leading-snug";
  if (id === "ios") {
    return (
      <div className={card} data-testid="guide-ios">
        <p className={title}>
          <Share className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
          iPhone / iPad (Safari)
        </p>
        <p className={body}>
          Tap the <strong>Share</strong> button (the square with an arrow pointing up), then tap{" "}
          <strong>Add to Home Screen</strong> and tap <strong>Add</strong>.
        </p>
      </div>
    );
  }
  if (id === "samsung") {
    return (
      <div className={card} data-testid="guide-samsung">
        <p className={title}>
          <Menu className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
          Android (Samsung Internet)
        </p>
        <p className={body}>
          Tap the <strong>☰ menu</strong> (bottom right), then tap <strong>Add page to</strong>, then{" "}
          <strong>Home screen</strong>.
        </p>
        <p className={body}>
          Or tap the <strong>install icon</strong> (a phone with a down arrow) in the address bar if you
          see it.
        </p>
      </div>
    );
  }
  if (id === "android-chrome") {
    return (
      <div className={card} data-testid="guide-android-chrome">
        <p className={title}>
          <MoreVertical className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
          Android (Chrome)
        </p>
        <p className={body}>
          Tap the <strong>⋮ menu</strong> (top right), then tap <strong>Add to Home screen</strong> or{" "}
          <strong>Install app</strong>, then tap <strong>Install</strong>.
        </p>
      </div>
    );
  }
  return (
    <div className={card} data-testid="guide-desktop">
      <p className={title}>
        <MonitorDown className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
        Desktop (Chrome / Edge)
      </p>
      <p className={body}>
        Click the <strong>Install</strong> icon at the right end of the address bar, or open the browser
        menu and choose <strong>Install W.O.W. Weekly</strong>.
      </p>
    </div>
  );
}

const ALL_GUIDES: GuideId[] = ["android-chrome", "samsung", "ios", "desktop"];

function guidesFor(platform: InstallPlatform): { primary: GuideId[]; others: GuideId[] } {
  let primary: GuideId[];
  switch (platform) {
    case "ios":
    case "ios-inapp":
      primary = ["ios"];
      break;
    case "samsung":
      primary = ["samsung"];
      break;
    case "desktop":
      primary = ["desktop"];
      break;
    default:
      primary = ["android-chrome"];
  }
  return { primary, others: ALL_GUIDES.filter((g) => !primary.includes(g)) };
}

export function InstallButton() {
  const deferred = useDeferredPrompt();
  const justInstalled = useWasInstalled();
  const [standalone, setStandalone] = useState<boolean>(() => isRunningStandalone());
  const [showHelp, setShowHelp] = useState(false);
  const [installedNotice, setInstalledNotice] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const browser = useMemo(
    () =>
      typeof navigator === "undefined"
        ? detectBrowser("")
        : detectBrowser(navigator.userAgent, { maxTouchPoints: navigator.maxTouchPoints }),
    [],
  );

  const chromeIntent = useMemo(
    () =>
      typeof location === "undefined"
        ? ""
        : buildChromeIntentUrl({
            host: location.host,
            pathname: location.pathname,
            search: location.search,
          }),
    [],
  );

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(display-mode: standalone)");
    const onChange = () => setStandalone(isRunningStandalone());
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!justInstalled) return;
    setShowHelp(false);
    setInstalledNotice(true);
    const t = window.setTimeout(() => setInstalledNotice(false), 4000);
    return () => window.clearTimeout(t);
  }, [justInstalled]);

  useEffect(() => {
    if (!showHelp) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowHelp(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showHelp]);

  async function handleInstall() {
    if (deferred) {
      try {
        await deferred.prompt();
        await deferred.userChoice;
      } catch {
        setShowHelp(true);
      } finally {
        clearDeferredPrompt();
      }
      return;
    }
    setShowOthers(false);
    setCopied("idle");
    setShowHelp(true);
  }

  async function copyLink() {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied("copied");
        return;
      }
      throw new Error("clipboard unavailable");
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(ok ? "copied" : "failed");
      } catch {
        setCopied("failed");
      }
    }
  }

  const hideButton = standalone || justInstalled;
  const platform = browser.platform;
  const inAndroidApp = platform === "android-inapp" || platform === "android-other";
  const inIosApp = platform === "ios-inapp";
  const appLabel = browser.appName ?? "this app";
  const { primary, others } = guidesFor(platform);

  return (
    <>
      {installedNotice && (
        <span
          role="status"
          className="font-stamp border border-[#e6a817] bg-[#e6a817]/20 px-2 py-1 text-[11px] font-bold text-[#e6a817]"
        >
          App installed!
        </span>
      )}
      {!hideButton && (
        <button
          type="button"
          onClick={handleInstall}
          data-testid="install-app-button"
          aria-haspopup={deferred ? undefined : "dialog"}
          className="font-stamp ink-btn inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-2 border-[#fcf8ee] bg-[#e6a817] px-3 py-1.5 text-xs font-bold uppercase text-[#181512] shadow-[2.5px_2.5px_0_#fcf8ee] hover:bg-[#f2bd3a]"
        >
          <Download className="h-4 w-4 shrink-0" strokeWidth={2.75} aria-hidden="true" />
          Install App
        </button>
      )}

      {showHelp && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#181512]/75 p-3"
          onClick={() => setShowHelp(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-help-title"
            data-testid="install-help-modal"
            data-platform={platform}
            onClick={(e) => e.stopPropagation()}
            className="ink-shadow-lg max-h-[92vh] w-full max-w-md overflow-y-auto border-[3px] border-[#181512] bg-[#f4ecd8] text-[#181512]"
          >
            <div className="flex items-center justify-between gap-2 border-b-[3px] border-[#181512] bg-[#c92a2a] px-3.5 py-2.5 text-[#fcf8ee]">
              <h2 id="install-help-title" className="font-comic text-2xl leading-none tracking-wider sm:text-3xl">
                GET THE APP!
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Close install instructions"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-[#fcf8ee] bg-[#181512] text-[#fcf8ee] hover:bg-[#e6a817] hover:text-[#181512]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-3.5 py-3.5">
              {inAndroidApp && (
                <div data-testid="inapp-android-help">
                  <p className="font-chunky border-2 border-[#181512] bg-[#e6a817] px-2.5 py-2 text-sm uppercase leading-snug">
                    You&apos;re viewing this inside {appLabel}.
                  </p>
                  <p className="font-news mt-2.5 text-sm leading-snug">
                    {appLabel === "an in-app browser" ? "This browser" : appLabel + "'s built-in browser"}{" "}
                    can&apos;t install apps. Open this page in <strong>Chrome</strong>, then tap{" "}
                    <strong>Install App</strong> again.
                  </p>
                  <a
                    href={chromeIntent}
                    data-testid="open-in-chrome"
                    className="font-chunky ink-btn ink-shadow mt-3 inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 border-[3px] border-[#181512] bg-[#c92a2a] px-3 py-2.5 text-base uppercase tracking-wide text-[#fcf8ee] no-underline hover:bg-[#a61e1e]"
                  >
                    <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
                    Open in Chrome
                  </a>
                  <button
                    type="button"
                    onClick={copyLink}
                    data-testid="copy-link"
                    className="font-chunky ink-btn ink-shadow-sm mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#181512] bg-[#fcf8ee] px-3 py-2 text-sm uppercase tracking-wide hover:bg-[#e6a817]"
                  >
                    {copied === "copied" ? (
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {copied === "copied" ? "Link copied!" : "Copy link"}
                  </button>
                  <p role="status" className="font-news mt-2 text-sm leading-snug">
                    {copied === "copied"
                      ? "Now open Chrome, paste the link in the address bar, and tap Install App."
                      : copied === "failed"
                        ? "Copying didn't work here. Press and hold the address at the top, copy it, then paste it into Chrome."
                        : "If the button doesn't open Chrome: tap Copy link, open Chrome, paste the link, then tap Install App."}
                  </p>
                  {browser.appName === "Facebook" || browser.appName === "Messenger" || browser.appName === "Instagram" ? (
                    <p className="font-news mt-1.5 text-sm leading-snug">
                      Or tap the <strong>⋯</strong> menu in {appLabel} and choose{" "}
                      <strong>Open in external browser</strong> (or <strong>Open in Chrome</strong>).
                    </p>
                  ) : null}
                </div>
              )}

              {inIosApp && (
                <div data-testid="inapp-ios-help">
                  <p className="font-chunky border-2 border-[#181512] bg-[#e6a817] px-2.5 py-2 text-sm uppercase leading-snug">
                    You&apos;re viewing this inside {appLabel}.
                  </p>
                  <p className="font-news mt-2.5 text-sm leading-snug">
                    {appLabel === "an in-app browser" ? "This browser" : appLabel + "'s built-in browser"}{" "}
                    can&apos;t add apps to your Home Screen. Tap the <strong>•••</strong> menu (or the{" "}
                    <strong>compass</strong> icon) and choose <strong>Open in Safari</strong> (or{" "}
                    <strong>Open in external browser</strong>). Then follow these steps in Safari:
                  </p>
                  <div className="mt-2.5">
                    <GuideCard id="ios" />
                  </div>
                  <button
                    type="button"
                    onClick={copyLink}
                    data-testid="copy-link"
                    className="font-chunky ink-btn ink-shadow-sm mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#181512] bg-[#fcf8ee] px-3 py-2 text-sm uppercase tracking-wide hover:bg-[#e6a817]"
                  >
                    {copied === "copied" ? (
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {copied === "copied" ? "Link copied!" : "Copy link"}
                  </button>
                </div>
              )}

              {!inAndroidApp && !inIosApp && (
                <>
                  <p className="font-stamp text-xs font-bold uppercase leading-snug">
                    Put W.O.W. Weekly on your home screen — free, and it works offline!
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5">
                    {primary.map((g) => (
                      <GuideCard key={g} id={g} />
                    ))}
                  </div>
                </>
              )}

              {!inIosApp && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowOthers((v) => !v)}
                    aria-expanded={showOthers}
                    data-testid="other-devices-toggle"
                    className="font-stamp inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border-2 border-[#181512] bg-transparent px-3 py-1.5 text-xs font-bold uppercase hover:bg-[#e8ddc2]"
                  >
                    {showOthers ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                    Other devices
                  </button>
                  {showOthers && (
                    <div className="mt-2.5 flex flex-col gap-2.5" data-testid="other-devices">
                      {(inAndroidApp ? ALL_GUIDES : others).map((g) => (
                        <GuideCard key={g} id={g} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {inIosApp && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowOthers((v) => !v)}
                    aria-expanded={showOthers}
                    data-testid="other-devices-toggle"
                    className="font-stamp inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border-2 border-[#181512] bg-transparent px-3 py-1.5 text-xs font-bold uppercase hover:bg-[#e8ddc2]"
                  >
                    {showOthers ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                    Other devices
                  </button>
                  {showOthers && (
                    <div className="mt-2.5 flex flex-col gap-2.5" data-testid="other-devices">
                      {others.map((g) => (
                        <GuideCard key={g} id={g} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="font-chunky ink-btn ink-shadow-sm mt-3.5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center border-2 border-[#181512] bg-[#e6a817] px-3 py-2 text-sm uppercase tracking-wide hover:bg-[#f2bd3a]"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
