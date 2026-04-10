import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import { CampaignCard } from "../components/CampaignCard";

const mockCampaign = {
  id: 1,
  title: "Test Campaign",
  description: "A test campaign",
  imageUrl: null,
  goalCents: 100000,
  totalRaisedCents: 50000,
  deadline: new Date(Date.now() + 86400000).toISOString(),
  status: "active",
  creatorName: "Alice",
  contributorCount: 10,
  createdAt: new Date().toISOString(),
};

describe("CampaignCard", () => {
  it("renders campaign title", () => {
    render(
      <BrowserRouter>
        <CampaignCard campaign={mockCampaign} />
      </BrowserRouter>
    );
    expect(screen.getByText("Test Campaign")).toBeInTheDocument();
  });

  it("renders contributor count", () => {
    render(
      <BrowserRouter>
        <CampaignCard campaign={mockCampaign} />
      </BrowserRouter>
    );
    expect(screen.getByText("10 contributors")).toBeInTheDocument();
  });

  it("shows Funded badge when campaign is funded", () => {
    render(
      <BrowserRouter>
        <CampaignCard campaign={{ ...mockCampaign, status: "funded" }} />
      </BrowserRouter>
    );
    expect(screen.getByText("Funded")).toBeInTheDocument();
  });

  it("links to campaign detail page", () => {
    render(
      <BrowserRouter>
        <CampaignCard campaign={mockCampaign} />
      </BrowserRouter>
    );
    const link = screen.getByTestId("campaign-card-1");
    expect(link.getAttribute("href")).toBe("/campaigns/1");
  });
});
