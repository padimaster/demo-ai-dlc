import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Campaign } from "../lib/api";
import { CampaignCard } from "../components/CampaignCard";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "closest", label: "Closest to Goal" },
  { key: "expiring", label: "Expiring Soon" },
] as const;

export function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const displayName = localStorage.getItem("displayName") || "";

  useEffect(() => {
    setLoading(true);
    api
      .getCampaigns(filter)
      .then(setCampaigns)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Crowdfunding Platform
          </h1>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-600">Hi, {displayName}</span>
            <Link
              to="/campaigns/new"
              data-testid="create-campaign-link"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Campaign
            </Link>
            <Link
              to="/my-contributions"
              className="text-blue-600 hover:underline"
            >
              My Contributions
            </Link>
            <Link to="/admin" className="text-gray-500 hover:underline">
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              data-testid={`filter-${f.key}`}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === f.key
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-12">
            Loading campaigns...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No campaigns found.{" "}
            <Link to="/campaigns/new" className="text-blue-600 hover:underline">
              Create one!
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
