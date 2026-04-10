import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock fetch globally for API client tests
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("API Client", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("should call correct URL for getCampaigns", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    const { api } = await import("../lib/api");
    await api.getCampaigns("all");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/campaigns?filter=all"),
      expect.any(Object)
    );
  });

  it("should throw on error response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Not found" }),
    });

    const { api } = await import("../lib/api");
    await expect(api.getCampaign(999)).rejects.toThrow("Not found");
  });

  it("should send POST with correct body for createContribution", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ contribution: {}, funded: false }),
    });

    const { api } = await import("../lib/api");
    await api.createContribution(1, {
      contributorName: "Bob",
      amountCents: 5000,
      rewardTierId: null,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/campaigns/1/contributions"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          contributorName: "Bob",
          amountCents: 5000,
          rewardTierId: null,
        }),
      })
    );
  });
});
