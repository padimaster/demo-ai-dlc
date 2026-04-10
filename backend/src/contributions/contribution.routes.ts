import { Hono } from "hono";
import { z } from "zod";
import { ContributionService } from "./contribution.service.js";

const app = new Hono();

const createContributionSchema = z.object({
  contributorName: z.string().min(1).max(100),
  amountCents: z.number().int().min(100).max(1_000_000),
  rewardTierId: z.number().int().positive().nullable().optional(),
});

app.post("/campaigns/:id/contributions", async (c) => {
  const campaignId = parseInt(c.req.param("id"), 10);
  if (isNaN(campaignId)) {
    return c.json({ error: "Invalid campaign ID" }, 400);
  }

  const body = await c.req.json();
  const parsed = createContributionSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0].message }, 400);
  }

  try {
    const result = await ContributionService.create(campaignId, parsed.data);
    return c.json(result, 201);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
});

app.get("/contributions/mine", async (c) => {
  const contributorName = c.req.query("contributorName");
  if (!contributorName) {
    return c.json(
      { error: "contributorName query parameter is required" },
      400
    );
  }

  const contributions =
    await ContributionService.listByContributor(contributorName);
  return c.json(contributions);
});

export default app;
