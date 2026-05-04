import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/8bit/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/8bit/card";
import { Badge } from "@/components/ui/8bit/badge";
import { BrutoAvatar } from "@/components/bruto";
import HealthBar from "@/components/ui/8bit/health-bar";
import "@/components/ui/8bit/styles/retro.css";

interface Bruto {
  id: string;
  name: string;
  level: number;
  stats: {
    fuerza: number;
    agilidad: number;
    velocidad: number;
    resistencia: number;
  };
  maxHp: number;
}

function getTimeTheme() {
  const hour = new Date().getHours();
  if (hour >= 22 || hour < 5) return "night";
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "day";
  return "sunset";
}

export default function HomePage() {
  const navigate = useNavigate();
  const [brutos, setBrutos] = useState<Bruto[]>([]);
  const timeTheme = useMemo(() => getTimeTheme(), []);

  useEffect(() => {
    fetch("/api/brutos")
      .then((r) => r.json())
      .then(setBrutos)
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-8 relative">
      {/* Hero Title Section */}
      <div className="text-center mb-12 relative">
        {/* Title glow effect */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            filter: "blur(40px)",
            opacity: 0.3,
          }}
        >
          <span className="text-8xl font-black text-red-600">EL BRUTO</span>
        </div>

        {/* Main title */}
        <h1
          className="text-7xl font-black mb-4 retro relative"
          style={{
            color: "#ef4444",
            textShadow: "4px 4px 0 #1a1a2e, -2px -2px 0 #1a1a2e, 2px -2px 0 #1a1a2e, -2px 2px 0 #1a1a2e",
            letterSpacing: "0.1em",
          }}
        >
          EL BRUTO
        </h1>

        {/* Subtitle with pixel styling */}
        <p className="text-muted-foreground text-lg retro relative">
          <span className="opacity-60">▓▓▓</span>{" "}
          Crea tu luchador, pelea contra otros brutos y sube de nivel{" "}
          <span className="opacity-60">▓▓▓</span>
        </p>

        {/* Decorative line */}
        <div className="mt-6 flex justify-center items-center gap-4">
          <span className="text-2xl opacity-30" style={{ color: "#fbbf24" }}>◆</span>
          <span
            className="text-sm opacity-40"
            style={{ fontFamily: "monospace", letterSpacing: "8px" }}
          >
            ═══════════════
          </span>
          <span className="text-2xl opacity-30" style={{ color: "#fbbf24" }}>◆</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-6 mb-12">
        <Button
          font="retro"
          onClick={() => navigate("/crear")}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg"
          style={{
            boxShadow: "4px 4px 0 #7f1d1d",
            transform: "translate(-2px, -2px)",
            transition: "all 0.1s",
          }}
        >
          ⚔ Crear Bruto
        </Button>
        <Button
          font="retro"
          onClick={() => navigate("/arena")}
          className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 text-lg"
          style={{
            boxShadow: "4px 4px 0 #7f2d0d",
            transform: "translate(-2px, -2px)",
            transition: "all 0.1s",
          }}
        >
          ⚔ Ir a la Arena
        </Button>
      </div>

      {/* Brutos List */}
      {brutos.length > 0 && (
        <Card font="retro" className="relative overflow-hidden">
          {/* Card decorative border */}
          <div
            className="absolute top-0 left-0 right-0 h-1"
            style={{ background: "linear-gradient(90deg, #ef4444, #f59e0b, #ef4444)" }}
          />

          <CardHeader font="retro">
            <CardTitle font="retro" className="retro flex items-center gap-2">
              <span style={{ color: "#fbbf24" }}>▶</span>
              Tus Brutos
              <span style={{ color: "#fbbf24" }}>◀</span>
            </CardTitle>
          </CardHeader>
          <CardContent font="retro">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {brutos.map((b) => (
                <div
                  key={b.id}
                  className="border-2 border-border p-4 cursor-pointer hover:border-red-500/50 transition-all relative"
                  style={{
                    background: "rgba(0,0,0,0.3)",
                  }}
                >
                  {/* Corner decorations */}
                  <span className="absolute top-1 left-1 text-xs opacity-30">┌</span>
                  <span className="absolute top-1 right-1 text-xs opacity-30">┐</span>
                  <span className="absolute bottom-1 left-1 text-xs opacity-30">└</span>
                  <span className="absolute bottom-1 right-1 text-xs opacity-30">┘</span>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <BrutoAvatar seed={b.id} stats={b.stats} size={5} />
                      {/* Level badge */}
                      <div
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: "#fbbf24", color: "#1a1a2e" }}
                      >
                        {b.level}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold retro text-lg">{b.name}</span>
                      </div>
                      <HealthBar value={100} variant="retro" className="mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs retro">
                    <span className="text-red-400">FUE: {b.stats.fuerza}</span>
                    <span className="text-blue-400">AGI: {b.stats.agilidad}</span>
                    <span className="text-green-400">VEL: {b.stats.velocidad}</span>
                    <span className="text-yellow-400">RES: {b.stats.resistencia}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {brutos.length === 0 && (
        <div className="text-center py-16 relative">
          <div className="text-6xl mb-4 opacity-30">🎮</div>
          <p className="text-muted-foreground retro text-lg">
            No tienes brutos todavía. ¡Crea tu primero!
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <span className="opacity-20">▓▓▓</span>
            <span className="opacity-20">▓▓▓</span>
            <span className="opacity-20">▓▓▓</span>
          </div>
        </div>
      )}

      {/* Footer decorative element */}
      <div className="mt-12 text-center">
        <div
          className="inline-block px-8 py-2 opacity-20"
          style={{
            border: "2px solid currentColor",
            borderRadius: "4px",
          }}
        >
          <span className="text-sm retro" style={{ letterSpacing: "4px" }}>
            EL BRUTO MUXYU
          </span>
        </div>
      </div>
    </div>
  );
}