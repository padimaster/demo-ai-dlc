import { Hono } from "hono";
import { AdminService } from "./admin.service.js";

const app = new Hono();

app.get("/campaigns", async (c) => {
  const campaigns = await AdminService.listPending();
  return c.json(campaigns);
});

app.post("/campaigns/:id/approve", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (isNaN(id)) {
    return c.json({ error: "Invalid campaign ID" }, 400);
  }

  try {
    const campaign = await AdminService.approve(id);
    return c.json(campaign);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
});

app.post("/campaigns/:id/reject", async (c) => {
  const id = parseInt(c.req.param("id"), 10);
  if (isNaN(id)) {
    return c.json({ error: "Invalid campaign ID" }, 400);
  }

  try {
    const campaign = await AdminService.reject(id);
    return c.json(campaign);
  } catch (err: any) {
    return c.json({ error: err.message }, 400);
  }
});

export default app;
