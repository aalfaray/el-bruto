import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/8bit/card";
import { Button } from "@/components/ui/8bit/button";
import { Badge } from "@/components/ui/8bit/badge";
import { BrutoAvatar } from "@/components/bruto";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/8bit/tabs";
import HealthBar from "@/components/ui/8bit/health-bar";
import XpBar from "@/components/ui/8bit/xp-bar";
import {
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemGroup,
} from "@/components/ui/8bit/item";
import "@/components/ui/8bit/styles/retro.css";

interface Stats {
  fuerza: number;
  agilidad: number;
  velocidad: number;
  resistencia: number;
}

interface HiddenStats {
  iniciativa: number;
  multigolpe: number;
  contraataque: number;
  evasion: number;
  anticipo: number;
  bloqueo: number;
  blindaje: number;
  desarme: number;
  precision: number;
  exactitud: number;
}

interface Ability {
  id: string;
  name: string;
  type: "pasiva" | "super" | "booster" | "talento";
  description: string;
}

interface Weapon {
  id: string;
  name: string;
  category: string;
  damage: number;
  speed: number;
}

interface Pet {
  id: string;
  name: string;
  type: "dog" | "panther" | "bear";
  damage: number;
  resistancePenalty: number;
}

interface Bruto {
  id: string;
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  stats: Stats;
  hiddenStats: HiddenStats;
  maxHp: number;
  abilities: Ability[];
  weapons: Weapon[];
  pet: Pet | null;
  victories: number;
  defeats: number;
}

const STAT_LABELS: Record<string, string> = {
  fuerza: "FUE",
  agilidad: "AGI",
  velocidad: "VEL",
  resistencia: "RES",
};

const STAT_COLORS: Record<string, string> = {
  fuerza: "bg-red-500",
  agilidad: "bg-green-500",
  velocidad: "bg-blue-500",
  resistencia: "bg-yellow-500",
};

const HIDDEN_STAT_LABELS: Record<string, string> = {
  iniciativa: "INI",
  multigolpe: "MULTI",
  contraataque: "CTR",
  evasion: "EVA",
  anticipo: "ANT",
  bloqueo: "BLO",
  blindaje: "BLI",
  desarme: "DES",
  precision: "PRE",
  exactitud: "EXA",
};

const ABILITY_COLORS: Record<string, string> = {
  super: "bg-purple-700 text-purple-100",
  booster: "bg-yellow-700 text-yellow-100",
  talento: "bg-red-700 text-red-100",
  pasiva: "bg-blue-700 text-blue-100",
};

const PET_EMOJI: Record<string, string> = {
  dog: "\u{1F415}",
  panther: "\u{1F406}",
  bear: "\u{1F43B}",
};

export default function DojoPage() {
  const [params] = useSearchParams();
  const brutoId = params.get("id");
  const [bruto, setBruto] = useState<Bruto | null>(null);

  useEffect(() => {
    if (!brutoId) return;
    fetch(`/api/brutos/${brutoId}`)
      .then((r) => r.json())
      .then(setBruto)
      .catch(console.error);
  }, [brutoId]);

  if (!bruto) {
    return (
      <div className="text-center p-12 text-muted-foreground retro">
        Selecciona un bruto desde la pagina principal
      </div>
    );
  }

  const xpPercent = Math.round((bruto.xp / bruto.xpToNext) * 100);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header Card */}
      <Card font="retro">
        <CardContent font="retro" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <BrutoAvatar seed={bruto.id} stats={bruto.stats} size={6} />
              <div>
                <h1 className="text-2xl font-bold retro">{bruto.name}</h1>
                <Badge font="retro" variant="secondary" className="text-yellow-400 mt-1">
                  Nivel {bruto.level}
                </Badge>
              </div>
            </div>
            <div className="text-right retro text-sm">
              <div className="text-green-400">{bruto.victories} victorias</div>
              <div className="text-red-400">{bruto.defeats} derrotas</div>
            </div>
          </div>

          {/* XP Bar */}
          <div className="mb-4">
            <div className="flex justify-between retro text-xs text-muted-foreground mb-2">
              <span>XP</span>
              <span>{bruto.xp} / {bruto.xpToNext}</span>
            </div>
            <XpBar value={xpPercent} variant="retro" />
          </div>

          {/* HP */}
          <div className="flex items-center gap-3">
            <span className="retro text-xs text-muted-foreground">PV</span>
            <HealthBar value={100} variant="retro" className="flex-1" />
            <span className="retro text-sm font-bold text-red-400">{bruto.maxHp}</span>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="stats" font="retro">
        <TabsList>
          <TabsTrigger value="stats" className="retro text-xs">Stats</TabsTrigger>
          <TabsTrigger value="abilities" className="retro text-xs">Habilidades</TabsTrigger>
          <TabsTrigger value="equipment" className="retro text-xs">Equipo</TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Main Stats */}
            <Card font="retro">
              <CardHeader font="retro">
                <CardTitle font="retro" className="retro text-sm">Stats Principales</CardTitle>
              </CardHeader>
              <CardContent font="retro" className="space-y-3">
                {Object.entries(bruto.stats).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="retro text-xs w-10 text-muted-foreground">{STAT_LABELS[key]}</span>
                    <div className="flex-1">
                      <HealthBar
                        value={Math.min((val / 50) * 100, 100)}
                        variant="retro"
                        props={{ progressBg: STAT_COLORS[key] }}
                      />
                    </div>
                    <span className="retro text-sm font-bold w-8 text-right">{val}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Hidden Stats */}
            <Card font="retro">
              <CardHeader font="retro">
                <CardTitle font="retro" className="retro text-sm">Stats Ocultos</CardTitle>
              </CardHeader>
              <CardContent font="retro">
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(bruto.hiddenStats).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex justify-between items-center border border-border px-2 py-1"
                    >
                      <span className="retro text-[9px] text-muted-foreground">{HIDDEN_STAT_LABELS[key]}</span>
                      <span className="retro text-xs font-bold">{val}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="abilities" className="mt-4">
          <Card font="retro">
            <CardHeader font="retro">
              <CardTitle font="retro" className="retro text-sm">Habilidades</CardTitle>
            </CardHeader>
            <CardContent font="retro">
              {bruto.abilities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {bruto.abilities.map((a) => (
                    <Badge
                      key={a.id}
                      font="retro"
                      className={`${ABILITY_COLORS[a.type]} cursor-help`}
                      title={a.description}
                    >
                      {a.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground retro text-xs">Sin habilidades aun. Sube de nivel para obtenerlas.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equipment" className="mt-4">
          <div className="space-y-6">
            {/* Weapons */}
            <Card font="retro">
              <CardHeader font="retro">
                <CardTitle font="retro" className="retro text-sm">Armas</CardTitle>
              </CardHeader>
              <CardContent font="retro">
                {bruto.weapons.length > 0 ? (
                  <ItemGroup>
                    {bruto.weapons.map((w) => (
                      <Item key={w.id} variant="outline" font="retro" size="sm">
                        <ItemContent>
                          <ItemTitle className="retro text-xs">{w.name}</ItemTitle>
                          <ItemDescription className="retro text-[9px]">
                            {w.category} | DMG: {w.damage} | VEL: {w.speed}
                          </ItemDescription>
                        </ItemContent>
                      </Item>
                    ))}
                  </ItemGroup>
                ) : (
                  <p className="text-muted-foreground retro text-xs">Sin armas.</p>
                )}
              </CardContent>
            </Card>

            {/* Pet */}
            {bruto.pet && (
              <Card font="retro">
                <CardHeader font="retro">
                  <CardTitle font="retro" className="retro text-sm">Mascota</CardTitle>
                </CardHeader>
                <CardContent font="retro">
                  <div className="flex items-center gap-4 border border-border p-3">
                    <span className="text-4xl">{PET_EMOJI[bruto.pet.type]}</span>
                    <div>
                      <div className="font-bold retro text-sm">{bruto.pet.name}</div>
                      <div className="retro text-[9px] text-muted-foreground">
                        DMG: {bruto.pet.damage} | Penalizacion RES: -{bruto.pet.resistancePenalty}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Fight button */}
      <div className="text-center">
        <Button
          font="retro"
          className="bg-red-600 hover:bg-red-700 text-white"
          asChild
        >
          <a href={`/arena?brutoId=${bruto.id}`}>
            Pelear en la Arena
          </a>
        </Button>
      </div>
    </div>
  );
}
