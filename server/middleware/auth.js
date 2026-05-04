import { getDb } from '../db/mongodb.js';

export async function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  const db = getDb();
  const user = await db.collection('users').findOne(
    { _id: req.session.userId },
    { projection: { passwordHash: 0 } }
  );

  if (!user) {
    req.session.destroy();
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }

  req.user = {
    id: user._id,
    email: user.email,
    username: user.username,
    googleId: user.googleId
  };

  next();
}

export async function optionalAuth(req, res, next) {
  if (req.session && req.session.userId) {
    const db = getDb();
    const user = await db.collection('users').findOne(
      { _id: req.session.userId },
      { projection: { passwordHash: 0 } }
    );
    if (user) {
      req.user = {
        id: user._id,
        email: user.email,
        username: user.username,
        googleId: user.googleId
      };
    }
  }
  next();
}

export async function requireBrutoOwnership(req, res, next) {
  const brutoId = req.params.id;
  if (!brutoId) return res.status(400).json({ error: 'ID de bruto requerido' });

  const { ObjectId } = await import('mongodb');
  const db = getDb();

  const bruto = await db.collection('brutos').findOne({ _id: new ObjectId(brutoId) });
  if (!bruto) return res.status(404).json({ error: 'Bruto no encontrado' });

  if (bruto.userId?.toString() !== req.session.userId?.toString()) {
    return res.status(403).json({ error: 'No tienes acceso a este bruto' });
  }

  req.bruto = bruto;
  next();
}