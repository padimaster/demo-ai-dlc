import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import campaignRoutes from "./campaigns/campaign.routes.js";
import contributionRoutes from "./contributions/contribution.routes.js";
import adminRoutes from "./admin/admin.routes.js";
import { startExpirationJob } from "./jobs/expiration.job.js";

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    allowMethods: ["GET", "POST", "PUT", "DELETE"],
    allowHeaders: ["Content-Type"],
  })
);

app.route("/api/campaigns", campaignRoutes);
app.route("/api", contributionRoutes);
app.route("/api/admin", adminRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

const port = parseInt(process.env.PORT || "3000", 10);

startExpirationJob();

serve({ fetch: app.fetch, port }, () => {
  console.log(`Server running on http://localhost:${port}`);
});

export default app;
