import type { Stats } from "@/game/types";
import { createRng } from "@/lib/seeded-random";

export type Pose = "idle" | "attack" | "hurt" | "victory" | "defeat";

interface Pixel {
  x: number;
  y: number;
  color: string;
  region: string;
}

const SKIN_COLORS = [
  "#f5c6a0", "#e8b88a", "#d4a373", "#c49068",
  "#a0724a", "#8b6040", "#f0d5b0", "#e0c098",
  "#2d2d2d", "#4a4a4a", "#8be9c8", "#98d4a8",
  "#c8a4e8", "#a878c8",
];

const HAIR_COLORS = [
  "#1a1a2e", "#4a3728", "#8b4513", "#d4a373",
  "#ef4444", "#3b82f6", "#22c55e", "#a855f7",
  "#fbbf24", "#f97316", "#ec4899", "#06b6d4",
];

const OUTFIT_COLORS = [
  "#ef4444", "#3b82f6", "#22c55e", "#f59e0b",
  "#a855f7", "#ec4899", "#06b6d4", "#f97316",
  "#1a1a2e", "#374151", "#4a1942", "#2d3436",
  "#ffd700", "#c0c0c0", "#b87333", "#708090",
];

const EYE_COLORS = [
  "#ffffff", "#fbbf24", "#ef4444", "#60a5fa",
  "#22c55e", "#a855f7", "#1a1a2e", "#ff6b6b",
];

const OUTLINE = "#1a1a2e";
const TRANSPARENT = "transparent";

// El canvas es 24x32 paradar espacio completo
const CANVAS_W = 24;
const CANVAS_H = 32;
const CENTER_X = 12;

interface Components {
  hairStyle: number;
  hairColor: number;
  skinColor: number;
  outfitColor: number;
  weapon: number;
  accessory: number;
  faceStyle: number;
}

function rollComponents(rng: () => number): Components {
  return {
    hairStyle: Math.floor(rng() * 10),
    hairColor: Math.floor(rng() * HAIR_COLORS.length),
    skinColor: Math.floor(rng() * SKIN_COLORS.length),
    outfitColor: Math.floor(rng() * OUTFIT_COLORS.length),
    weapon: Math.floor(rng() * 12),
    accessory: Math.floor(rng() * 10),
    faceStyle: Math.floor(rng() * 8),
  };
}

// Dibujar un pixel con seguridad dentro del canvas
function px(pixels: Pixel[], x: number, y: number, color: string, region: string) {
  if (x >= 0 && x < CANVAS_W && y >= 0 && y < CANVAS_H) {
    pixels.push({ x, y, color, region });
  }
}

// Dibujar línea horizontal
function fillRow(pixels: Pixel[], cx: number, y: number, w: number, color: string, region: string) {
  for (let x = cx - w; x <= cx + w; x++) {
    px(pixels, x, y, color, region);
  }
}

// Dibujar cuadrado con outline
function fillBox(
  pixels: Pixel[], cx: number, y: number, w: number, h: number,
  fillColor: string, outlineColor: string, region: string
) {
  for (let dy = 0; dy < h; dy++) {
    for (let x = cx - w; x <= cx + w; x++) {
      const isOutline = x === cx - w || x === cx + w || dy === 0 || dy === h - 1;
      px(pixels, x, y + dy, isOutline ? outlineColor : fillColor, region);
    }
  }
}

function drawFace(
  pixels: Pixel[], cx: number, components: Components, skin: string, hairColor: string, outfit: string
) {
  // === CABEZA (y: 2-9) ===
  const headTop = 2;
  const headH = 8;

  // Forma de la cabeza - ovalada
  for (let dy = 0; dy < headH; dy++) {
    const w = dy < 2 ? 4 : dy < 5 ? 5 : dy < 7 ? 4 : 3;
    const y = headTop + dy;
    for (let dx = -w; dx <= w; dx++) {
      const edge = Math.abs(dx) === w;
      px(pixels, cx + dx, y, edge ? OUTLINE : skin, "head");
    }
  }

  // === PELO ===
  const hairStyles: Array<() => void> = [
    // 0: Sin pelo
    () => {},
    // 1: Pelo corto
    () => {
      for (let x = cx - 4; x <= cx + 4; x++) px(pixels, x, headTop, hairColor, "hair");
      for (let x = cx - 3; x <= cx + 3; x++) px(pixels, x, headTop - 1, hairColor, "hair");
    },
    // 2: Spiky
    () => {
      for (let x = cx - 3; x <= cx + 3; x++) px(pixels, x, headTop, hairColor, "hair");
      px(pixels, cx - 2, headTop - 1, hairColor, "hair");
      px(pixels, cx, headTop - 2, hairColor, "hair");
      px(pixels, cx + 2, headTop - 1, hairColor, "hair");
    },
    // 3: Largo con cola
    () => {
      for (let x = cx - 4; x <= cx + 4; x++) px(pixels, x, headTop, hairColor, "hair");
      for (let x = cx - 3; x <= cx + 3; x++) px(pixels, x, headTop - 1, hairColor, "hair");
      for (let y = headTop + headH; y <= headTop + headH + 5; y++) {
        px(pixels, cx + 4, y, hairColor, "hair");
      }
    },
    // 4: Cuernos
    () => {
      px(pixels, cx - 5, headTop, OUTLINE, "hair");
      px(pixels, cx - 6, headTop - 2, OUTLINE, "hair");
      px(pixels, cx + 5, headTop, OUTLINE, "hair");
      px(pixels, cx + 6, headTop - 2, OUTLINE, "hair");
    },
    // 5: Capucha
    () => {
      for (let x = cx - 5; x <= cx + 5; x++) px(pixels, x, headTop, outfit, "hair");
      px(pixels, cx - 5, headTop + 1, outfit, "hair");
      px(pixels, cx + 5, headTop + 1, outfit, "hair");
      px(pixels, cx - 6, headTop + 2, outfit, "hair");
      px(pixels, cx + 6, headTop + 2, outfit, "hair");
    },
    // 6: Mohawk
    () => {
      for (let x = cx - 1; x <= cx + 1; x++) px(pixels, x, headTop, hairColor, "hair");
      for (let y = headTop - 1; y >= headTop - 4; y--) {
        for (let x = cx - 1; x <= cx + 1; x++) px(pixels, x, y, hairColor, "hair");
      }
    },
    // 7: Afro
    () => {
      for (let y = headTop - 1; y <= headTop + 2; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) {
          if (Math.abs(x - cx) + Math.abs(y - headTop) <= 5) {
            px(pixels, x, y, hairColor, "hair");
          }
        }
      }
    },
    // 8: Cabeza rapada con línea
    () => {
      for (let x = cx - 2; x <= cx + 2; x++) px(pixels, x, headTop + 1, hairColor, "hair");
    },
    // 9: Trenza
    () => {
      for (let x = cx - 4; x <= cx + 4; x++) px(pixels, x, headTop, hairColor, "hair");
      for (let y = headTop + headH; y <= headTop + headH + 7; y++) {
        px(pixels, cx + 4, y, hairColor, "hair");
      }
    },
  ];

  hairStyles[components.hairStyle]?.();

  // === OJOS ===
  const eyeColor = EYE_COLORS[components.faceStyle % EYE_COLORS.length];
  px(pixels, cx - 3, headTop + 3, eyeColor, "eyes");
  px(pixels, cx + 3, headTop + 3, eyeColor, "eyes");

  // Estilos especiales de ojos
  if (components.faceStyle === 1) {
    // Cejas enojadas
    px(pixels, cx - 4, headTop + 2, OUTLINE, "eyes");
    px(pixels, cx + 4, headTop + 2, OUTLINE, "eyes");
  } else if (components.faceStyle === 2) {
    // Ojos cerrados
    px(pixels, cx - 3, headTop + 3, OUTLINE, "eyes");
    px(pixels, cx + 3, headTop + 3, OUTLINE, "eyes");
  } else if (components.faceStyle === 3) {
    // Ojos rojos brillantes
    px(pixels, cx - 3, headTop + 3, "#ef4444", "eyes");
    px(pixels, cx + 3, headTop + 3, "#ef4444", "eyes");
    px(pixels, cx - 2, headTop + 3, "#fbbf24", "eyes");
    px(pixels, cx + 2, headTop + 3, "#fbbf24", "eyes");
  } else if (components.faceStyle === 4) {
    // Cicatriz
    px(pixels, cx - 4, headTop + 2, OUTLINE, "eyes");
    px(pixels, cx - 4, headTop + 3, OUTLINE, "eyes");
    px(pixels, cx - 4, headTop + 4, OUTLINE, "eyes");
  } else if (components.faceStyle === 5) {
    // Parche en ojo
    px(pixels, cx + 3, headTop + 3, OUTLINE, "eyes");
    px(pixels, cx + 4, headTop + 3, OUTLINE, "eyes");
  }

  // === BOCA ===
  if (components.faceStyle === 0) {
    px(pixels, cx, headTop + 6, OUTLINE, "mouth");
  } else if (components.faceStyle === 6) {
    // Sonrisa lobuna
    px(pixels, cx - 2, headTop + 6, OUTLINE, "mouth");
    px(pixels, cx - 1, headTop + 6, OUTLINE, "mouth");
    px(pixels, cx, headTop + 6, OUTLINE, "mouth");
    px(pixels, cx + 1, headTop + 6, OUTLINE, "mouth");
    px(pixels, cx + 2, headTop + 6, OUTLINE, "mouth");
  } else if (components.faceStyle === 7) {
    // Bozal
    for (let dx = -3; dx <= 3; dx++) {
      px(pixels, cx + dx, headTop + 6, OUTLINE, "mouth");
    }
    for (let dx = -2; dx <= 2; dx++) {
      px(pixels, cx + dx, headTop + 7, OUTLINE, "mouth");
    }
  }

  // === CUELLO ===
  for (let y = headTop + headH; y <= headTop + headH + 2; y++) {
    px(pixels, cx - 2, y, skin, "neck");
    px(pixels, cx - 1, y, skin, "neck");
    px(pixels, cx, y, skin, "neck");
    px(pixels, cx + 1, y, skin, "neck");
  }
}

function drawBody(
  pixels: Pixel[], cx: number, components: Components, stats: Stats | undefined, outfit: string, skin: string
) {
  const torsoTop = 13;
  const torsoH = 7;
  const fuerza = stats?.fuerza ?? 5;
  const resistencia = stats?.resistencia ?? 5;

  const shoulderW = 3 + Math.floor(fuerza / 4);

  // === TORSO ===
  for (let y = torsoTop; y < torsoTop + torsoH; y++) {
    const w = y === torsoTop ? shoulderW + 1 : shoulderW;
    for (let dx = -w; dx <= w; dx++) {
      const isOutline = dx === -w || dx === w;
      px(pixels, cx + dx, y, isOutline ? OUTLINE : outfit, "torso");
    }
  }

  // === HOMBRERAS ===
  const shoulderStyles: Array<() => void> = [
    // 0: Sin hombreras
    () => {},
    // 1: Hombreras de tela
    () => {
      for (let dy = 0; dy < 2; dy++) {
        px(pixels, cx - shoulderW - 2, torsoTop + dy, outfit, "shoulders");
        px(pixels, cx + shoulderW + 2, torsoTop + dy, outfit, "shoulders");
      }
    },
    // 2: Hombreras de metal
    () => {
      for (let dy = 0; dy < 3; dy++) {
        px(pixels, cx - shoulderW - 2, torsoTop + dy, "#c0c0c0", "shoulders");
        px(pixels, cx + shoulderW + 2, torsoTop + dy, "#c0c0c0", "shoulders");
      }
    },
    // 3: Hombreras con púas
    () => {
      for (let dy = 0; dy < 2; dy++) {
        px(pixels, cx - shoulderW - 3, torsoTop + dy, OUTLINE, "shoulders");
        px(pixels, cx + shoulderW + 3, torsoTop + dy, OUTLINE, "shoulders");
      }
    },
    // 4: Hombreras reales (dorado)
    () => {
      for (let dx = -shoulderW - 1; dx <= shoulderW + 1; dx++) {
        px(pixels, cx + dx, torsoTop - 1, "#ffd700", "shoulders");
      }
    },
  ];

  shoulderStyles[components.shoulderStyle % 5]?.();

  // === BRAZOS ===
  const armLen = torsoH - 2;
  for (let dy = 0; dy < armLen; dy++) {
    const ay = torsoTop + 2 + dy;
    px(pixels, cx - shoulderW - 2, ay, skin, "arm_l");
    px(pixels, cx + shoulderW + 2, ay, skin, "arm_r");
  }

  // === PIERNAS ===
  const legTop = torsoTop + torsoH + 1;
  const velocidad = stats?.velocidad ?? 5;
  const legSpread = Math.min(2, Math.floor(velocidad / 4));

  for (let dy = 0; dy < 5; dy++) {
    const ly = legTop + dy;
    px(pixels, cx - 2 - legSpread, ly, outfit, "leg_l");
    px(pixels, cx - 1 - legSpread, ly, outfit, "leg_l");
    px(pixels, cx + 1 + legSpread, ly, outfit, "leg_r");
    px(pixels, cx + 2 + legSpread, ly, outfit, "leg_r");
  }

  // === PIES ===
  const feetY = legTop + 5;
  for (let x = cx - 4 - legSpread; x <= cx - 1 - legSpread; x++) {
    px(pixels, x, feetY, OUTLINE, "feet");
  }
  for (let x = cx + 1 + legSpread; x <= cx + 4 + legSpread; x++) {
    px(pixels, x, feetY, OUTLINE, "feet");
  }
}

function drawWeapon(pixels: Pixel[], cx: number, components: Components) {
  const weaponColors = ["#c0c0c0", "#8b4513", "#4a3728", "#1a1a2e", "#ffd700", "#b87333"];
  const wColor = weaponColors[components.weapon % weaponColors.length];

  const weapons: Array<() => void> = [
    // 0: Sin arma
    () => {},
    // 1: Espada larga (a la derecha)
    () => {
      for (let y = 14; y <= 28; y++) px(pixels, cx + 5, y, wColor, "weapon");
      px(pixels, cx + 5, 13, "#ffd700", "weapon");
    },
    // 2: Hacha
    () => {
      for (let y = 14; y <= 26; y++) px(pixels, cx + 5, y, "#4a3728", "weapon");
      for (let dx = -1; dx <= 1; dx++) {
        px(pixels, cx + 5 + dx, 12, wColor, "weapon");
        px(pixels, cx + 5 + dx, 13, wColor, "weapon");
      }
      px(pixels, cx + 4, 13, wColor, "weapon");
      px(pixels, cx + 6, 13, wColor, "weapon");
    },
    // 3: Báculo
    () => {
      for (let y = 12; y <= 28; y++) px(pixels, cx + 5, y, "#4a3728", "weapon");
      px(pixels, cx + 4, 10, "#a855f7", "weapon");
      px(pixels, cx + 5, 10, "#a855f7", "weapon");
      px(pixels, cx + 6, 10, "#a855f7", "weapon");
      px(pixels, cx + 5, 9, "#a855f7", "weapon");
      px(pixels, cx + 5, 11, "#a855f7", "weapon");
    },
    // 4: Garras
    () => {
      for (let dy = 0; dy < 4; dy++) {
        px(pixels, cx + 5, 14 + dy, "#c0c0c0", "weapon");
        px(pixels, cx + 6, 14 + dy, "#c0c0c0", "weapon");
        px(pixels, cx + 7, 14 + dy, "#c0c0c0", "weapon");
      }
    },
    // 5: Martillo
    () => {
      for (let y = 15; y <= 27; y++) px(pixels, cx + 5, y, "#4a3728", "weapon");
      for (let dx = -2; dx <= 2; dx++) px(pixels, cx + 5 + dx, 12, wColor, "weapon");
      px(pixels, cx + 3, 13, wColor, "weapon");
      px(pixels, cx + 7, 13, wColor, "weapon");
    },
    // 6: Arco
    () => {
      for (let y = 12; y <= 26; y++) px(pixels, cx + 6, y, "#4a3728", "weapon");
      px(pixels, cx + 5, 12, "#4a3728", "weapon");
      px(pixels, cx + 5, 26, "#4a3728", "weapon");
    },
    // 7: Escudo
    () => {
      for (let dy = 0; dy < 5; dy++) {
        px(pixels, cx + 6, 13 + dy, "#c0c0c0", "weapon");
        px(pixels, cx + 7, 13 + dy, "#c0c0c0", "weapon");
      }
      px(pixels, cx + 6, 13, "#c0c0c0", "weapon");
      px(pixels, cx + 6, 17, "#c0c0c0", "weapon");
      px(pixels, cx + 6, 15, "#ffd700", "weapon");
    },
    // 8: Katana
    () => {
      for (let y = 12; y <= 27; y++) px(pixels, cx + 5, y, "#c0c0c0", "weapon");
      px(pixels, cx + 5, 11, "#1a1a2e", "weapon");
    },
    // 9: Lanza
    () => {
      for (let y = 10; y <= 28; y++) px(pixels, cx + 5, y, "#4a3728", "weapon");
      px(pixels, cx + 5, 9, "#c0c0c0", "weapon");
      px(pixels, cx + 4, 10, "#c0c0c0", "weapon");
      px(pixels, cx + 6, 10, "#c0c0c0", "weapon");
    },
    // 10: Cuchillos duales
    () => {
      for (let dy = 0; dy < 5; dy++) {
        px(pixels, cx + 5, 14 + dy, "#c0c0c0", "weapon");
        px(pixels, cx + 3, 14 + dy, "#c0c0c0", "weapon");
      }
    },
    // 11: Maza con púas
    () => {
      for (let y = 15; y <= 27; y++) px(pixels, cx + 5, y, "#4a3728", "weapon");
      px(pixels, cx + 5, 13, "#708090", "weapon");
      px(pixels, cx + 4, 14, "#708090", "weapon");
      px(pixels, cx + 6, 14, "#708090", "weapon");
    },
  ];

  weapons[components.weapon]?.();
}

function drawAccessory(pixels: Pixel[], cx: number, components: Components, outfit: string) {
  const accessories: Array<() => void> = [
    // 0: Sin accessory
    () => {},
    // 1: Colmillos
    () => {
      px(pixels, cx - 2, 11, "#ffffff", "accessory");
      px(pixels, cx + 2, 11, "#ffffff", "accessory");
    },
    // 2: Tatuaje facial
    () => {
      px(pixels, cx - 5, 6, "#3b82f6", "accessory");
      px(pixels, cx - 5, 7, "#3b82f6", "accessory");
      px(pixels, cx + 5, 6, "#3b82f6", "accessory");
      px(pixels, cx + 5, 7, "#3b82f6", "accessory");
    },
    // 3: Anillo de fuego
    () => {
      for (let y = 14; y <= 22; y += 2) {
        px(pixels, cx + 7, y, "#f97316", "accessory");
        px(pixels, cx + 8, y, "#fbbf24", "accessory");
      }
    },
    // 4: Cadenas
    () => {
      for (let y = 14; y <= 24; y += 2) {
        px(pixels, cx - 6, y, "#708090", "accessory");
      }
    },
    // 5: Capa ondeante
    () => {
      for (let y = 13; y <= 26; y++) {
        px(pixels, cx - 5, y, outfit, "accessory");
        if (y % 2 === 0) px(pixels, cx - 6, y, OUTLINE, "accessory");
      }
    },
    // 6: Armadura en torso
    () => {
      for (let y = 15; y <= 18; y++) {
        px(pixels, cx - 2, y, "#c0c0c0", "accessory");
        px(pixels, cx + 2, y, "#c0c0c0", "accessory");
      }
    },
    // 7: Aura mágica
    () => {
      for (let y = 10; y <= 24; y += 3) {
        px(pixels, cx + 8, y, "#a855f7", "accessory");
        px(pixels, cx + 9, y, "#a855f7", "accessory");
        px(pixels, cx - 8, y, "#a855f7", "accessory");
        px(pixels, cx - 9, y, "#a855f7", "accessory");
      }
    },
    // 8: Espinas
    () => {
      for (let y = 14; y <= 18; y++) {
        px(pixels, cx - 5, y, "#22c55e", "accessory");
        px(pixels, cx + 5, y, "#22c55e", "accessory");
      }
    },
    // 9: Corona
    () => {
      px(pixels, cx - 2, 0, "#ffd700", "accessory");
      px(pixels, cx, 0, "#ffd700", "accessory");
      px(pixels, cx + 2, 0, "#ffd700", "accessory");
      px(pixels, cx - 1, 1, "#ffd700", "accessory");
      px(pixels, cx + 1, 1, "#ffd700", "accessory");
    },
  ];

  accessories[components.accessory]?.();
}

function applyPose(pixels: Pixel[], pose: Pose): Pixel[] {
  if (pose === "idle") return pixels;

  return pixels.map((p) => {
    const np = { ...p };

    if (pose === "attack") {
      if (p.region === "arm_r") np.x += 4;
      if (p.region === "arm_l") np.x -= 2;
      if (p.region === "torso" || p.region === "shoulders") np.x += 1;
      if (p.region === "head" || p.region === "hair" || p.region === "eyes" || p.region === "mouth") np.x += 1;
      if (p.region === "neck") np.x += 1;
      if (p.region === "leg_r") np.x += 1;
      if (p.region === "leg_l") np.x -= 1;
      if (p.region === "weapon") np.x += 3;
    }

    if (pose === "hurt") {
      if (p.region === "arm_r") np.x += 2;
      if (p.region === "arm_l") np.x -= 2;
      if (p.region === "torso" || p.region === "shoulders") np.x -= 1;
      if (p.region === "head" || p.region === "hair" || p.region === "eyes" || p.region === "mouth") np.x -= 1;
      if (p.region === "neck") np.x -= 1;
    }

    if (pose === "victory") {
      if (p.region === "arm_r") { np.y -= 5; np.x += 3; }
      if (p.region === "arm_l") { np.y -= 5; np.x -= 3; }
      if (p.region === "head" || p.region === "hair") np.y -= 1;
    }

    if (pose === "defeat") {
      if (p.region === "head" || p.region === "hair") { np.y += 4; np.x -= 2; }
      if (p.region === "neck") np.y += 2;
      if (p.region === "arm_r") { np.y += 3; np.x += 3; }
      if (p.region === "arm_l") { np.y += 3; np.x -= 3; }
      if (p.region === "torso") { np.y += 1; }
    }

    return np;
  });
}

export function generateBrutoPixels(
  seed: string,
  stats: Stats | undefined,
  pose: Pose,
): Pixel[] {
  const rng = createRng(seed);
  const components = rollComponents(rng);

  const skin = SKIN_COLORS[components.skinColor];
  const hairColor = HAIR_COLORS[components.hairColor];
  const outfit = OUTFIT_COLORS[components.outfitColor];

  const pixels: Pixel[] = [];

  // Dibujar en orden (de atrás hacia adelante)
  drawAccessory(pixels, CENTER_X, components, outfit); // Primero accessory (detrás)
  drawBody(pixels, CENTER_X, components, stats, outfit, skin);
  drawFace(pixels, CENTER_X, components, skin, hairColor, outfit);
  drawWeapon(pixels, CENTER_X, components);

  const finalPixels = applyPose(pixels, pose);

  // Ajustar para centrado en viewBox
  return finalPixels.map(p => ({
    ...p,
    x: p.x,
    y: p.y,
  }));
}