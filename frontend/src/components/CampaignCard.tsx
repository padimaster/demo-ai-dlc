import { Link } from "react-router-dom";
import { ProgressBar } from "./ProgressBar";
import { CountdownTimer } from "./CountdownTimer";
import type { Campaign } from "../lib/api";

interface CampaignCardProps {
  campaign: Campaign;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  return (
    <Link
      to={`/campaigns/${campaign.id}`}
      data-testid={`campaign-card-${campaign.id}`}
      className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
    >
      <div className="h-48 bg-gray-200 overflow-hidden">
        {campaign.imageUrl ? (
          <img
            src={campaign.imageUrl}
            alt={campaign.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
            📦
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg truncate flex-1">
            {campaign.title}
          </h3>
          {campaign.status === "funded" && (
            <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded whitespace-nowrap">
              Funded
            </span>
          )}
        </div>
        <ProgressBar
          currentCents={campaign.totalRaisedCents}
          goalCents={campaign.goalCents}
        />
        <div className="flex justify-between items-center mt-3 text-sm text-gray-500">
          <span>{campaign.contributorCount} contributors</span>
          <CountdownTimer deadline={campaign.deadline} />
        </div>
      </div>
    </Link>
  );
}
