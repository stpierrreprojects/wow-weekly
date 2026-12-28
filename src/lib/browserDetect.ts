// Works out which browser/app is showing the page so the install popup can give
// steps that actually exist in that browser's menu.

export type InstallPlatform =
  | "android-inapp"
  | "ios-inapp"
  | "samsung"
  | "android-chrome"
  | "android-other"
  | "ios"
  | "desktop";

export interface BrowserInfo {
  platform: InstallPlatform;
  /** Human label for the app/browser the page is open in, e.g. "Facebook". */
  appName: string | null;
  isAndroid: boolean;
  isIOS: boolean;
}

const IN_APP_PATTERNS: Array<[RegExp, string]> = [
  [/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i, "Facebook"],
  [/Messenger|MessengerForiOS|Orca-Android/i, "Messenger"],
  [/Instagram/i, "Instagram"],
  [/\bLine\//i, "LINE"],
  [/Twitter/i, "X (Twitter)"],
  [/TikTok|BytedanceWebview|musical_ly|trill_/i, "TikTok"],
  [/Snapchat/i, "Snapchat"],
  [/Pinterest/i, "Pinterest"],
  [/LinkedInApp/i, "LinkedIn"],
  [/MicroMessenger/i, "WeChat"],
  [/GSA\//i, "the Google app"],
  [/;\s*wv\)/i, "an in-app browser"],
];

export function detectBrowser(ua: string, opts: { maxTouchPoints?: number } = {}): BrowserInfo {
  const isAndroid = /Android/i.test(ua);
  // iPadOS 13+ reports itself as a Mac; touch points give it away.
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && (opts.maxTouchPoints ?? 0) > 1);

  let appName: string | null = null;
  for (const [pattern, name] of IN_APP_PATTERNS) {
    if (pattern.test(ua)) {
      appName = name;
      break;
    }
  }
  // Messenger UAs also carry FBAN/FBAV, so prefer the more specific label.
  if (appName === "Facebook" && /Messenger|Orca-Android/i.test(ua)) appName = "Messenger";

  let platform: InstallPlatform;
  if (appName && (isAndroid || isIOS)) {
    platform = isAndroid ? "android-inapp" : "ios-inapp";
  } else if (/SamsungBrowser/i.test(ua)) {
    platform = "samsung";
  } else if (isAndroid) {
    // Chrome on Android, without the wv marker, can install PWAs.
    platform = /Chrome\//i.test(ua) && !/EdgA|OPR\/|Firefox|UCBrowser/i.test(ua)
      ? "android-chrome"
      : "android-other";
  } else if (isIOS) {
    platform = "ios";
  } else {
    platform = "desktop";
  }

  return { platform, appName, isAndroid, isIOS };
}

/** Android intent link that reopens this page in Chrome. */
export function buildChromeIntentUrl(loc: { host: string; pathname: string; search?: string }): string {
  const path = (loc.pathname || "/").replace(/^\/+/, "/");
  const search = loc.search ?? "";
  return "intent://" + loc.host + path + search + "#Intent;scheme=https;package=com.android.chrome;end";
}
