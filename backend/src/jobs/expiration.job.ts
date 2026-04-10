import cron from "node-cron";
import { CampaignService } from "../campaigns/campaign.service.js";

export function startExpirationJob() {
  cron.schedule("* * * * *", async () => {
    try {
      const count = await CampaignService.checkExpired();
      if (count > 0) {
        console.log(`[ExpirationJob] Expired ${count} campaign(s)`);
      }
    } catch (err) {
      console.error("[ExpirationJob] Error checking expired campaigns:", err);
    }
  });

  console.log("[ExpirationJob] Started (runs every 60 seconds)");
}
