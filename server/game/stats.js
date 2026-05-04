import { ABILITIES } from "./abilities.js";
import { WEAPONS } from "./weapons.js";
import { PETS } from "./pets.js";

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function calcMaxHp(level, resistance) {
  const baseHp = Math.floor((level - 1) * 1.5 + 50);
  const compHp = resistance * 6;
  return baseHp + compHp;
}

export function calcXpToNext(level) {
  return Math.floor(50 + level * 25 + level * level * 2);
}

export function rollHiddenStats(level) {
  const bonus = Math.floor(level / 5);
  return {
    iniciativa: rand(3, 8) + bonus,
    multigolpe: rand(2, 6) + bonus,
    contraataque: rand(2, 5) + bonus,
    evasion: rand(3, 7) + bonus,
    anticipo: rand(2, 5) + bonus,
    bloqueo: rand(3, 7) + bonus,
    blindaje: rand(1, 4),
    desarme: rand(1, 5) + bonus,
    precision: rand(5, 10) + bonus,
    exactitud: rand(2, 6) + bonus,
  };
}

export function createInitialStats() {
  return {
    fuerza: rand(2, 5),
    agilidad: rand(2, 5),
    velocidad: rand(2, 5),
    resistencia: rand(2, 5),
  };
}

export function rollReward(bruto) {
  const level = bruto.level;
  const roll = Math.random();
  const p = adjustProbabilities(level);

  if (roll < p.stat) return rollStatReward();
  if (roll < p.ability) return rollAbilityReward(level);
  if (roll < p.weapon) return rollWeaponReward();
  return rollPetReward();
}

function adjustProbabilities(level) {
  const statP = Math.max(0.30, 0.55 - level * 0.005);
  const abilityP = statP + 0.25;
  const weaponP = abilityP + 0.15;
  return { stat: statP, ability: abilityP, weapon: weaponP };
}

function rollStatReward() {
  const stats = ["fuerza", "agilidad", "velocidad", "resistencia"];
  const stat = stats[rand(0, 3)];
  const amount = Math.random() < 0.3 ? 2 : 1;
  return { type: "stat", stat, amount, display: `+${amount} ${stat.charAt(0).toUpperCase() + stat.slice(1)}` };
}

function rollAbilityReward(level) {
  let pool;
  if (level < 5) pool = ABILITIES.filter((a) => a.rarity === "comun");
  else if (level < 10) pool = ABILITIES.filter((a) => a.rarity === "comun" || a.rarity === "raro");
  else if (level < 20) pool = ABILITIES.filter((a) => a.rarity !== "legendario");
  else pool = ABILITIES;

  const ability = pool[rand(0, pool.length - 1)];
  return { type: "ability", abilityId: ability.id, ability, display: `Habilidad: ${ability.name}` };
}

function rollWeaponReward() {
  const weapon = WEAPONS[rand(0, WEAPONS.length - 1)];
  return { type: "weapon", weaponId: weapon.id, weapon, display: `Arma: ${weapon.name}` };
}

function rollPetReward() {
  const pet = PETS[rand(0, PETS.length - 1)];
  return { type: "pet", petId: pet.id, pet, display: `Mascota: ${pet.name}` };
}

export function applyReward(bruto, reward) {
  switch (reward.type) {
    case "stat":
      bruto.stats[reward.stat] += reward.amount;
      break;
    case "ability":
      if (!bruto.abilityIds.includes(reward.abilityId)) {
        bruto.abilityIds.push(reward.abilityId);
      }
      break;
    case "weapon":
      if (!bruto.weaponIds.includes(reward.weaponId)) {
        bruto.weaponIds.push(reward.weaponId);
      }
      break;
    case "pet":
      if (!bruto.petId) {
        bruto.petId = reward.petId;
        bruto.stats.resistencia -= reward.pet.resistancePenalty;
        if (bruto.stats.resistencia < 1) bruto.stats.resistencia = 1;
      }
      break;
  }
  bruto.maxHp = calcMaxHp(bruto.level, bruto.stats.resistencia);
  bruto.hiddenStats = rollHiddenStats(bruto.level);
}

export { rand };
