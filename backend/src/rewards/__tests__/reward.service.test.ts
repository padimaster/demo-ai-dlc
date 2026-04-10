import { describe, it, expect } from "vitest";
import { RewardService } from "../reward.service.js";

describe("RewardService.validateTiers", () => {
  it("should accept valid single tier", () => {
    expect(() =>
      RewardService.validateTiers([
        {
          tierLevel: "bronze",
          description: "Bronze reward",
          minAmountCents: 500,
          stock: 10,
        },
      ])
    ).not.toThrow();
  });

  it("should accept valid multiple tiers with correct ordering", () => {
    expect(() =>
      RewardService.validateTiers([
        {
          tierLevel: "bronze",
          description: "Bronze reward",
          minAmountCents: 500,
          stock: 10,
        },
        {
          tierLevel: "silver",
          description: "Silver reward",
          minAmountCents: 1000,
          stock: 5,
        },
        {
          tierLevel: "gold",
          description: "Gold reward",
          minAmountCents: 5000,
          stock: 2,
        },
      ])
    ).not.toThrow();
  });

  it("should reject more than 3 tiers (BR-02a)", () => {
    const tiers = [
      { tierLevel: "bronze", description: "A", minAmountCents: 100, stock: 1 },
      { tierLevel: "silver", description: "B", minAmountCents: 200, stock: 1 },
      { tierLevel: "gold", description: "C", minAmountCents: 300, stock: 1 },
      { tierLevel: "bronze", description: "D", minAmountCents: 400, stock: 1 },
    ];
    expect(() => RewardService.validateTiers(tiers)).toThrow(
      "Maximum 3 reward tiers allowed"
    );
  });

  it("should reject duplicate tier levels (BR-02g)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "A", minAmountCents: 100, stock: 1 },
        { tierLevel: "bronze", description: "B", minAmountCents: 200, stock: 1 },
      ])
    ).toThrow("Duplicate tier levels not allowed");
  });

  it("should reject invalid price ordering (BR-02e)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "A", minAmountCents: 1000, stock: 1 },
        { tierLevel: "silver", description: "B", minAmountCents: 500, stock: 1 },
      ])
    ).toThrow("Reward tiers must be ordered: Bronze < Silver < Gold");
  });

  it("should reject zero stock (BR-02d)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "A", minAmountCents: 100, stock: 0 },
      ])
    ).toThrow("Stock must be at least 1");
  });

  it("should reject zero min amount (BR-02c)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "A", minAmountCents: 0, stock: 1 },
      ])
    ).toThrow("Minimum amount must be greater than $0");
  });

  it("should reject empty description (BR-02b)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "", minAmountCents: 100, stock: 1 },
      ])
    ).toThrow("Reward description is required");
  });

  it("should reject invalid tier level", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "platinum", description: "A", minAmountCents: 100, stock: 1 },
      ])
    ).toThrow("Invalid tier level: platinum");
  });

  it("should accept partial tiers with correct ordering (BR-02f)", () => {
    expect(() =>
      RewardService.validateTiers([
        { tierLevel: "bronze", description: "A", minAmountCents: 100, stock: 1 },
        { tierLevel: "gold", description: "B", minAmountCents: 500, stock: 1 },
      ])
    ).not.toThrow();
  });
});
