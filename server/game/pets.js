export const PETS = [
  { id: "dog", name: "Perro", type: "dog", damage: 5, resistancePenalty: 2, hp: 20 },
  { id: "panther", name: "Pantera", type: "panther", damage: 10, resistancePenalty: 6, hp: 30 },
  { id: "bear", name: "Oso", type: "bear", damage: 15, resistancePenalty: 8, hp: 45 },
];

export const PET_BY_ID = Object.fromEntries(PETS.map((p) => [p.id, p]));
