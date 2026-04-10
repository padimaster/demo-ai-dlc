import { useEffect, useState } from "react";

interface CelebrationAnimationProps {
  visible: boolean;
}

export function CelebrationAnimation({ visible }: CelebrationAnimationProps) {
  const [show, setShow] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShow(true);
      const timeout = setTimeout(() => setShow(false), 3000);
      return () => clearTimeout(timeout);
    }
  }, [visible]);

  if (!show) return null;

  return (
    <div
      data-testid="celebration-animation"
      className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
    >
      <div className="text-center animate-bounce">
        <div className="text-6xl mb-4">🎉🎊🎉</div>
        <div className="text-3xl font-bold text-green-600 bg-white/90 rounded-lg px-6 py-3 shadow-lg">
          Campaign Funded!
        </div>
      </div>
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: ["#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6"][i % 5],
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${1 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
