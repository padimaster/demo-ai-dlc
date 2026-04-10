interface ProgressBarProps {
  currentCents: number;
  goalCents: number;
}

export function ProgressBar({ currentCents, goalCents }: ProgressBarProps) {
  const percent = Math.floor((currentCents * 100) / goalCents);
  const displayPercent = Math.min(percent, 100);

  return (
    <div data-testid="progress-bar" className="w-full">
      <div className="flex justify-between text-sm text-gray-600 mb-1">
        <span>${(currentCents / 100).toLocaleString()} raised</span>
        <span>{percent}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          data-testid="progress-bar-fill"
          className="bg-green-500 h-3 rounded-full transition-all duration-300"
          style={{ width: `${displayPercent}%` }}
        />
      </div>
      <div className="text-sm text-gray-500 mt-1">
        of ${(goalCents / 100).toLocaleString()} goal
      </div>
    </div>
  );
}
