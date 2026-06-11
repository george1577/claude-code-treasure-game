# Deploy to Production

> **Why not Vercel directly?**
> The app runs an Express server with a local SQLite file. Vercel is serverless
> with no persistent filesystem, so SQLite won't survive between requests.
> **Railway** is used instead — it supports Node.js servers and persistent volumes,
> requiring zero code changes.

---

## One-time setup (do this once)

### 1. Install Railway CLI
```bash
npm install -g @railway/cli
```

### 2. Login
```bash
railway login
```

### 3. Create a new Railway project
```bash
railway init
```
Name it `treasure-game` when prompted.

### 4. Add a persistent volume for SQLite
In the Railway dashboard (railway.app):
- Go to your project → **Add Volume**
- Mount path: `/data`
- This keeps the database across deployments

### 5. Set environment variables in Railway dashboard
| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | any long random string |
| `DB_PATH` | `/data/treasure.db` |

---

## Deploy

```bash
railway up
```

Railway will:
1. Run `npm install && npm run build` (builds the Vite frontend)
2. Start `node server/index.js` (serves both the API and the built frontend)

The live URL is printed at the end, or find it in the Railway dashboard.

---

## Check who's playing (query the remote database)

Open a shell on the running Railway container:
```bash
railway run node -e "
const db = require('./server/db');
const users = db.prepare('SELECT id, username, created_at FROM users').all();
const scores = db.prepare('SELECT u.username, s.score, s.played_at FROM scores s JOIN users u ON u.id = s.user_id ORDER BY s.played_at DESC').all();
console.log('=== Users ===');
users.forEach(u => console.log(u.id, u.username, new Date(u.created_at * 1000).toISOString()));
console.log('=== Scores ===');
scores.forEach(s => console.log(s.username, s.score, new Date(s.played_at * 1000).toISOString()));
"
```

Or dump the full database for local inspection:
```bash
railway run cat /data/treasure.db > /tmp/remote.db
```
Then open `/tmp/remote.db` in VS Code with the SQLite Viewer extension.

---

## Redeploy after code changes

```bash
railway up
```
