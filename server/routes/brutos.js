import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { ObjectId } from 'mongodb';
import { getDb } from '../db/mongodb.js';
import { requireAuth } from '../middleware/auth.js';
import { ABILITY_BY_ID } from '../game/abilities.js';
import { WEAPON_BY_ID } from '../game/weapons.js';
import { PET_BY_ID } from '../game/pets.js';
import { calcMaxHp, calcXpToNext, rollHiddenStats, createInitialStats } from '../game/stats.js';

const router = Router();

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

// GET /api/brutos - List user's brutos
router.get('/', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const brutos = await db.collection('brutos')
      .find({ userId: new ObjectId(req.user.id) })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(brutos.map(serializeBruto));
  } catch (error) {
    console.error('Error fetching brutos:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

// GET /api/brutos/:id - Get single bruto
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const bruto = await db.collection('brutos').findOne({
      _id: new ObjectId(req.params.id)
    });

    if (!bruto) return res.status(404).json({ error: 'Bruto no encontrado' });

    // Check ownership
    if (bruto.userId?.toString() !== req.user.id) {
      return res.status(403).json({ error: 'No tienes acceso a este bruto' });
    }

    res.json(serializeBruto(bruto));
  } catch (error) {
    console.error('Error fetching bruto:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

// POST /api/brutos - Create new bruto
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Nombre requerido' });

    const db = getDb();
    const stats = createInitialStats();
    const level = 1;

    const bruto = {
      userId: new ObjectId(req.user.id),
      name: name.trim(),
      level,
      xp: 0,
      stats,
      hiddenStats: rollHiddenStats(level),
      maxHp: calcMaxHp(level, stats.resistencia),
      abilityIds: [],
      weaponIds: [],
      petId: null,
      victories: 0,
      defeats: 0,
      createdAt: new Date()
    };

    const result = await db.collection('brutos').insertOne(bruto);
    bruto._id = result.insertedId;

    res.status(201).json(serializeBruto(bruto));
  } catch (error) {
    console.error('Error creating bruto:', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;