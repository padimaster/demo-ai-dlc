import { describe, it, expect } from "vitest";
import { CampaignService } from "../campaign.service.js";

describe("CampaignService.create - validation", () => {
  it("should reject empty title (BR-01a)", async () => {
    await expect(
      CampaignService.create({
        title: "",
        description: "Test",
        goalCents: 1000,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Title is required (1-100 characters)");
  });

  it("should reject title over 100 chars (BR-01a)", async () => {
    await expect(
      CampaignService.create({
        title: "a".repeat(101),
        description: "Test",
        goalCents: 1000,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Title is required (1-100 characters)");
  });

  it("should reject empty description (BR-01b)", async () => {
    await expect(
      CampaignService.create({
        title: "Test Campaign",
        description: "",
        goalCents: 1000,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Description is required (1-2000 characters)");
  });

  it("should reject zero goal (BR-01c)", async () => {
    await expect(
      CampaignService.create({
        title: "Test",
        description: "Test",
        goalCents: 0,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Goal must be greater than $0");
  });

  it("should reject negative goal (BR-01c)", async () => {
    await expect(
      CampaignService.create({
        title: "Test",
        description: "Test",
        goalCents: -100,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Goal must be greater than $0");
  });

  it("should reject past deadline (BR-01d)", async () => {
    await expect(
      CampaignService.create({
        title: "Test",
        description: "Test",
        goalCents: 1000,
        deadline: new Date(Date.now() - 86400000),
        creatorName: "Alice",
      })
    ).rejects.toThrow("Deadline must be a future date");
  });

  it("should reject empty creator name (BR-01f)", async () => {
    await expect(
      CampaignService.create({
        title: "Test",
        description: "Test",
        goalCents: 1000,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "",
      })
    ).rejects.toThrow("Creator name is required");
  });

  it("should validate reward tiers if provided (BR-02)", async () => {
    await expect(
      CampaignService.create({
        title: "Test",
        description: "Test",
        goalCents: 1000,
        deadline: new Date(Date.now() + 86400000),
        creatorName: "Alice",
        rewards: [
          { tierLevel: "gold", description: "Gold", minAmountCents: 100, stock: 1 },
          { tierLevel: "bronze", description: "Bronze", minAmountCents: 500, stock: 1 },
        ],
      })
    ).rejects.toThrow("Reward tiers must be ordered: Bronze < Silver < Gold");
  });
});
