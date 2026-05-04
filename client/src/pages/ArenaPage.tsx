import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CombatArena } from "@/components/combat";
import { BrutoAvatar } from "@/components/bruto";
import { Button } from "@/components/ui/8bit/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/8bit/card";
import { Badge } from "@/components/ui/8bit/badge";
import EnemyHealthDisplay from "@/components/ui/8bit/enemy-health-display";
import type { CombatLog, Fighter, Stats } from "@/game/types";
import "@/components/ui/8bit/styles/retro.css";

interface CombatResult {
  winner: string;
  winnerName: string;
  loserName: string;
  xpGained: number;
  leveledUp: boolean;
  newLevel?: number;
  reward?: string;
  log: CombatLog[];
  bruto1: Fighter;
  bruto2: Fighter;
}

interface BrutoSummary {
  id: string;
  name: string;
  level: number;
  stats: Stats;
  maxHp: number;
}

export default function ArenaPage() {
  const [params] = useSearchParams();
  const brutoId = params.get("brutoId");
  const [brutos, setBrutos] = useState<BrutoSummary[]>([]);
  const [opponentId, setOpponentId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CombatResult | null>(null);
  const [showCombat, setShowCombat] = useState(false);
  const [combatFinished, setCombatFinished] = useState(false);

  useEffect(() => {
    fetch("/api/brutos")
      .then((r) => r.json())
      .then(setBrutos)
      .catch(console.error);
  }, []);

  const startFight = async () => {
    if (!brutoId || !opponentId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/combat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bruto1Id: brutoId, bruto2Id: opponentId }),
      });
      const data = await res.json();
      setResult(data);
      setShowCombat(true);
      setCombatFinished(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const myBruto = brutos.find((b) => b.id === brutoId);
  const opponents = brutos.filter((b) => b.id !== brutoId);

  if (showCombat && result && myBruto) {
    const isVictory = result.winner === "bruto1";
    const oppBruto = brutos.find((b) => b.id === opponentId);

    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <CombatArena
          fighter1={{
            name: result.bruto1.name,
            maxHp: result.bruto1.maxHp,
            finalHp: result.bruto1.finalHp,
            id: brutoId || "",
            stats: myBruto.stats,
          }}
          fighter2={{
            name: result.bruto2.name,
            maxHp: result.bruto2.maxHp,
            finalHp: result.bruto2.finalHp,
            id: opponentId,
            stats: oppBruto?.stats ?? { fuerza: 3, agilidad: 3, velocidad: 3, resistencia: 3 },
          }}
          combatLog={result.log}
          winnerId={result.winner}
          onComplete={() => setCombatFinished(true)}
        />

        {combatFinished && (
        <>
        <div className="grid grid-cols-2 gap-4">
          <EnemyHealthDisplay
            enemyName={result.bruto1.name}
            currentHealth={result.bruto1.finalHp}
            maxHealth={result.bruto1.maxHp}
            variant="retro"
            size="sm"
            textColor={isVictory ? "green" : "red"}
            healthBarColor={isVictory ? "bg-green-500" : "bg-red-500"}
          />
          <EnemyHealthDisplay
            enemyName={result.bruto2.name}
            currentHealth={result.bruto2.finalHp}
            maxHealth={result.bruto2.maxHp}
            variant="retro"
            size="sm"
            textColor={!isVictory ? "green" : "red"}
            healthBarColor={!isVictory ? "bg-green-500" : "bg-red-500"}
          />
        </div>

        <Card font="retro">
          <CardContent font="retro" className="p-6 text-center">
            <h2 className={`text-2xl font-bold mb-4 retro ${isVictory ? "text-green-400" : "text-red-400"}`}>
              {isVictory ? "VICTORIA!" : "DERROTA!"}
            </h2>
            <div className="flex justify-center gap-4 retro text-sm">
              <Badge font="retro" className="bg-purple-700 text-purple-100">
                +{result.xpGained} XP
              </Badge>
              {result.leveledUp && (
                <Badge font="retro" className="bg-yellow-700 text-yellow-100">
                  Nivel {result.newLevel}! {result.reward}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card font="retro">
          <CardHeader font="retro">
            <CardTitle font="retro" className="retro text-sm">Registro de Combate</CardTitle>
          </CardHeader>
          <CardContent font="retro">
            <div className="max-h-72 overflow-y-auto space-y-0 scrollbar-thin">
              {result.log.map((entry, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2 text-xs py-2 px-3 border-b border-border/50 retro ${i % 2 === 0 ? "bg-muted/20" : ""}`}
                >
                  <span className="text-yellow-500 font-bold w-8 shrink-0">R{entry.round}</span>
                  <span className="font-bold text-foreground min-w-[80px] truncate">{entry.attacker}</span>
                  {entry.weapon && (
                    <span className="text-yellow-400 shrink-0">[{entry.weapon}]</span>
                  )}
                  <span className="text-muted-foreground shrink-0">{"→"}</span>
                  {entry.dodged ? (
                    <span className="text-blue-400 shrink-0">Esquivado!</span>
                  ) : entry.blocked ? (
                    <span className="text-gray-400 shrink-0">Bloqueado ({entry.damage})</span>
                  ) : (
                    <span className={`shrink-0 ${entry.critical ? "text-red-400 font-bold" : "text-red-300"}`}>
                      {entry.damage} dmg{entry.critical ? " CRIT!" : ""}
                    </span>
                  )}
                  {entry.counterAttack && (
                    <span className="text-orange-400 shrink-0">CTR!</span>
                  )}
                  <span className="text-muted-foreground ml-auto shrink-0">PV: {entry.targetHp}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button
            font="retro"
            variant="secondary"
            onClick={() => {
              setShowCombat(false);
              setResult(null);
              setCombatFinished(false);
            }}
          >
            Pelear de nuevo
          </Button>
        </div>
        </>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8 retro">Arena de Combate</h1>

      <Card font="retro">
        <CardContent font="retro" className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="border border-border p-4 text-center">
              <h3 className="retro text-sm font-bold mb-3">Tu Bruto</h3>
              {myBruto ? (
                <div className="space-y-3">
                  <div className="flex justify-center">
                    <BrutoAvatar
                      seed={myBruto.id}
                      stats={myBruto.stats}
                      size={5}
                    />
                  </div>
                  <div className="text-lg font-bold retro text-red-400">{myBruto.name}</div>
                  <Badge font="retro" variant="secondary" className="text-yellow-400">
                    Nv. {myBruto.level}
                  </Badge>
                  <EnemyHealthDisplay
                    enemyName="PV"
                    currentHealth={myBruto.maxHp}
                    maxHealth={myBruto.maxHp}
                    variant="retro"
                    size="sm"
                    showLevel={false}
                  />
                  <div className="retro text-[9px] text-muted-foreground">
                    FUE:{myBruto.stats.fuerza} AGI:{myBruto.stats.agilidad} VEL:{myBruto.stats.velocidad} RES:{myBruto.stats.resistencia}
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground retro text-xs">
                  Selecciona un bruto
                </div>
              )}
            </div>

            <div className="border border-border p-4 text-center">
              <h3 className="retro text-sm font-bold mb-3">Oponente</h3>
              {opponents.length > 0 ? (
                <div className="space-y-3">
                  {opponentId && (() => {
                    const opp = opponents.find((b) => b.id === opponentId);
                    if (!opp) return null;
                    return (
                      <>
                        <div className="flex justify-center">
                          <BrutoAvatar
                            seed={opp.id}
                            stats={opp.stats}
                            size={5}
                            flipped
                          />
                        </div>
                        <div className="text-lg font-bold retro text-blue-400">{opp.name}</div>
                        <EnemyHealthDisplay
                          enemyName="PV"
                          currentHealth={opp.maxHp}
                          maxHealth={opp.maxHp}
                          variant="retro"
                          size="sm"
                          showLevel={false}
                          healthBarColor="bg-blue-500"
                        />
                      </>
                    );
                  })()}
                  <select
                    value={opponentId}
                    onChange={(e) => setOpponentId(e.target.value)}
                    className="bg-muted text-foreground border border-border px-3 py-2 w-full retro text-xs"
                  >
                    <option value="">Seleccionar...</option>
                    {opponents.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} (Nv. {b.level})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="text-muted-foreground retro text-xs">
                  No hay otros brutos. Crea otro para pelear.
                </div>
              )}
            </div>
          </div>

          <Button
            font="retro"
            onClick={startFight}
            disabled={!brutoId || !opponentId || loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
          >
            {loading ? "Peleando..." : "COMBATIR!"}
          </Button>

          {opponents.length === 0 && (
            <p className="text-center text-muted-foreground retro text-xs mt-4">
              Necesitas al menos 2 brutos para pelear.{" "}
              <a href="/crear" className="text-red-400 underline">
                Crear otro
              </a>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
