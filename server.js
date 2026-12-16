// Local / non-Vercel server: serves the app from public/ and runs Spot's AI at /api/spot.
// Start with `npm run dev` (or `npm start`), then open http://localhost:3000
// On Vercel this file isn't used: public/ is served as static files and api/spot.js runs as a function.
import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import spot from './api/spot.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(root, 'public');

// Load .env if present (no extra dependency): KEY=value lines, # comments allowed.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));

// Spot's AI (same handler Vercel runs). Express 5 passes async errors on automatically.
app.all('/api/spot', (req, res) => spot(req, res));

app.use(express.static(pub));

// Any other GET that isn't an API call or a file gets the app (the app does its own screen routing).
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(pub, 'index.html'));
});

const PORT = Number(process.env.PORT || 3000), HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Spot's Café running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  if (!process.env.GEMINI_API_KEY) console.log('No GEMINI_API_KEY set: the app works, but Spot and Hopper use their scripted replies.');
});
