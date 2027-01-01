const OPENED_KEY = "wow-weekly-opened-issues";

export function readOpenedIssues(): number[] {
  try {
    const raw = localStorage.getItem(OPENED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
  } catch {
    return [];
  }
}

export function markIssueOpened(issueNumber: number): number[] {
  const opened = new Set(readOpenedIssues());
  opened.add(issueNumber);
  const next = [...opened].sort((a, b) => a - b);
  try {
    localStorage.setItem(OPENED_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return next;
}

export function isIosDevice(): boolean {
  const ua = navigator.userAgent || "";
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
}

export function isStandaloneDisplay(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}

export function pushSupported(): boolean {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

export async function readWaitingIssueNumber(): Promise<number | null> {
  try {
    const response = await fetch("/sw.js", { cache: "no-store" });
    if (!response.ok) return null;
    const text = await response.text();
    const match = text.match(/const ISSUE_NUMBER = (\d+)/);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
}
