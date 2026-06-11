const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./db');

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret';
if (!process.env.JWT_SECRET) {
  console.warn('[server] WARNING: JWT_SECRET not set, using insecure default');
}

const app = express();
app.use(cors());
app.use(express.json());

function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

function makeToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}

app.post('/api/signup', (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  const hash = bcrypt.hashSync(password, 10);
  try {
    const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?) RETURNING id, username');
    const user = stmt.get(username.trim(), hash);
    res.status(201).json({ token: makeToken(user), user });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Username already taken' });
    }
    throw err;
  }
});

app.post('/api/signin', (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  const user = db.prepare('SELECT id, username, password FROM users WHERE username = ?').get(username.trim());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const { password: _pw, ...safeUser } = user;
  res.json({ token: makeToken(safeUser), user: safeUser });
});

app.get('/api/scores', requireAuth, (req, res) => {
  const scores = db
    .prepare('SELECT score, played_at FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 10')
    .all(req.user.sub);
  res.json({ scores });
});

app.post('/api/scores', requireAuth, (req, res) => {
  const { score } = req.body ?? {};
  if (!Number.isInteger(score)) {
    return res.status(400).json({ error: 'score must be an integer' });
  }
  const row = db
    .prepare('INSERT INTO scores (user_id, score) VALUES (?, ?) RETURNING id, score, played_at')
    .get(req.user.sub, score);
  res.status(201).json(row);
});

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const buildDir = path.join(__dirname, '../build');
  app.use(express.static(buildDir));
  app.get('*', (req, res) => res.sendFile(path.join(buildDir, 'index.html')));
}

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
