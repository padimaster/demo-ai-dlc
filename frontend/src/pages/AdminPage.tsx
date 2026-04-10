import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Campaign } from "../lib/api";

export function AdminPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getPendingCampaigns()
      .then(setCampaigns)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id: number) => {
    if (!confirm("Approve this campaign?")) return;
    try {
      await api.approveCampaign(id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm("Reject this campaign?")) return;
    try {
      await api.rejectCampaign(id);
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Link to="/dashboard" className="text-blue-600 hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
        <p className="text-gray-500 mb-6">
          Review and moderate pending campaigns.
        </p>

        {loading ? (
          <div className="text-center text-gray-500 py-12">Loading...</div>
        ) : campaigns.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No pending campaigns to review.
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                data-testid={`admin-campaign-${campaign.id}`}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold">{campaign.title}</h2>
                    <p className="text-gray-500 text-sm mt-1">
                      by {campaign.creatorName} &middot; Goal: $
                      {(campaign.goalCents / 100).toLocaleString()} &middot;
                      Deadline:{" "}
                      {new Date(campaign.deadline).toLocaleDateString()}
                    </p>
                    <p className="text-gray-600 mt-3 line-clamp-3">
                      {campaign.description}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      data-testid={`approve-button-${campaign.id}`}
                      onClick={() => handleApprove(campaign.id)}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      data-testid={`reject-button-${campaign.id}`}
                      onClick={() => handleReject(campaign.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
