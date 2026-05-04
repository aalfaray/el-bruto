import { useRef, useEffect } from "react";
import { animate } from "animejs";

interface CombatHPBarProps {
  current: number;
  max: number;
  color?: string;
  label: string;
  side: "left" | "right";
}

export default function CombatHPBar({
  current,
  max,
  color = "#ef4444",
  label,
  side,
}: CombatHPBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const prevPct = useRef((current / max) * 100);

  useEffect(() => {
    const pct = Math.max(0, (current / max) * 100);
    if (barRef.current && prevPct.current !== pct) {
      animate(barRef.current, {
        width: `${pct}%`,
        duration: 400,
        ease: "outQuad",
      });
      prevPct.current = pct;
    }
  }, [current, max]);

  const barColor =
    current / max > 0.5 ? color : current / max > 0.25 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex items-center gap-2">
      <span
        className={`text-xs font-bold whitespace-nowrap ${
          side === "left" ? "text-red-400" : "text-blue-400"
        }`}
        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: "10px" }}
      >
        {label}
      </span>
      <div className="flex-1 h-4 bg-gray-700 border-2 border-gray-500 relative overflow-hidden">
        <div
          ref={barRef}
          className="h-full transition-colors duration-300"
          style={{
            width: `${prevPct.current}%`,
            backgroundColor: barColor,
            imageRendering: "pixelated",
          }}
        />
        <span
          className="absolute inset-0 flex items-center justify-center text-white font-bold"
          style={{ fontSize: "8px", fontFamily: "'Press Start 2P', monospace" }}
        >
          {Math.max(0, current)}/{max}
        </span>
      </div>
    </div>
  );
}
