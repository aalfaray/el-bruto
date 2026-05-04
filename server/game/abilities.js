export const ABILITIES = [
  { id: "artes_marciales", name: "Artes Marciales", type: "pasiva", description: "Bonus al combate sin armas (+50% daño desarmado)", rarity: "comun" },
  { id: "maestro_armas", name: "Maestro de Armas", type: "pasiva", description: "Bonus de daño con todas las armas (+3 daño)", rarity: "raro" },
  { id: "sexto_sentido", name: "6º Sentido", type: "pasiva", description: "+15% contraataque y anticipo", rarity: "raro" },
  { id: "belicoso", name: "Belicoso", type: "pasiva", description: "+20% velocidad de ataque", rarity: "comun" },
  { id: "escudo", name: "Escudo", type: "pasiva", description: "Escudo que absorbe daño igual al 20% de PV máximos", rarity: "raro" },
  { id: "armadura", name: "Armadura", type: "pasiva", description: "+3 blindaje (reduce daño recibido)", rarity: "comun" },
  { id: "piel_reforzada", name: "Piel Reforzada", type: "pasiva", description: "+2 blindaje adicional", rarity: "comun" },
  { id: "coraza", name: "Coraza", type: "pasiva", description: "+4 blindaje (capa fuerte de defensa)", rarity: "raro" },
  { id: "alma_berserk", name: "Alma de Berserk", type: "pasiva", description: "+30% daño cuando PV < 30%", rarity: "raro" },
  { id: "bailarin", name: "Bailarín", type: "pasiva", description: "+10% evasión", rarity: "comun" },
  { id: "cabeza_acero", name: "Cabeza de Acero", type: "pasiva", description: "Inmune a aturdimientos", rarity: "comun" },
  { id: "cazador", name: "Cazador", type: "pasiva", description: "+50% daño contra mascotas enemigas", rarity: "comun" },
  { id: "hipnosis", name: "Hipnosis", type: "pasiva", description: "15% probabilidad de que el oponente pierda su turno", rarity: "raro" },
  { id: "implacable", name: "Implacable", type: "pasiva", description: "Los golpes no pueden ser bloqueados (20% de las veces)", rarity: "epico" },
  { id: "intocable", name: "Intocable", type: "pasiva", description: "+15% evasión y anticipo", rarity: "epico" },
  { id: "ninja", name: "Ninja", type: "pasiva", description: "+2 velocidad, +5% evasión", rarity: "raro" },
  { id: "padawan", name: "Padawan", type: "pasiva", description: "+25% XP ganada en combate", rarity: "comun" },
  { id: "perseverante", name: "Perseverante", type: "pasiva", description: "Sobrevive con 1 PV una vez por combate", rarity: "raro" },
  { id: "sangre_caliente", name: "Sangre Caliente", type: "pasiva", description: "+1 fuerza temporal al recibir daño", rarity: "comun" },
  { id: "supervivencia", name: "Supervivencia", type: "pasiva", description: "Recupera 2 PV por ronda", rarity: "raro" },
  { id: "brazo_fuerte", name: "Brazo Fuerte", type: "pasiva", description: "+3 daño con armas pesadas", rarity: "comun" },
  { id: "punio_acero", name: "Puño de Acero", type: "pasiva", description: "+4 daño desarmado", rarity: "comun" },

  { id: "tornado_golpes", name: "Tornado de Golpes", type: "super", description: "Serie de 3-5 golpes rápidos (70% daño cada uno)", rarity: "raro" },
  { id: "punetazo_ciego", name: "Puñetazo Ciego", type: "super", description: "Daño x2.5 pero -30% precisión", rarity: "raro" },
  { id: "furia", name: "Furia", type: "super", description: "+50% daño por 3 rondas, +30% daño recibido", rarity: "raro" },
  { id: "bomba", name: "Bomba", type: "super", description: "Daño masivo igual a 40% PV enemigos", rarity: "epico" },
  { id: "golpe_heroe", name: "Golpe del Héroe", type: "super", description: "Un golpe con daño x3", rarity: "epico" },
  { id: "cabezazo", name: "Cabezazo", type: "super", description: "Daño x2, 30% prob. aturdir 1 turno", rarity: "raro" },
  { id: "golpe_gracia", name: "Golpe de Gracia", type: "super", description: "Daño x3 si enemigo < 25% PV, sino daño normal", rarity: "raro" },

  { id: "booster_fuerza", name: "Fuerza+", type: "booster", description: "+3 fuerza, +50% ganancias futuras de fuerza", rarity: "epico" },
  { id: "booster_agilidad", name: "Agilidad+", type: "booster", description: "+3 agilidad, +50% ganancias futuras de agilidad", rarity: "epico" },
  { id: "booster_velocidad", name: "Velocidad+", type: "booster", description: "+3 velocidad, +50% ganancias futuras de velocidad", rarity: "epico" },
  { id: "booster_resistencia", name: "Resistencia+", type: "booster", description: "+3 resistencia, +50% ganancias futuras de resistencia", rarity: "epico" },
  { id: "meditacion", name: "Meditación", type: "booster", description: "+5 fuerza, +150% ganancias futuras de fuerza", rarity: "legendario" },
  { id: "inmortal", name: "Inmortal", type: "booster", description: "+250% resistencia pero -25% agilidad y velocidad", rarity: "legendario" },

  { id: "leyenda_brutal", name: "Leyenda Brutal", type: "talento", description: "+2 a todos los stats principales", rarity: "legendario" },
  { id: "bofetada_norris", name: "Bofetada de Norris", type: "talento", description: "Ataque con daño x4 (una vez por combate)", rarity: "legendario" },
  { id: "diluvio", name: "Diluvio", type: "talento", description: "Lluvia de 5-8 golpes rápidos (50% daño cada uno)", rarity: "legendario" },
  { id: "choque", name: "Choque", type: "talento", description: "Impacto que reduce stats del enemigo -2 por 2 turnos", rarity: "epico" },
  { id: "llama_vengadora", name: "Llama Vengadora", type: "talento", description: "Al contraatacar, inflige daño extra de fuego (30% del daño original)", rarity: "epico" },
];

export const ABILITY_BY_ID = Object.fromEntries(ABILITIES.map((a) => [a.id, a]));

export const ABILITIES_BY_RARITY = {
  comun: ABILITIES.filter((a) => a.rarity === "comun"),
  raro: ABILITIES.filter((a) => a.rarity === "raro"),
  epico: ABILITIES.filter((a) => a.rarity === "epico"),
  legendario: ABILITIES.filter((a) => a.rarity === "legendario"),
};
