import { useMemo } from "react";
import type { Stats } from "@/game/types";
import { generateBrutoPixels, type Pose } from "./bruto-pixel-templates";
import { cn } from "@/lib/utils";

interface BrutoAvatarProps {
  seed: string;
  stats?: Stats;
  pose?: Pose;
  size?: number;
  flipped?: boolean;
  className?: string;
}

export default function BrutoAvatar({
  seed,
  stats,
  pose = "idle",
  size = 4,
  flipped = false,
  className,
}: BrutoAvatarProps) {
  const pixels = useMemo(
    () => generateBrutoPixels(seed, stats, pose),
    [seed, stats, pose],
  );

  const gridW = 24;
  const gridH = 32;
  const vbW = gridW * size;
  const vbH = gridH * size;

  return (
    <svg
      viewBox={`0 0 ${gridW} ${gridH}`}
      width={vbW}
      height={vbH}
      className={cn(
        "image-rendering-pixelated",
        flipped && "-scale-x-100",
        className,
      )}
      style={{ imageRendering: "pixelated" }}
    >
      {pixels.map((p, i) => (
        <rect
          key={`${p.region}-${i}`}
          x={p.x}
          y={p.y}
          width={1}
          height={1}
          fill={p.color}
          data-region={p.region}
        />
      ))}
    </svg>
  );
}

export type { BrutoAvatarProps, Pose };
