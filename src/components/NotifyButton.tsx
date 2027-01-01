import { useEffect, useState } from "react";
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

  return (
    <div className="no-print mx-auto mt-6 max-w-7xl px-3 sm:px-5">
      <div className="ink-shadow border-[3px] border-[#181512] bg-[#fcf8ee] p-4">
        <p className="font-chunky text-sm uppercase tracking-wide text-[#181512] sm:text-base">
          Get the next issue delivered
        </p>
        <p className="font-news mt-1 text-sm text-[#181512]">
          Optional. We only ask if you tap the button.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {status === "subscribed" ? (
            <button
              type="button"
              onClick={() => void unsubscribe()}
              data-testid="unsubscribe-button"
              className="font-stamp ink-btn min-h-[44px] cursor-pointer border-2 border-[#181512] bg-[#fcf8ee] px-3 py-2 text-xs font-bold uppercase"
            >
              Unsubscribe from new issues
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void subscribe()}
              disabled={status === "working"}
              data-testid="notify-button"
              className="font-chunky ink-shadow-sm ink-btn min-h-[48px] cursor-pointer border-[3px] border-[#181512] bg-[#e6a817] px-4 py-2 text-sm uppercase tracking-wide text-[#181512]"
            >
              🔔 Notify me of new issues
            </button>
          )}
        </div>
        {status === "ios-install" && !message && (
          <p className="font-stamp mt-2 text-xs font-bold uppercase text-[#c92a2a]">
            On iPhone or iPad, add this app to your Home Screen first, then open it from there.
          </p>
        )}
        {message && (
          <p role="status" className="font-news mt-2 text-sm text-[#181512]">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
