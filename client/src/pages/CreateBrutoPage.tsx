import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/8bit/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/8bit/card";
import { Input } from "@/components/ui/8bit/input";
import { BrutoAvatar } from "@/components/bruto";
import "@/components/ui/8bit/styles/retro.css";

const NAMES = [
  "Destructor", "Titan", "Sombra", "Trueno", "Fenix",
  "Dragon", "Vikingo", "Samurai", "Gladiador", "Berserker",
  "Tormenta", "Demonio", "Guerrero", "Asesino", "Monstruo",
];

export default function CreateBrutoPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const randomName = () => {
    setName(NAMES[Math.floor(Math.random() * NAMES.length)]);
  };

  const createBruto = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/brutos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const bruto = await res.json();
      navigate(`/dojo?id=${bruto.id}`);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-8">
      <h1 className="text-3xl font-bold text-center mb-8 retro">Crear tu Bruto</h1>

      <Card font="retro">
        <CardHeader font="retro">
          <CardTitle font="retro" className="retro text-center">Nuevo Luchador</CardTitle>
        </CardHeader>
        <CardContent font="retro" className="space-y-6">
          <div className="mb-6">
            <label className="block text-muted-foreground mb-2 retro text-sm">
              Nombre del Bruto
            </label>
            <div className="flex gap-2">
              <Input
                font="retro"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre..."
                maxLength={20}
                className="flex-1"
              />
              <Button
                font="retro"
                variant="secondary"
                onClick={randomName}
                className="text-sm"
              >
                Dado
              </Button>
            </div>
          </div>

          <div className="text-center">
            <div className="flex justify-center mb-4">
              <BrutoAvatar seed={name || "default"} size={10} />
            </div>
            <p className="text-muted-foreground retro text-xs">
              Los stats se asignan aleatoriamente
            </p>
          </div>

          <Button
            font="retro"
            onClick={createBruto}
            disabled={!name.trim() || loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
          >
            {loading ? "Creando..." : "Crear Bruto"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
