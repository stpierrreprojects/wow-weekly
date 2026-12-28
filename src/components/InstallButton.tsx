import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, X, Share, MoreVertical, MonitorDown } from "lucide-react";
import {
  clearDeferredPrompt,
  getDeferredPrompt,
  isRunningStandalone,
  subscribeInstall,
  wasInstalled,
} from "../lib/install";

function useDeferredPrompt() {
  return useSyncExternalStore(subscribeInstall, getDeferredPrompt, () => null);
}

function useWasInstalled() {
  return useSyncExternalStore(subscribeInstall, wasInstalled, () => false);
}

export function InstallButton() {
  const deferred = useDeferredPrompt();
  const justInstalled = useWasInstalled();
  const [standalone, setStandalone] = useState<boolean>(() => isRunningStandalone());
  const [showHelp, setShowHelp] = useState(false);
  const [installedNotice, setInstalledNotice] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);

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
    setShowHelp(true);
  }

  const hideButton = standalone || justInstalled;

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
              <p className="font-stamp text-xs font-bold uppercase leading-snug">
                Put W.O.W. Weekly on your home screen in 2 taps — free, and it works offline!
              </p>

              <ul className="mt-3 flex flex-col gap-2.5">
                <li className="border-2 border-[#181512] bg-[#fcf8ee] p-2.5">
                  <p className="font-chunky flex items-center gap-1.5 text-xs uppercase">
                    <Share className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
                    iPhone / iPad (Safari)
                  </p>
                  <p className="font-news mt-1 text-sm leading-snug">
                    Tap the <strong>Share</strong> button, then tap <strong>Add to Home Screen</strong>.
                  </p>
                </li>
                <li className="border-2 border-[#181512] bg-[#fcf8ee] p-2.5">
                  <p className="font-chunky flex items-center gap-1.5 text-xs uppercase">
                    <MoreVertical className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
                    Android (Chrome)
                  </p>
                  <p className="font-news mt-1 text-sm leading-snug">
                    Tap the <strong>⋮ menu</strong>, then tap <strong>Install app</strong> or{" "}
                    <strong>Add to Home screen</strong>.
                  </p>
                </li>
                <li className="border-2 border-[#181512] bg-[#fcf8ee] p-2.5">
                  <p className="font-chunky flex items-center gap-1.5 text-xs uppercase">
                    <MonitorDown className="h-4 w-4 shrink-0 text-[#c92a2a]" aria-hidden="true" />
                    Desktop (Chrome / Edge)
                  </p>
                  <p className="font-news mt-1 text-sm leading-snug">
                    Click the <strong>Install</strong> icon at the right end of the address bar, or open
                    the browser menu and choose <strong>Install W.O.W. Weekly</strong>.
                  </p>
                </li>
              </ul>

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
