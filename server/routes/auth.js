import { Router } from 'express';
import bcrypt from 'bcrypt';
import { getDb } from '../db/mongodb.js';
import { google } from 'googleapis';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, password y username son requeridos' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const db = getDb();

    // Check if email exists
    const existingUser = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = {
      email: email.toLowerCase(),
      passwordHash,
      username,
      googleId: null,
      createdAt: new Date(),
      lastLogin: new Date()
    };

    const result = await db.collection('users').insertOne(user);

    // Create session
    req.session.userId = result.insertedId;

    res.status(201).json({
      user: {
        id: result.insertedId.toString(),
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y password son requeridos' });
    }

    const db = getDb();

    // Find user by email
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Check if user has password (Google OAuth users may not)
    if (!user.passwordHash) {
      return res.status(401).json({ error: 'Usa Google OAuth para iniciar sesión' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Update last login
    await db.collection('users').updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } }
    );

    // Create session
    req.session.userId = user._id;

    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({
    id: req.user.id.toString(),
    email: req.user.email,
    username: req.user.username
  });
});

// GET /api/auth/logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al cerrar sesión' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Sesión cerrada' });
  });
});

// Google OAuth routes
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/google/callback';

let oauth2Client = null;

function getOAuth2Client() {
  if (!oauth2Client) {
    oauth2Client = new google.auth.OAuth2(
      GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET,
      GOOGLE_REDIRECT_URI
    );
  }
  return oauth2Client;
}

// GET /api/auth/google - Initiate Google OAuth
router.get('/google', (req, res) => {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({ error: 'Google OAuth no configurado' });
  }

  const client = getOAuth2Client();
  const authUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: ['email', 'profile'],
    prompt: 'select_account'
  });

  res.redirect(authUrl);
});

// GET /api/auth/google/callback - Google OAuth callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) {
      return res.status(400).json({ error: 'Código de autorización faltante' });
    }

    const client = getOAuth2Client();
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    // Get user info from Google
    const oauth2 = new google.auth.OAuth2(client.clientId_);
    oauth2.setCredentials(tokens);
    const userInfoResponse = await oauth2.request({
      url: 'https://www.googleapis.com/oauth2/v3/userinfo'
    });
    const googleUser = userInfoResponse.data;

    const db = getDb();

    // Check if user exists by googleId
    let user = await db.collection('users').findOne({ googleId: googleUser.sub });

    if (!user) {
      // Check if email exists (user may have registered locally before)
      user = await db.collection('users').findOne({ email: googleUser.email });

      if (user) {
        // Link Google account to existing user
        await db.collection('users').updateOne(
          { _id: user._id },
          {
            $set: {
              googleId: googleUser.sub,
              lastLogin: new Date()
            }
          }
        );
      } else {
        // Create new user with Google
        user = {
          email: googleUser.email,
          passwordHash: null,
          username: googleUser.name || googleUser.email.split('@')[0],
          googleId: googleUser.sub,
          createdAt: new Date(),
          lastLogin: new Date()
        };

        const result = await db.collection('users').insertOne(user);
        user._id = result.insertedId;
      }
    } else {
      // Update last login
      await db.collection('users').updateOne(
        { _id: user._id },
        { $set: { lastLogin: new Date() } }
      );
    }

    // Create session
    req.session.userId = user._id;

    // Redirect to client with success
    res.redirect('http://localhost:5173/auth/callback?success=true');
  } catch (error) {
    console.error('Google OAuth error:', error);
    res.redirect('http://localhost:5173/auth/callback?error=oauth_failed');
  }
});

export default router;