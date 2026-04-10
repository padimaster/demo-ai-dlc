import { useState, useEffect } from "react";

interface CountdownTimerProps {
  deadline: string;
}

function computeRemaining(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

export function CountdownTimer({ deadline }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(() => computeRemaining(deadline));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(computeRemaining(deadline));
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline]);

  if (!remaining) {
    return (
      <span data-testid="countdown-timer" className="text-red-500 font-medium">
        Expired
      </span>
    );
  }

  return (
    <span data-testid="countdown-timer" className="text-gray-700 font-medium">
      {remaining.days}d {remaining.hours}h {remaining.minutes}m{" "}
      {remaining.seconds}s
    </span>
  );
}
