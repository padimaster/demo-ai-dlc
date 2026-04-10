import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Campaign } from "../lib/api";
import { ProgressBar } from "../components/ProgressBar";
import { CountdownTimer } from "../components/CountdownTimer";
import { CelebrationAnimation } from "../components/CelebrationAnimation";
import { RewardTierCard } from "../components/RewardTierCard";

export function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("");
  const [selectedReward, setSelectedReward] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const displayName = localStorage.getItem("displayName") || "";

  useEffect(() => {
    if (!id) return;
    api
      .getCampaign(parseInt(id, 10))
      .then(setCampaign)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaign) return;
    setError("");
    setSubmitting(true);

    const amountCents = Math.round(parseFloat(amount) * 100);
    if (isNaN(amountCents) || amountCents < 100) {
      setError("Minimum contribution is $1");
      setSubmitting(false);
      return;
    }
    if (amountCents > 1_000_000) {
      setError("Maximum contribution is $10,000");
      setSubmitting(false);
      return;
    }

    try {
      const result = await api.createContribution(campaign.id, {
        contributorName: displayName,
        amountCents,
        rewardTierId: selectedReward,
      });

      if (result.funded) {
        setShowCelebration(true);
      }

      const updated = await api.getCampaign(campaign.id);
      setCampaign(updated);
      setAmount("");
      setSelectedReward(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!campaign || !confirm("Are you sure you want to cancel this campaign?"))
      return;

    try {
      await api.cancelCampaign(campaign.id, displayName);
      const updated = await api.getCampaign(campaign.id);
      setCampaign(updated);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Campaign not found
      </div>
    );
  }

  const isCreator = campaign.creatorName === displayName;
  const isActive = campaign.status === "active";
  const canContribute = isActive && !isCreator;
  const canCancel =
    isCreator &&
    isActive &&
    campaign.totalRaisedCents < campaign.goalCents * 0.5;

  return (
    <div className="min-h-screen bg-gray-50">
      <CelebrationAnimation visible={showCelebration} />

      <header className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Link to="/dashboard" className="text-blue-600 hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {campaign.imageUrl ? (
                <img
                  src={campaign.imageUrl}
                  alt={campaign.title}
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-400 text-6xl">
                  📦
                </div>
              )}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h1 className="text-3xl font-bold">{campaign.title}</h1>
                  <span
                    className={`px-3 py-1 rounded text-sm font-medium ${
                      campaign.status === "active"
                        ? "bg-green-100 text-green-700"
                        : campaign.status === "funded"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {campaign.status.charAt(0).toUpperCase() +
                      campaign.status.slice(1)}
                  </span>
                </div>
                <p className="text-gray-500 mb-4">
                  by {campaign.creatorName}
                </p>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {campaign.description}
                </p>
              </div>
            </div>

            {campaign.rewards && campaign.rewards.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xl font-semibold mb-4">Reward Tiers</h2>
                <div className="space-y-3">
                  {campaign.rewards.map((tier) => (
                    <RewardTierCard
                      key={tier.id}
                      tier={tier}
                      onSelect={setSelectedReward}
                      selected={selectedReward === tier.id}
                      disabled={!canContribute}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <ProgressBar
                currentCents={campaign.totalRaisedCents}
                goalCents={campaign.goalCents}
              />
              <div className="mt-4 flex justify-between text-sm text-gray-600">
                <span>{campaign.contributorCount} contributors</span>
                <CountdownTimer deadline={campaign.deadline} />
              </div>

              {canContribute && (
                <form onSubmit={handleContribute} className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contribution Amount ($)
                  </label>
                  <input
                    data-testid="contribution-amount-input"
                    type="number"
                    step="0.01"
                    min="1"
                    max="10000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {selectedReward && (
                    <div className="mt-2 text-sm text-blue-600">
                      Reward selected.{" "}
                      <button
                        type="button"
                        onClick={() => setSelectedReward(null)}
                        className="underline"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                  {error && (
                    <p className="text-red-500 text-sm mt-2">{error}</p>
                  )}
                  <button
                    data-testid="contribute-submit-button"
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-4 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {submitting ? "Processing..." : "Contribute"}
                  </button>
                </form>
              )}

              {isCreator && !isActive && (
                <p className="mt-4 text-sm text-gray-500">
                  This is your campaign.
                </p>
              )}

              {canCancel && (
                <button
                  data-testid="cancel-campaign-button"
                  onClick={handleCancel}
                  className="w-full mt-4 bg-red-50 text-red-600 py-2 rounded-lg font-medium hover:bg-red-100 transition-colors border border-red-200"
                >
                  Cancel Campaign
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
