import { useEffect, useRef } from "react";
import { animate } from "animejs";

interface FloatingDamageProps {
  damage: number;
  type: "hit" | "crit" | "dodge" | "block" | "counter";
  side: "left" | "right";
  id: number;
}

export default function FloatingDamage({
  damage,
  type,
  side,
}: FloatingDamageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    animate(ref.current, {
      translateY: [-10, -50],
      opacity: [1, 0],
      duration: 900,
      ease: "outQuad",
    });
  }, []);

  const config = {
    hit: { text: `${damage}`, color: "#fca5a5", size: "16px" },
    crit: { text: `${damage}!`, color: "#fbbf24", size: "22px" },
    dodge: { text: "MISS", color: "#60a5fa", size: "14px" },
    block: { text: `${damage}`, color: "#9ca3af", size: "14px" },
    counter: { text: `CONTRA! ${damage}`, color: "#f97316", size: "16px" },
  }[type];

  return (
    <div
      ref={ref}
      className="absolute pointer-events-none font-bold"
      style={{
        left: side === "right" ? "70%" : "20%",
        top: "35%",
        color: config.color,
        fontSize: config.size,
        fontFamily: "'Press Start 2P', monospace",
        textShadow: "2px 2px 0 #000",
        zIndex: 20,
        transform: "translateX(-50%)",
      }}
    >
      {config.text}
    </div>
  );
}
