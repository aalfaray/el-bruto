import { useState, useEffect, useRef, useCallback } from "react";
import { animate } from "animejs";
import { BrutoAvatar } from "@/components/bruto";
import CombatHPBar from "./CombatHPBar";
import FloatingDamage from "./FloatingDamage";
import type { CombatLog, Fighter, Stats } from "@/game/types";
import type { Pose } from "@/components/bruto";

export interface CombatFighter extends Fighter {
  id: string;
  stats: Stats;
}

interface CombatArenaProps {
  fighter1: CombatFighter;
  fighter2: CombatFighter;
  combatLog: CombatLog[];
  winnerId: string;
  onComplete?: () => void;
}

interface FloatText {
  id: number;
  damage: number;
  type: "hit" | "crit" | "dodge" | "block" | "counter";
  side: "left" | "right";
}

function ArenaBackground() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 800 400"
      preserveAspectRatio="xMidYMid slice"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Sky gradient */}
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f0c29" />
          <stop offset="50%" stopColor="#302b63" />
          <stop offset="100%" stopColor="#24243e" />
        </linearGradient>
      </defs>
      <rect width="800" height="400" fill="url(#sky)" />

      {/* Stars */}
      {[
        [50,30],[120,60],[200,20],[300,50],[450,25],[550,55],[650,35],[720,65],
        [80,80],[180,90],[350,75],[500,85],[600,70],[750,45],[100,45],[400,40],
        [250,35],[520,30],[680,80],[150,15],[380,65],[470,50],[580,40],[700,20],
      ].map(([x, y], i) => (
        <rect key={`s${i}`} x={x} y={y} width={2} height={2} fill="#ffffff" opacity={0.6 + (i % 3) * 0.15} />
      ))}

      {/* Moon */}
      <circle cx="680" cy="60" r="18" fill="#fde68a" opacity={0.9} />
      <circle cx="686" cy="56" r="16" fill="#0f0c29" />

      {/* Distant mountains */}
      <polygon points="0,280 80,200 160,250 240,190 320,240 400,210 480,230 560,195 640,220 720,200 800,260 800,280" fill="#1a1a3e" />
      <polygon points="0,290 100,230 200,260 300,220 400,250 500,230 600,255 700,225 800,270 800,290" fill="#22224a" />

      {/* Arena floor - stone tiles */}
      <rect x="0" y="280" width="800" height="120" fill="#2d2d4a" />

      {/* Stone tile lines horizontal */}
      {[
        { y: 310, color: "#252545" },
        { y: 345, color: "#252545" },
        { y: 375, color: "#252545" },
      ].map((line, i) => (
        <rect key={`h${i}`} x="0" y={line.y} width="800" height="2" fill={line.color} />
      ))}

      {/* Stone tile lines vertical */}
      {Array.from({ length: 21 }, (_, i) => (
        <rect
          key={`v${i}`}
          x={i * 40}
          y={280}
          width="2"
          height="120"
          fill="#252545"
        />
      ))}

      {/* Arena border walls - left */}
      <rect x="0" y="220" width="40" height="180" fill="#3d3d5c" />
      <rect x="0" y="215" width="44" height="8" fill="#4a4a6a" />
      <rect x="2" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="14" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="26" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="2" y="255" width="8" height="20" fill="#4a4a6a" />
      <rect x="14" y="255" width="8" height="20" fill="#4a4a6a" />
      <rect x="26" y="255" width="8" height="20" fill="#4a4a6a" />

      {/* Arena border walls - right */}
      <rect x="760" y="220" width="40" height="180" fill="#3d3d5c" />
      <rect x="756" y="215" width="44" height="8" fill="#4a4a6a" />
      <rect x="762" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="774" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="786" y="225" width="8" height="20" fill="#4a4a6a" />
      <rect x="762" y="255" width="8" height="20" fill="#4a4a6a" />
      <rect x="774" y="255" width="8" height="20" fill="#4a4a6a" />
      <rect x="786" y="255" width="8" height="20" fill="#4a4a6a" />

      {/* Torches left */}
      {[
        { x: 30, y: 200 },
      ].map((t, i) => (
        <g key={`tl${i}`}>
          <rect x={t.x - 3} y={t.y} width="6" height="20" fill="#8b6c42" />
          <rect x={t.x - 6} y={t.y - 2} width="12" height="4" fill="#a0845c" />
          <ellipse cx={t.x} cy={t.y - 8} rx="6" ry="8" fill="#f97316" opacity={0.9} />
          <ellipse cx={t.x} cy={t.y - 10} rx="4" ry="5" fill="#fbbf24" opacity={0.9} />
          <ellipse cx={t.x} cy={t.y - 12} rx="2" ry="3" fill="#fef3c7" />
        </g>
      ))}

      {/* Torches right */}
      {[
        { x: 770, y: 200 },
      ].map((t, i) => (
        <g key={`tr${i}`}>
          <rect x={t.x - 3} y={t.y} width="6" height="20" fill="#8b6c42" />
          <rect x={t.x - 6} y={t.y - 2} width="12" height="4" fill="#a0845c" />
          <ellipse cx={t.x} cy={t.y - 8} rx="6" ry="8" fill="#f97316" opacity={0.9} />
          <ellipse cx={t.x} cy={t.y - 10} rx="4" ry="5" fill="#fbbf24" opacity={0.9} />
          <ellipse cx={t.x} cy={t.y - 12} rx="2" ry="3" fill="#fef3c7" />
        </g>
      ))}

      {/* Center floor decoration - circle */}
      <ellipse cx="400" cy="330" rx="60" ry="15" fill="none" stroke="#3d3d6a" strokeWidth="2" />
      <ellipse cx="400" cy="330" rx="40" ry="10" fill="none" stroke="#3d3d6a" strokeWidth="1" />
      <rect x="398" y="315" width="4" height="30" fill="#3d3d6a" />
    </svg>
  );
}

export default function CombatArena({
  fighter1,
  fighter2,
  combatLog,
  winnerId,
  onComplete,
}: CombatArenaProps) {
  const [step, setStep] = useState(-1);
  const [f1Hp, setF1Hp] = useState(fighter1.maxHp);
  const [f2Hp, setF2Hp] = useState(fighter2.maxHp);
  const [f1Pose, setF1Pose] = useState<Pose>("idle");
  const [f2Pose, setF2Pose] = useState<Pose>("idle");
  const [actionText, setActionText] = useState("");
  const [roundText, setRoundText] = useState("");
  const [showWinner, setShowWinner] = useState(false);
  const [floats, setFloats] = useState<FloatText[]>([]);

  const f1Ref = useRef<HTMLDivElement>(null);
  const f2Ref = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const floatId = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addFloat = useCallback(
    (damage: number, type: FloatText["type"], side: FloatText["side"]) => {
      const id = floatId.current++;
      setFloats((prev) => [...prev.slice(-5), { id, damage, type, side }]);
      setTimeout(() => {
        setFloats((prev) => prev.filter((f) => f.id !== id));
      }, 900);
    },
    [],
  );

  useEffect(() => {
    if (combatLog.length === 0) return;

    const stepDelay = 1000;

    const startTimeout = setTimeout(() => {
      let currentStep = 0;

      intervalRef.current = setInterval(() => {
        if (currentStep >= combatLog.length) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setTimeout(() => {
            setShowWinner(true);
            if (winnerId === "bruto1") {
              setF1Pose("victory");
              setF2Pose("defeat");
            } else {
              setF2Pose("victory");
              setF1Pose("defeat");
            }
            setTimeout(() => onComplete?.(), 1500);
          }, 600);
          return;
        }

        const entry = combatLog[currentStep];
        const isF1Attacking = entry.attacker === fighter1.name;
        setStep(currentStep);
        setRoundText(`Ronda ${entry.round}`);

        const atkEl = isF1Attacking ? f1Ref.current : f2Ref.current;
        const defEl = isF1Attacking ? f2Ref.current : f1Ref.current;
        const atkDir = isF1Attacking ? 1 : -1;

        // Phase 1: Attacker lunges forward with big movement
        if (isF1Attacking) {
          setF1Pose("attack");
          if (!entry.dodged && !entry.blocked) setF2Pose("hurt");
        } else {
          setF2Pose("attack");
          if (!entry.dodged && !entry.blocked) setF1Pose("hurt");
        }

        if (atkEl) {
          animate(atkEl, {
            translateX: [0, atkDir * 140],
            duration: 200,
            ease: "outQuad",
          });
        }

        // Phase 2: Impact + effects at 200ms
        setTimeout(() => {
          if (entry.dodged) {
            setActionText(`${entry.attacker} ataca — ESQUIVADO!`);
            addFloat(0, "dodge", isF1Attacking ? "right" : "left");
            // Defender dodges sideways
            if (defEl) {
              animate(defEl, {
                translateY: [0, -30, 0],
                duration: 400,
                ease: "outQuad",
              });
            }
          } else if (entry.blocked) {
            setActionText(
              `${entry.attacker}${entry.weapon ? ` [${entry.weapon}]` : ""} — Bloqueado! (${entry.damage})`,
            );
            addFloat(entry.damage, "block", isF1Attacking ? "right" : "left");
            // Defender slides back from impact
            if (defEl) {
              animate(defEl, {
                translateX: [0, -atkDir * 20, 0],
                duration: 300,
                ease: "outQuad",
              });
            }
          } else {
            setActionText(
              entry.critical
                ? `${entry.attacker}${entry.weapon ? ` [${entry.weapon}]` : ""} — ${entry.damage} CRITICO!`
                : `${entry.attacker}${entry.weapon ? ` [${entry.weapon}]` : ""} — ${entry.damage} daño`,
            );
            addFloat(entry.damage, entry.critical ? "crit" : "hit", isF1Attacking ? "right" : "left");

            // Defender gets knocked back
            if (defEl) {
              const knockback = entry.critical ? 40 : 20;
              animate(defEl, {
                translateX: [0, -atkDir * knockback, 0],
                opacity: [1, 0.3, 1],
                duration: 400,
                ease: "outQuad",
              });
            }

            // Screen shake
            if (arenaRef.current) {
              const shake = entry.critical ? 8 : 4;
              animate(arenaRef.current, {
                translateX: [0, -shake, shake, -shake, shake, 0],
                duration: 200,
              });
            }
          }

          // Update HP
          if (isF1Attacking) {
            setF2Hp(entry.targetHp);
          } else {
            setF1Hp(entry.targetHp);
          }

          if (entry.counterAttack) {
            addFloat(0, "counter", isF1Attacking ? "left" : "right");
          }
        }, 220);

        // Phase 3: Attacker returns to position at 450ms
        setTimeout(() => {
          if (atkEl) {
            animate(atkEl, {
              translateX: 0,
              duration: 250,
              ease: "inQuad",
            });
          }
        }, 450);

        // Phase 4: Reset poses
        setTimeout(() => {
          setF1Pose("idle");
          setF2Pose("idle");
        }, 700);

        currentStep++;
      }, stepDelay);
    }, 500);

    return () => {
      clearTimeout(startTimeout);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [combatLog, fighter1.name, fighter2.name, winnerId, addFloat, onComplete]);

  const winnerName = winnerId === "bruto1" ? fighter1.name : fighter2.name;

  return (
    <div
      ref={arenaRef}
      className="w-full rounded-lg overflow-hidden"
      style={{
        position: "relative",
        aspectRatio: "2 / 1",
        minHeight: "350px",
      }}
    >
      {/* Pixel art arena background */}
      <ArenaBackground />

      {/* HP Bars */}
      <div className="absolute top-3 left-4 right-4 flex gap-4 z-10">
        <div className="flex-1">
          <CombatHPBar
            current={f1Hp}
            max={fighter1.maxHp}
            label={fighter1.name}
            side="left"
          />
        </div>
        <div className="flex-1">
          <CombatHPBar
            current={f2Hp}
            max={fighter2.maxHp}
            label={fighter2.name}
            side="right"
          />
        </div>
      </div>

      {/* Round text */}
      {roundText && (
        <div
          className="absolute top-14 left-1/2 -translate-x-1/2 z-10"
          style={{
            color: "#fbbf24",
            fontSize: "12px",
            fontFamily: "'Press Start 2P', monospace",
            textShadow: "2px 2px 0 #000",
          }}
        >
          {roundText}
        </div>
      )}

      {/* Fighters */}
      <div className="absolute inset-0 flex items-end justify-around px-16 pb-16 pt-16">
        <div ref={f1Ref} className="flex flex-col items-center" style={{ willChange: "transform" }}>
          <BrutoAvatar
            seed={fighter1.id}
            stats={fighter1.stats}
            pose={f1Pose}
            size={6}
          />
        </div>
        <div ref={f2Ref} className="flex flex-col items-center" style={{ willChange: "transform" }}>
          <BrutoAvatar
            seed={fighter2.id}
            stats={fighter2.stats}
            pose={f2Pose}
            size={6}
            flipped
          />
        </div>
      </div>

      {/* Action text */}
      {actionText && step >= 0 && (
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center z-10 whitespace-nowrap"
          style={{
            color: "#d1d5db",
            fontSize: "10px",
            fontFamily: "'Press Start 2P', monospace",
            textShadow: "2px 2px 0 #000, -1px -1px 0 #000",
            background: "rgba(0,0,0,0.5)",
            padding: "4px 12px",
            borderRadius: "4px",
          }}
        >
          {actionText}
        </div>
      )}

      {/* Winner overlay */}
      {showWinner && (
        <div className="absolute inset-0 flex items-center justify-center z-20"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <span
            style={{
              color: winnerId === "bruto1" ? "#ef4444" : "#3b82f6",
              fontSize: "20px",
              fontFamily: "'Press Start 2P', monospace",
              textShadow: "3px 3px 0 #000, -1px -1px 0 #000",
              animation: "winnerPop 0.6s ease-out",
            }}
          >
            GANADOR: {winnerName}!
          </span>
        </div>
      )}

      {/* Floating damage numbers */}
      {floats.map((f) => (
        <FloatingDamage
          key={f.id}
          damage={f.damage}
          type={f.type}
          side={f.side}
          id={f.id}
        />
      ))}

      <style>{`
        @keyframes winnerPop {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.3); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
