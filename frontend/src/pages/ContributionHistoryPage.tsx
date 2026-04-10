import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Contribution } from "../lib/api";

export function ContributionHistoryPage() {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const displayName = localStorage.getItem("displayName") || "";

  useEffect(() => {
    api
      .getMyContributions(displayName)
      .then(setContributions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [displayName]);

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
        <h1 className="text-3xl font-bold mb-8">My Contributions</h1>

        {loading ? (
          <div className="text-center text-gray-500 py-12">Loading...</div>
        ) : contributions.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No contributions yet.{" "}
            <Link
              to="/dashboard"
              className="text-blue-600 hover:underline"
            >
              Browse campaigns
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Reward
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {contributions.map((c) => (
                  <tr key={c.id} data-testid={`contribution-row-${c.id}`}>
                    <td className="px-6 py-4">
                      <Link
                        to={`/campaigns/${c.campaignId}`}
                        className="text-blue-600 hover:underline"
                      >
                        {c.campaignTitle || `Campaign #${c.campaignId}`}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      ${(c.amountCents / 100).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {c.rewardTierLevel
                        ? c.rewardTierLevel.charAt(0).toUpperCase() +
                          c.rewardTierLevel.slice(1)
                        : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          c.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
