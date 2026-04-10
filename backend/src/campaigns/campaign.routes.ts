import { Hono } from "hono";
import { z } from "zod";
import { CampaignService } from "./campaign.service.js";

const app = new Hono();

const createCampaignSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(2000),
  imageUrl: z.string().url().nullable().optional(),
  goalCents: z.number().int().positive(),
  deadline: z.string().refine((d) => new Date(d) > new Date(), {
    message: "Deadline must be a future date",
  }),
  creatorName: z.string().min(1).max(100),
  rewards: z
    .array(
      z.object({
        tierLevel: z.enum(["bronze", "silver", "gold"]),
        description: z.string().min(1).max(500),
        minAmountCents: z.number().int().positive(),
        stock: z.number().int().min(1),
      })
    )
    .max(3)
    .optional(),
});

const cancelSchema = z.object({
  creatorName: z.string().min(1).max(100),
});

app.get("/", async (c) => {
  const filter = c.req.query("filter") || "all";
  const page = parseInt(c.req.query("page") || "1", 10);
  const limit = parseInt(c.req.query("limit") || "20", 10);

  const campaigns = await CampaignService.list(filter, page, limit);
  return c.json(campaigns);
});

app.get("/mine", async (c) => {
  const creatorName = c.req.query("creatorName");
  if (!creatorName) {
    return c.json({ error: "creatorName query parameter is required" }, 400);
  }
  const campaigns = await CampaignService.listByCreator(creatorName);
  return c.json(campaigns);
});

app.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (isNaN(id)) {
    return c.json({ error: "Invalid campaign ID" }, 400);
  }

  try {
    const campaign = await CampaignService.getById(id);
    return c.json(campaign);
  } catch (err: any) {
    return c.json({ error: err.message }, 404);
  }
});

app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createCampaignSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0].message }, 400);
  }

  try {
    const campaign = await CampaignService.create({
      ...parsed.data,
      deadline: new Date(parsed.data.deadline),
    });
    return c.json(campaign, 201);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
});

app.post("/:id/cancel", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (isNaN(id)) {
    return c.json({ error: "Invalid campaign ID" }, 400);
  }

  const body = await c.req.json();
  const parsed = cancelSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0].message }, 400);
  }

  try {
    const campaign = await CampaignService.cancel(id, parsed.data.creatorName);
    return c.json(campaign);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
});

export default app;
