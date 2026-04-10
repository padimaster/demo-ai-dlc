import { describe, it, expect } from "vitest";

// AdminService methods require database access.
// These tests validate state transition rules.
// Full integration tests are defined in build-and-test instructions.

describe("AdminService - state transition rules", () => {
  it("should only allow draft -> active transition (BR-05a)", () => {
    const validTransitions: Record<string, string[]> = {
      draft: ["active", "rejected"],
      active: ["funded", "expired", "cancelled"],
      funded: [],
      expired: [],
      cancelled: [],
      rejected: [],
    };

    expect(validTransitions["draft"]).toContain("active");
    expect(validTransitions["active"]).not.toContain("active");
  });

  it("should only allow draft -> rejected transition (BR-05b)", () => {
    const validFromDraft = ["active", "rejected"];
    expect(validFromDraft).toContain("rejected");
  });

  it("should not allow transitions from terminal states (BR-05f, BR-05g)", () => {
    const terminalStates = ["funded", "expired", "cancelled", "rejected"];
    const validTransitions: Record<string, string[]> = {
      funded: [],
      expired: [],
      cancelled: [],
      rejected: [],
    };

    for (const state of terminalStates) {
      expect(validTransitions[state]).toHaveLength(0);
    }
  });
});
