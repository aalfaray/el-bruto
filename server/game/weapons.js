export const WEAPONS = [
  { id: "fan", name: "Abanico", category: "rápida", damage: 3, speed: 9 },
  { id: "leek", name: "Puerro", category: "rápida", damage: 4, speed: 9 },
  { id: "knife", name: "Cuchillo", category: "rápida", damage: 5, speed: 8 },
  { id: "whip", name: "Látigo", category: "rápida", damage: 6, speed: 7 },
  { id: "plate", name: "Plato", category: "rápida", damage: 4, speed: 8 },
  { id: "molotov", name: "Cóctel Molotov", category: "rápida", damage: 7, speed: 7 },
  { id: "bucket", name: "Cubo", category: "rápida", damage: 4, speed: 8 },

  { id: "baton", name: "Garrote", category: "larga", damage: 8, speed: 6 },
  { id: "bumps", name: "Bum-Bum", category: "larga", damage: 9, speed: 5 },
  { id: "racket", name: "Raqueta", category: "larga", damage: 8, speed: 6 },
  { id: "spear", name: "Lanza", category: "larga", damage: 10, speed: 4 },
  { id: "crowbar", name: "Palanca", category: "larga", damage: 9, speed: 5 },

  { id: "hammer", name: "Martillo", category: "pesada", damage: 14, speed: 3 },
  { id: "mammoth_bone", name: "Hueso de Mamut", category: "pesada", damage: 18, speed: 2 },
  { id: "trident", name: "Tridente", category: "pesada", damage: 15, speed: 3 },
  { id: "lan", name: "Lana", category: "pesada", damage: 13, speed: 3 },
  { id: "shell", name: "Conque", category: "pesada", damage: 14, speed: 3 },
  { id: "jaw", name: "Mandíbula", category: "pesada", damage: 16, speed: 2 },
  { id: "mug", name: "Mugre", category: "pesada", damage: 12, speed: 4 },

  { id: "shuriken", name: "Shuriken", category: "arrojadiza", damage: 6, speed: 8 },
  { id: "boomerang", name: "Boomerang", category: "arrojadiza", damage: 8, speed: 6 },

  { id: "sword", name: "Espada", category: "blanca", damage: 11, speed: 5 },
  { id: "axe", name: "Hacha", category: "blanca", damage: 14, speed: 3 },
  { id: "sabre", name: "Sable", category: "blanca", damage: 10, speed: 6 },
  { id: "machete", name: "Machete", category: "blanca", damage: 12, speed: 5 },
  { id: "dagger", name: "Daga", category: "blanca", damage: 8, speed: 7 },
];

export const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));
