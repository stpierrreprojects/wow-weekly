import { ISSUES } from "../src/data/issues";
import { handlePushRequest, runIssueNotifications, type PushEnv } from "./push";

const current = ISSUES[0];
const teaserStory = current.stories[0];

export default {
  async fetch(request: Request, env: PushEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handlePushRequest(request, env);
    }
    return env.ASSETS.fetch(request);
  },

  async scheduled(_controller: unknown, env: PushEnv): Promise<void> {
    if (!env.PUSH_DB) {
      console.log("push cron skipped: no database binding");
      return;
    }
    const result = await runIssueNotifications(env.PUSH_DB, {
      number: current.number,
      title: `W.O.W. Weekly Issue #${current.number}`,
      teaser: teaserStory ? teaserStory.headline : "A new issue is hot off the presses!",
    });
    console.log(`push cron ${result.action} issue #${current.number} sent=${result.sent} removed=${result.removed}`);
  },
};
