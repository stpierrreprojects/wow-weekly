import { useEffect, useRef, useState } from "react";
import { Bell, BellRing, X } from "lucide-react";
import {
  isIosDevice,
  isStandaloneDisplay,
  pushSupported,
  urlBase64ToUint8Array,
} from "../lib/notifications";

type Status = "idle" | "working" | "subscribed" | "denied" | "ios-install" | "unsupported" | "error";

export function NotifyButton() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen && !message) return;
    const onPointer = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setMessage(null);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMessage(null);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, message]);

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      if (!pushSupported()) {
        if (!cancelled) setStatus(isIosDevice() && !isStandaloneDisplay() ? "ios-install" : "unsupported");
        return;
      }
      if (isIosDevice() && !isStandaloneDisplay()) {
        if (!cancelled) setStatus("ios-install");
        return;
      }
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (!cancelled && sub) setStatus("subscribed");
      } catch {
        // Leave the opt-in button available.
      }
    }
    void refresh();
    return () => {
      cancelled = true;
    };
  }, []);

  async function subscribe() {
    setMessage(null);
    if (isIosDevice() && !isStandaloneDisplay()) {
      setStatus("ios-install");
      setMessage("On iPhone or iPad, add W.O.W. Weekly to your Home Screen first, then open it from there to turn on notifications.");
      return;
    }
    if (!pushSupported()) {
      setStatus("unsupported");
      setMessage("This browser can't receive issue notifications.");
      return;
    }
    setStatus("working");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        setMessage("Notifications are blocked. You can allow them in your browser settings.");
        return;
      }
      const keyResponse = await fetch("/api/push/key");
      if (!keyResponse.ok) throw new Error("key");
      const keyJson = (await keyResponse.json()) as { publicKey?: string };
      if (!keyJson.publicKey) throw new Error("key");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey),
      });
      const saved = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      if (!saved.ok) throw new Error("save");
      setStatus("subscribed");
      setMessage("You're on the list. We'll holler when the next issue drops.");
    } catch {
      setStatus("error");
      setMessage("Couldn't turn on notifications just now. Try again in a bit.");
    }
  }

  async function unsubscribe() {
    setStatus("working");
    setMessage(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setStatus("idle");
      setMessage("You're unsubscribed. No more issue alerts.");
    } catch {
      setStatus("subscribed");
      setMessage("Couldn't unsubscribe just now. Try again in a bit.");
    }
  }

  const subscribed = status === "subscribed";
  const popoverOpen = menuOpen || message !== null;

  return (
    <div ref={containerRef} className="no-print inline-flex shrink-0 sm:relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          if (subscribed) {
            setMessage(null);
            setMenuOpen((open) => !open);
          } else {
            setMenuOpen(false);
            void subscribe();
          }
        }}
        disabled={status === "working"}
        aria-expanded={popoverOpen}
        aria-controls={popoverOpen ? "notify-popover" : undefined}
        title={subscribed ? "New issue notifications are on" : "Notify me of new issues"}
        data-testid="notify-button"
        className="font-stamp ink-btn inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-2 border-[#fcf8ee] bg-[#e6a817] px-3 py-1.5 text-xs font-bold uppercase text-[#181512] shadow-[2.5px_2.5px_0_#fcf8ee] hover:bg-[#f2bd3a] disabled:cursor-wait disabled:opacity-70"
      >
        {subscribed ? <BellRing className="h-3.5 w-3.5" aria-hidden="true" /> : <Bell className="h-3.5 w-3.5" aria-hidden="true" />}
        {subscribed ? "Notifications on" : "Notify me"}
      </button>

      {popoverOpen && (
        <div
          id="notify-popover"
          data-testid="notify-popover"
          className="absolute inset-x-3 top-full mt-1 z-50 border-[3px] border-[#181512] bg-[#fcf8ee] p-3 text-left text-[#181512] shadow-[3px_3px_0_#e6a817] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72"
        >
          <div className="flex items-start gap-2">
            <p role="status" className="font-news flex-1 pt-2 text-sm leading-snug">
              {menuOpen ? "You'll get a notification when a new issue comes out." : message}
            </p>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setMessage(null);
                buttonRef.current?.focus();
              }}
              aria-label="Close notification message"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-2 border-[#181512] bg-[#fcf8ee] text-[#181512]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {menuOpen && (
            <button
              type="button"
              data-testid="unsubscribe-button"
              onClick={() => {
                setMenuOpen(false);
                void unsubscribe();
              }}
              className="font-stamp ink-btn mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center whitespace-nowrap border-2 border-[#181512] bg-[#c92a2a] px-3 py-1.5 text-xs font-bold uppercase text-[#fcf8ee]"
            >
              Turn off notifications
            </button>
          )}
        </div>
      )}
    </div>
  );
}
