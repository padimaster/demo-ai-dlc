const BASE_URL = import.meta.env.VITE_API_URL || "/api";

interface Campaign {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  goalCents: number;
  totalRaisedCents: number;
  deadline: string;
  status: string;
  creatorName: string;
  contributorCount: number;
  createdAt: string;
  percentFunded?: number;
  rewards?: RewardTier[];
}

interface RewardTier {
  id: number;
  campaignId: number;
  tierLevel: string;
  description: string;
  minAmountCents: number;
  stock: number;
  createdAt: string;
}

interface Contribution {
  id: number;
  campaignId: number;
  campaignTitle?: string;
  contributorName: string;
  amountCents: number;
  rewardTierId: number | null;
  rewardTierLevel?: string | null;
  status: string;
  createdAt: string;
}

interface CreateCampaignData {
  title: string;
  description: string;
  imageUrl?: string | null;
  goalCents: number;
  deadline: string;
  creatorName: string;
  rewards?: {
    tierLevel: string;
    description: string;
    minAmountCents: number;
    stock: number;
  }[];
}

interface CreateContributionData {
  contributorName: string;
  amountCents: number;
  rewardTierId?: number | null;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data as T;
}

export const api = {
  getCampaigns(filter: string = "all"): Promise<Campaign[]> {
    return request(`/campaigns?filter=${filter}`);
  },

  getCampaign(id: number): Promise<Campaign> {
    return request(`/campaigns/${id}`);
  },

  createCampaign(data: CreateCampaignData): Promise<Campaign> {
    return request("/campaigns", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  cancelCampaign(id: number, creatorName: string): Promise<Campaign> {
    return request(`/campaigns/${id}/cancel`, {
      method: "POST",
      body: JSON.stringify({ creatorName }),
    });
  },

  getMyCampaigns(creatorName: string): Promise<Campaign[]> {
    return request(`/campaigns/mine?creatorName=${encodeURIComponent(creatorName)}`);
  },

  createContribution(
    campaignId: number,
    data: CreateContributionData
  ): Promise<{ contribution: Contribution; funded: boolean }> {
    return request(`/campaigns/${campaignId}/contributions`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMyContributions(contributorName: string): Promise<Contribution[]> {
    return request(
      `/contributions/mine?contributorName=${encodeURIComponent(contributorName)}`
    );
  },

  getPendingCampaigns(): Promise<Campaign[]> {
    return request("/admin/campaigns");
  },

  approveCampaign(id: number): Promise<Campaign> {
    return request(`/admin/campaigns/${id}/approve`, { method: "POST" });
  },

  rejectCampaign(id: number): Promise<Campaign> {
    return request(`/admin/campaigns/${id}/reject`, { method: "POST" });
  },
};

export type { Campaign, RewardTier, Contribution, CreateCampaignData, CreateContributionData };
