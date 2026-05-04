import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../db/mongodb.js';
import { requireAuth } from '../middleware/auth.js';
import { resolveCombat } from '../game/combat.js';
import { calcMaxHp, calcXpToNext, rollReward, applyReward } from '../game/stats.js';
import { ABILITY_BY_ID } from '../game/abilities.js';
import { WEAPON_BY_ID } from '../game/weapons.js';
import { PET_BY_ID } from '../game/pets.js';

const router = Router();

function buildFighter(b) {
  return {
    name: b.name,
    maxHp: b.maxHp,
    hp: b.maxHp,
    stats: b.stats,
    hiddenStats: b.hiddenStats,
    abilities: (b.abilityIds || []).map(id => ABILITY_BY_ID[id]).filter(Boolean),
    weapons: (b.weaponIds || []).map(id => WEAPON_BY_ID[id]).filter(Boolean),
    pet: b.petId ? PET_BY_ID[b.petId] : null,
    level: b.level
  };
}

function serializeBruto(b) {
  return {
    id: b._id.toString(),
    name: b.name,
    level: b.level,
    xp: b.xp,
    xpToNext: calcXpToNext(b.level),
    stats: { ...b.stats },
    hiddenStats: { ...b.hiddenStats },
    maxHp: b.maxHp,
    abilities: (b.abilityIds || []).map((id) => ABILITY_BY_ID[id]).filter(Boolean),
    weapons: (b.weaponIds || []).map((id) => WEAPON_BY_ID[id]).filter(Boolean),
    pet: b.petId ? { ...PET_BY_ID[b.petId] } : null,
    victories: b.victories || 0,
    defeats: b.defeats || 0,
  };
}

// POST /api/combat - Run combat between two brutos
router.post('/', requireAuth, async (req, res) => {
  try {
    const { bruto1Id, bruto2Id } = req.body;

    if (!bruto1Id || !bruto2Id) {
      return res.status(400).json({ error: 'IDs de brutos requeridos' });
    }

    if (bruto1Id === bruto2Id) {
      return res.status(400).json({ error: 'No puedes pelear contra ti mismo' });
    }

    const db = getDb();

    // Fetch both brutos
    const [b1, b2] = await Promise.all([
      db.collection('brutos').findOne({ _id: new ObjectId(bruto1Id) }),
      db.collection('brutos').findOne({ _id: new ObjectId(bruto2Id) })
    ]);

    if (!b1 || !b2) {
      return res.status(404).json({ error: 'Bruto no encontrado' });
    }

    // Verify both brutos belong to the user
    if (b1.userId?.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Bruto 1 no te pertenece' });
    }
    if (b2.userId?.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Bruto 2 no te pertenece' });
    }

    // Build fighters and run combat
    const fighter1 = buildFighter(b1);
    const fighter2 = buildFighter(b2);

    const result = resolveCombat(fighter1, fighter2);

    // Determine winner/loser
    const winner = result.winner === 'bruto1' ? b1 : b2;
    const loser = result.winner === 'bruto1' ? b2 : b1;

    // Calculate XP
    let xpBase = 15 + loser.level * 3;
    if (winner.abilityIds?.includes('padawan')) xpBase = Math.floor(xpBase * 1.25);

    // Update winner (add XP and victory)
    // Update loser (add defeat)
    // Only level up if XP is enough
    let leveledUp = false;
    let newLevel = winner.level;
    let rewardStr = null;

    winner.xp += xpBase;
    winner.victories = (winner.victories || 0) + 1;
    loser.defeats = (loser.defeats || 0) + 1;

    const xpNeeded = calcXpToNext(winner.level);
    if (winner.xp >= xpNeeded) {
      winner.xp -= xpNeeded;
      winner.level++;
      newLevel = winner.level;
      leveledUp = true;

      const reward = rollReward(winner);
      applyReward(winner, reward);
      rewardStr = reward.display;
    }

    // Persist changes to DB
    await Promise.all([
      db.collection('brutos').updateOne(
        { _id: winner._id },
        {
          $set: {
            xp: winner.xp,
            level: winner.level,
            abilityIds: winner.abilityIds,
            weaponIds: winner.weaponIds,
            petId: winner.petId,
            stats: winner.stats,
            hiddenStats: winner.hiddenStats,
            maxHp: calcMaxHp(winner.level, winner.stats.resistencia),
            victories: winner.victories
          }
        }
      ),
      db.collection('brutos').updateOne(
        { _id: loser._id },
        { $inc: { defeats: 1 } }
      )
    ]);

    // Store combat log
    const combatLog = {
      userId: new ObjectId(req.user.id),
      bruto1Id: b1._id,
      bruto2Id: b2._id,
      winnerId: winner._id,
      xpGained: xpBase,
      leveledUp,
      newLevel,
      reward: rewardStr,
      log: result.log,
      createdAt: new Date()
    };
    await db.collection('combat_logs').insertOne(combatLog);

    // Build response
    result.xpGained = xpBase;
    result.leveledUp = leveledUp;
    result.newLevel = newLevel;
    result.reward = rewardStr;
    result.winnerName = winner.name;
    result.loserName = loser.name;
    result.bruto1 = { name: b1.name, maxHp: b1.maxHp, finalHp: result.bruto1.hp };
    result.bruto2 = { name: b2.name, maxHp: b2.maxHp, finalHp: result.bruto2.hp };

    res.json(result);
  } catch (error) {
    console.error('Combat error:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;