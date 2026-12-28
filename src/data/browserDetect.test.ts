import { describe, expect, it } from "vitest";
import { buildChromeIntentUrl, detectBrowser } from "../lib/browserDetect";

const UA = {
  fbAndroid:
    "Mozilla/5.0 (Linux; Android 14; SM-S918U Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/444.0.0.31.115;]",
  messengerAndroid:
    "Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.0.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/440.0.0.0.0;]",
  instagramAndroid:
    "Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.0.0 Mobile Safari/537.36 Instagram 300.0.0.0.0 Android",
  webview:
    "Mozilla/5.0 (Linux; Android 12; SM-A125U Build/SP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/110.0.0.0 Mobile Safari/537.36",
  samsung:
    "Mozilla/5.0 (Linux; Android 14; SM-S918U) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36",
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36",
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1",
  iphoneFacebook:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/444.0.0.0;]",
  desktopChrome:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

describe("install browser detection", () => {
  it("flags Android in-app browsers and WebViews", () => {
    expect(detectBrowser(UA.fbAndroid)).toMatchObject({ platform: "android-inapp", appName: "Facebook" });
    expect(detectBrowser(UA.messengerAndroid)).toMatchObject({ platform: "android-inapp", appName: "Messenger" });
    expect(detectBrowser(UA.instagramAndroid)).toMatchObject({ platform: "android-inapp", appName: "Instagram" });
    expect(detectBrowser(UA.webview).platform).toBe("android-inapp");
  });

  it("recognizes Samsung Internet separately from Chrome", () => {
    expect(detectBrowser(UA.samsung).platform).toBe("samsung");
  });

  it("recognizes regular Android Chrome", () => {
    expect(detectBrowser(UA.chromeAndroid).platform).toBe("android-chrome");
  });

  it("recognizes iPhone Safari and iOS in-app browsers", () => {
    expect(detectBrowser(UA.iphoneSafari).platform).toBe("ios");
    expect(detectBrowser(UA.iphoneFacebook).platform).toBe("ios-inapp");
  });

  it("treats desktop Chrome as desktop", () => {
    expect(detectBrowser(UA.desktopChrome).platform).toBe("desktop");
  });

  it("builds the Chrome intent link from the current host and path", () => {
    expect(buildChromeIntentUrl({ host: "wow-weekly.audioworm31.workers.dev", pathname: "/" })).toBe(
      "intent://wow-weekly.audioworm31.workers.dev/#Intent;scheme=https;package=com.android.chrome;end",
    );
    expect(buildChromeIntentUrl({ host: "example.test", pathname: "/issue", search: "?a=1" })).toBe(
      "intent://example.test/issue?a=1#Intent;scheme=https;package=com.android.chrome;end",
    );
  });
});
