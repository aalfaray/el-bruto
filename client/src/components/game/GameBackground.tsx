import { useMemo } from "react";

interface GameBackgroundProps {
  className?: string;
}

function getTimeTheme() {
  const hour = new Date().getHours();

  if (hour >= 22 || hour < 5) {
    return {
      name: "night",
      skyTop: "#050510",
      skyBottom: "#0a0a2e",
      ground: "#0d0d1a",
      groundLine: "#2a2a5a",
      hills: "#1a1a3e",
      hillsFar: "#0f0f28",
      accent: "#6a6aaa",
      particle: "#8888cc",
      hasStars: true,
      hasMoon: true,
      hasClouds: false,
    };
  }
  if (hour >= 5 && hour < 8) {
    return {
      name: "dawn",
      skyTop: "#ff6b4a",
      skyBottom: "#ffa64d",
      ground: "#3d2817",
      groundLine: "#5a3a20",
      hills: "#4a2a1a",
      hillsFar: "#3a1a0a",
      accent: "#ff8855",
      particle: "#ffcc88",
      hasStars: false,
      hasMoon: false,
      hasClouds: true,
    };
  }
  if (hour >= 8 && hour < 12) {
    return {
      name: "morning",
      skyTop: "#4a9fff",
      skyBottom: "#a8e4ff",
      ground: "#5a8a3a",
      groundLine: "#7ab84a",
      hills: "#6a9a4a",
      hillsFar: "#8aba6a",
      accent: "#ffdd44",
      particle: "#ffee88",
      hasStars: false,
      hasMoon: false,
      hasClouds: true,
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      name: "day",
      skyTop: "#3a80d0",
      skyBottom: "#88d4f0",
      ground: "#4a7a3a",
      groundLine: "#6a9a5a",
      hills: "#5a8a4a",
      hillsFar: "#7aaa6a",
      accent: "#ffdd44",
      particle: "#ffee88",
      hasStars: false,
      hasMoon: false,
      hasClouds: true,
    };
  }
  // Atardecer 18-22
  return {
    name: "sunset",
    skyTop: "#1a0840",
    skyBottom: "#c04420",
    ground: "#2a1020",
    groundLine: "#4a2040",
    hills: "#3a1530",
    hillsFar: "#2a0a20",
    accent: "#ff4466",
    particle: "#ff8866",
    hasStars: false,
    hasMoon: false,
    hasClouds: true,
  };
}

// Generar estrellas con posiciones fijas para no regenerar cada render
const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: (i * 17 + 7) % 100,
  y: (i * 23 + 11) % 55,
  size: (i % 3) + 1,
  speed: (i % 4) + 2,
}));

// Generar nubes con posiciones fijas
const CLOUDS = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  x: (i * 19 + 5) % 100,
  y: 8 + (i * 7) % 25,
  size: 30 + (i * 13) % 40,
  speed: 20 + (i * 5) % 30,
}));

export default function GameBackground({ className = "" }: GameBackgroundProps) {
  const theme = useMemo(() => getTimeTheme(), []);

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      {/* Sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 70%, ${theme.groundLine} 100%)`,
        }}
      />

      {/* Stars (night) */}
      {theme.hasStars && STARS.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: 0.6 + (star.id % 3) * 0.15,
            animationDuration: `${star.speed}s`,
            animationDelay: `${star.id * 0.1}s`,
          }}
        />
      ))}

      {/* Moon */}
      {theme.hasMoon && (
        <div
          className="absolute"
          style={{
            top: "8%",
            right: "12%",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 35%, #ffffee 0%, #e8e8d0 60%, #c8c8b0 100%)",
            boxShadow: "0 0 40px 15px rgba(255, 255, 230, 0.25), 0 0 80px 30px rgba(255, 255, 200, 0.15)",
          }}
        >
          {/* Craters */}
          <div className="absolute top-4 left-3 w-3 h-3 rounded-full bg-gray-300 opacity-40" />
          <div className="absolute top-8 left-8 w-4 h-4 rounded-full bg-gray-300 opacity-30" />
          <div className="absolute top-6 left-12 w-2 h-2 rounded-full bg-gray-300 opacity-35" />
        </div>
      )}

      {/* Sun / Clouds (day) */}
      {theme.hasClouds && !theme.hasMoon && (
        <>
          <div
            className="absolute"
            style={{
              top: "6%",
              right: "15%",
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 35%, #ffee44 0%, #ffaa00 100%)",
              boxShadow: "0 0 50px 20px rgba(255, 200, 0, 0.4)",
            }}
          />
          {CLOUDS.map((cloud) => (
            <div
              key={cloud.id}
              className="absolute animate-float-slow"
              style={{
                left: `${cloud.x}%`,
                top: `${cloud.y}%`,
                width: `${cloud.size}px`,
                height: `${cloud.size * 0.45}px`,
                background: "rgba(255, 255, 255, 0.85)",
                borderRadius: "50%",
                filter: "blur(1px)",
                animationDuration: `${cloud.speed}s`,
                animationDelay: `${cloud.id * 0.5}s`,
              }}
            />
          ))}
        </>
      )}

      {/* Far hills */}
      <svg
        className="absolute bottom-24 left-0 right-0 w-full"
        style={{ height: "120px" }}
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,120 L0,80 Q150,40 300,70 Q450,100 600,50 Q750,0 900,40 Q1050,80 1200,60 L1200,120 Z"
          fill={theme.hillsFar}
          opacity="0.5"
        />
      </svg>

      {/* Near hills */}
      <svg
        className="absolute bottom-20 left-0 right-0 w-full"
        style={{ height: "100px" }}
        viewBox="0 0 1200 100"
        preserveAspectRatio="none"
      >
        <path
          d="M0,100 L0,60 Q100,20 200,50 Q350,90 500,40 Q650,0 800,30 Q950,60 1100,25 L1200,50 L1200,100 Z"
          fill={theme.hills}
          opacity="0.7"
        />
      </svg>

      {/* Ground */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: "80px",
          background: theme.ground,
          borderTop: `4px solid ${theme.groundLine}`,
        }}
      >
        {/* Ground texture pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `repeating-linear-gradient(
              90deg,
              transparent,
              transparent 30px,
              ${theme.accent} 30px,
              ${theme.accent} 32px
            )`,
          }}
        />
        {/* Ground glow */}
        <div
          className="absolute inset-x-0 top-0 h-3 opacity-30"
          style={{
            background: `linear-gradient(180deg, ${theme.groundLine}, transparent)`,
          }}
        />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 15 }, (_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-drift"
            style={{
              background: theme.particle,
              opacity: 0.4,
              left: `${(i * 23) % 100}%`,
              top: `${20 + (i * 17) % 60}%`,
              animationDuration: `${15 + (i % 10)}s`,
              animationDelay: `${i * 0.8}s`,
            }}
          />
        ))}
      </div>

      {/* Corner decorations */}
      <div
        className="absolute bottom-28 left-4 text-lg opacity-20 font-mono"
        style={{ color: theme.accent, letterSpacing: "4px" }}
      >
        ░░░░░
      </div>
      <div
        className="absolute bottom-28 right-4 text-lg opacity-20 font-mono"
        style={{ color: theme.accent, letterSpacing: "4px" }}
      >
        ░░░░░
      </div>

      {/* Vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)",
        }}
      />

      {/* Scanline effect (retro feel) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)",
        }}
      />
    </div>
  );
}