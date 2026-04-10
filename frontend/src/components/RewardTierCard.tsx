import type { RewardTier } from "../lib/api";

interface RewardTierCardProps {
  tier: RewardTier;
  onSelect: (id: number) => void;
  selected: boolean;
  disabled: boolean;
}

const tierLabels: Record<string, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

const tierColors: Record<string, string> = {
  bronze: "border-amber-600",
  silver: "border-gray-400",
  gold: "border-yellow-500",
};

export function RewardTierCard({
  tier,
  onSelect,
  selected,
  disabled,
}: RewardTierCardProps) {
  const isOutOfStock = tier.stock === 0;
  const isDisabled = disabled || isOutOfStock;

  return (
    <button
      data-testid={`reward-tier-${tier.tierLevel}`}
      type="button"
      onClick={() => !isDisabled && onSelect(tier.id)}
      disabled={isDisabled}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? `${tierColors[tier.tierLevel]} bg-gray-50 ring-2 ring-offset-1 ring-blue-400`
          : tierColors[tier.tierLevel]
      } ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:shadow-md"}`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="font-semibold text-lg">
          {tierLabels[tier.tierLevel] || tier.tierLevel}
        </span>
        {isOutOfStock && (
          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
            Out of stock
          </span>
        )}
      </div>
      <p className="text-gray-600 text-sm mb-2">{tier.description}</p>
      <div className="flex justify-between text-sm">
        <span className="font-medium">
          Min: ${(tier.minAmountCents / 100).toLocaleString()}
        </span>
        <span className="text-gray-500">{tier.stock} remaining</span>
      </div>
    </button>
  );
}
