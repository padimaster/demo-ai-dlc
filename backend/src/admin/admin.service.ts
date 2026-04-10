import { eq, desc } from "drizzle-orm";
import { db } from "../db/connection.js";
import { campaigns } from "../db/schema.js";

export const AdminService = {
  async listPending() {
    return await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.status, "draft"))
      .orderBy(desc(campaigns.createdAt));
  },

  async approve(id: number) {
    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, id));

    if (!campaign) {
      throw new Error("Campaign not found");
    }
    if (campaign.status !== "draft") {
      throw new Error("Only draft campaigns can be approved");
    }

    const [updated] = await db
      .update(campaigns)
      .set({ status: "active" })
      .where(eq(campaigns.id, id))
      .returning();

    return updated;
  },

  async reject(id: number) {
    const [campaign] = await db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, id));

    if (!campaign) {
      throw new Error("Campaign not found");
    }
    if (campaign.status !== "draft") {
      throw new Error("Only draft campaigns can be rejected");
    }

    const [updated] = await db
      .update(campaigns)
      .set({ status: "rejected" })
      .where(eq(campaigns.id, id))
      .returning();

    return updated;
  },
};
