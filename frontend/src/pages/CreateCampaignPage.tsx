import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";

interface RewardInput {
  tierLevel: string;
  description: string;
  minAmountDollars: string;
  stock: string;
}

const EMPTY_REWARD: RewardInput = {
  tierLevel: "",
  description: "",
  minAmountDollars: "",
  stock: "",
};

export function CreateCampaignPage() {
  const navigate = useNavigate();
  const displayName = localStorage.getItem("displayName") || "";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [goalDollars, setGoalDollars] = useState("");
  const [deadline, setDeadline] = useState("");
  const [rewards, setRewards] = useState<RewardInput[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const addReward = () => {
    if (rewards.length >= 3) return;
    const usedLevels = rewards.map((r) => r.tierLevel);
    const available = ["bronze", "silver", "gold"].filter(
      (l) => !usedLevels.includes(l)
    );
    setRewards([
      ...rewards,
      { ...EMPTY_REWARD, tierLevel: available[0] || "" },
    ]);
  };

  const updateReward = (
    index: number,
    field: keyof RewardInput,
    value: string
  ) => {
    const updated = [...rewards];
    updated[index] = { ...updated[index], [field]: value };
    setRewards(updated);
  };

  const removeReward = (index: number) => {
    setRewards(rewards.filter((_, i) => i !== index));
  };

  const validateForm = (): string | null => {
    if (!title.trim() || title.length > 100)
      return "Title is required (1-100 characters)";
    if (!description.trim() || description.length > 2000)
      return "Description is required (1-2000 characters)";
    const goal = parseFloat(goalDollars);
    if (isNaN(goal) || goal <= 0) return "Goal must be greater than $0";
    if (!deadline) return "Deadline is required";
    if (new Date(deadline) <= new Date())
      return "Deadline must be a future date";

    if (rewards.length > 0) {
      const sorted = [...rewards].sort((a, b) => {
        const order: Record<string, number> = {
          bronze: 1,
          silver: 2,
          gold: 3,
        };
        return (order[a.tierLevel] || 0) - (order[b.tierLevel] || 0);
      });

      for (let i = 0; i < sorted.length; i++) {
        const r = sorted[i];
        if (!r.description.trim()) return "Reward description is required";
        const minAmt = parseFloat(r.minAmountDollars);
        if (isNaN(minAmt) || minAmt <= 0)
          return "Minimum amount must be greater than $0";
        const stock = parseInt(r.stock, 10);
        if (isNaN(stock) || stock < 1) return "Stock must be at least 1";

        if (i > 0) {
          const prevMin = parseFloat(sorted[i - 1].minAmountDollars);
          if (minAmt <= prevMin)
            return "Reward tiers must be ordered: Bronze < Silver < Gold";
        }
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      await api.createCampaign({
        title: title.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim() || null,
        goalCents: Math.round(parseFloat(goalDollars) * 100),
        deadline: new Date(deadline).toISOString(),
        creatorName: displayName,
        rewards:
          rewards.length > 0
            ? rewards.map((r) => ({
                tierLevel: r.tierLevel,
                description: r.description.trim(),
                minAmountCents: Math.round(
                  parseFloat(r.minAmountDollars) * 100
                ),
                stock: parseInt(r.stock, 10),
              }))
            : undefined,
      });

      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const usedLevels = rewards.map((r) => r.tierLevel);
  const tierOptions = ["bronze", "silver", "gold"];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link to="/dashboard" className="text-blue-600 hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Create Campaign</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              data-testid="campaign-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <span className="text-xs text-gray-400">
              {title.length}/100
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              data-testid="campaign-description-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <span className="text-xs text-gray-400">
              {description.length}/2000
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL (optional)
            </label>
            <input
              data-testid="campaign-image-input"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Goal ($) *
              </label>
              <input
                data-testid="campaign-goal-input"
                type="number"
                step="0.01"
                min="0.01"
                value={goalDollars}
                onChange={(e) => setGoalDollars(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deadline *
              </label>
              <input
                data-testid="campaign-deadline-input"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Reward Tiers (Optional)
              </h2>
              {rewards.length < 3 && (
                <button
                  type="button"
                  data-testid="add-reward-button"
                  onClick={addReward}
                  className="text-blue-600 hover:underline text-sm"
                >
                  + Add Reward Tier
                </button>
              )}
            </div>

            {rewards.map((reward, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-4 mb-4 border"
              >
                <div className="flex justify-between items-center mb-3">
                  <select
                    data-testid={`reward-level-select-${index}`}
                    value={reward.tierLevel}
                    onChange={(e) =>
                      updateReward(index, "tierLevel", e.target.value)
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    {tierOptions.map((opt) => (
                      <option
                        key={opt}
                        value={opt}
                        disabled={
                          usedLevels.includes(opt) &&
                          reward.tierLevel !== opt
                        }
                      >
                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeReward(index)}
                    className="text-red-500 hover:underline text-sm"
                  >
                    Remove
                  </button>
                </div>
                <input
                  data-testid={`reward-description-input-${index}`}
                  type="text"
                  value={reward.description}
                  onChange={(e) =>
                    updateReward(index, "description", e.target.value)
                  }
                  placeholder="Reward description"
                  maxLength={500}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    data-testid={`reward-min-amount-input-${index}`}
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={reward.minAmountDollars}
                    onChange={(e) =>
                      updateReward(index, "minAmountDollars", e.target.value)
                    }
                    placeholder="Min amount ($)"
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    data-testid={`reward-stock-input-${index}`}
                    type="number"
                    min="1"
                    value={reward.stock}
                    onChange={(e) =>
                      updateReward(index, "stock", e.target.value)
                    }
                    placeholder="Stock quantity"
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            data-testid="create-campaign-submit-button"
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Campaign"}
          </button>
        </form>
      </main>
    </div>
  );
}
