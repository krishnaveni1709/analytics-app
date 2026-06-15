const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

// In-memory event store (for demo). Replace with DB for production.
const events = [];

app.post('/collect', (req, res) => {
  const ev = req.body || {};
  ev.ts = Date.now();
  events.push(ev);
  // keep last 1000
  if (events.length > 1000) events.shift();
  res.json({ ok: true });
});

app.get('/metrics', (req, res) => {
  // aggregate simple counts by event.type
  const counts = {};
  events.forEach(e => {
    const t = e.type || 'unknown';
    counts[t] = (counts[t] || 0) + 1;
  });
  res.json({ counts, total: events.length, recent: events.slice(-100) });
});

app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Analytics app listening on port ${PORT}`);
});
