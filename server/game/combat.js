import { ABILITY_BY_ID } from "./abilities.js";
import { WEAPON_BY_ID } from "./weapons.js";
import { PET_BY_ID } from "./pets.js";
import { rand } from "./stats.js";

export function resolveCombat(bruto1, bruto2) {
  const f1 = buildFighter(bruto1, "bruto1");
  const f2 = buildFighter(bruto2, "bruto2");

  const log = [];
  let round = 0;
  const maxRounds = 100;

  while (f1.hp > 0 && f2.hp > 0 && round < maxRounds) {
    round++;

    const f1Attacks = calcAttacksPerRound(f1, f2);
    const f2Attacks = calcAttacksPerRound(f2, f1);
    const f1First = f1.hiddenStats.iniciativa >= f2.hiddenStats.iniciativa;

    const order = f1First
      ? [{ atk: f1, def: f2, count: f1Attacks }, { atk: f2, def: f1, count: f2Attacks }]
      : [{ atk: f2, def: f1, count: f2Attacks }, { atk: f1, def: f2, count: f1Attacks }];

    for (const step of order) {
      for (let i = 0; i < step.count; i++) {
        if (step.atk.hp <= 0 || step.def.hp <= 0) break;

        const result = resolveAttack(step.atk, step.def);
        log.push({
          round,
          attacker: step.atk.name,
          weapon: result.weaponName,
          damage: result.damage,
          targetHp: Math.max(0, step.def.hp),
          dodged: result.dodged,
          blocked: result.blocked,
          critical: result.critical,
          counterAttack: result.counterAttack,
        });

        if (result.counterAttack && step.def.hp > 0) {
          const counterResult = resolveAttack(step.def, step.atk, 0.6);
          if (counterResult.damage > 0) {
            log.push({
              round,
              attacker: step.def.name,
              weapon: counterResult.weaponName,
              damage: counterResult.damage,
              targetHp: Math.max(0, step.atk.hp),
              dodged: false,
              blocked: false,
              critical: counterResult.critical,
              counterAttack: false,
            });
          }
        }
      }
    }

    if (f1.abilities.supervivencia) f1.hp = Math.min(f1.maxHp, f1.hp + 2);
    if (f2.abilities.supervivencia) f2.hp = Math.min(f2.maxHp, f2.hp + 2);
  }

  const winnerId = f1.hp > 0 ? "bruto1" : "bruto2";

  return {
    winner: winnerId,
    winnerName: winnerId === "bruto1" ? bruto1.name : bruto2.name,
    loserName: winnerId === "bruto1" ? bruto2.name : bruto1.name,
    log,
    bruto1: { name: bruto1.name, maxHp: f1.maxHp, finalHp: Math.max(0, f1.hp) },
    bruto2: { name: bruto2.name, maxHp: f2.maxHp, finalHp: Math.max(0, f2.hp) },
  };
}

function buildFighter(bruto, id) {
  const weapons = bruto.weaponIds.map((wid) => WEAPON_BY_ID[wid]).filter(Boolean);
  const abilities = {};
  for (const aid of bruto.abilityIds) {
    const ab = ABILITY_BY_ID[aid];
    if (ab) abilities[aid] = true;
  }

  const shieldHp = abilities.escudo ? Math.floor(bruto.maxHp * 0.2) : 0;

  return {
    id,
    name: bruto.name,
    hp: bruto.maxHp,
    maxHp: bruto.maxHp,
    shieldHp,
    stats: { ...bruto.stats },
    hiddenStats: { ...bruto.hiddenStats },
    weapons,
    abilities,
    pet: bruto.petId ? PET_BY_ID[bruto.petId] : null,
    persevereUsed: false,
    furiaTurns: 0,
  };
}

function calcAttacksPerRound(fighter, opponent) {
  let base = 1;
  const speed = fighter.stats.velocidad;

  if (speed >= 8) base = 3;
  else if (speed >= 5) base = 2;

  if (fighter.abilities.belicoso) base += 1;

  if (opponent.abilities.hipnosis && Math.random() < 0.15) base = Math.max(1, base - 1);

  return base;
}

function resolveAttack(attacker, defender, dmgMult = 1.0) {
  const evasion = Math.random() * 100;
  if (evasion < defender.hiddenStats.evasion + defender.stats.agilidad * 2) {
    return { damage: 0, dodged: true, blocked: false, critical: false, counterAttack: false, weaponName: null };
  }

  const anticipo = Math.random() * 100;
  if (anticipo < defender.hiddenStats.anticipo) {
    return { damage: 0, dodged: true, blocked: false, critical: false, counterAttack: false, weaponName: null };
  }

  let weapon = null;
  if (attacker.weapons.length > 0) {
    weapon = attacker.weapons[rand(0, attacker.weapons.length - 1)];
  }

  let baseDmg = attacker.stats.fuerza * 1.5;

  if (weapon) {
    baseDmg += weapon.damage;
    if (attacker.abilities.maestro_armas) baseDmg += 3;
    if (attacker.abilities.brazo_fuerte && weapon.category === "pesada") baseDmg += 3;
  } else {
    baseDmg += 3;
    if (attacker.abilities.artes_marciales) baseDmg *= 1.5;
    if (attacker.abilities.punio_acero) baseDmg += 4;
  }

  if (attacker.abilities.alma_berserk && attacker.hp < attacker.maxHp * 0.3) baseDmg *= 1.3;
  if (attacker.furiaTurns > 0) baseDmg *= 1.5;
  if (attacker.abilities.ninja) baseDmg += 2;

  const precision = Math.random() * 100;
  const missThreshold = 100 - attacker.hiddenStats.precision - attacker.stats.agilidad;
  if (precision < missThreshold * 0.2) {
    return { damage: 0, dodged: true, blocked: false, critical: false, counterAttack: false, weaponName: weapon?.name || null };
  }

  let critical = false;
  const critChance = attacker.hiddenStats.exactitud + attacker.stats.fuerza;
  if (Math.random() * 100 < critChance) {
    baseDmg *= 1.8;
    critical = true;
  }

  const multihit = Math.random() * 100;
  if (multihit < attacker.hiddenStats.multigolpe) {
    baseDmg *= 1.4;
  }

  let finalDmg = Math.max(1, Math.floor(baseDmg * dmgMult));

  let blocked = false;
  if (!attacker.abilities.implacable || Math.random() > 0.2) {
    const blockChance = defender.hiddenStats.bloqueo + defender.stats.agilidad;
    if (Math.random() * 100 < blockChance) {
      finalDmg = Math.floor(finalDmg * 0.4);
      blocked = true;
    }
  }

  let armor = defender.hiddenStats.blindaje;
  if (defender.abilities.armadura) armor += 3;
  if (defender.abilities.piel_reforzada) armor += 2;
  if (defender.abilities.coraza) armor += 4;
  finalDmg = Math.max(1, finalDmg - armor);

  if (defender.shieldHp > 0) {
    const absorbed = Math.min(defender.shieldHp, finalDmg);
    defender.shieldHp -= absorbed;
    finalDmg -= absorbed;
    if (finalDmg <= 0) finalDmg = 0;
  }

  defender.hp -= finalDmg;

  if (defender.hp <= 0 && defender.abilities.perseverante && !defender.persevereUsed) {
    defender.hp = 1;
    defender.persevereUsed = true;
  }

  if (defender.abilities.sangre_caliente && finalDmg > 0) {
    defender.stats.fuerza += 1;
  }

  let counterAttack = false;
  const counterChance = defender.hiddenStats.contraataque + (defender.abilities.sexto_sentido ? 15 : 0);
  if (Math.random() * 100 < counterChance && defender.hp > 0) {
    counterAttack = true;
  }

  if (weapon && Math.random() * 100 < attacker.hiddenStats.desarme) {
    if (defender.weapons.length > 0) {
      const idx = rand(0, defender.weapons.length - 1);
      defender.weapons.splice(idx, 1);
    }
  }

  return {
    damage: finalDmg,
    dodged: false,
    blocked,
    critical,
    counterAttack,
    weaponName: weapon?.name || null,
  };
}
