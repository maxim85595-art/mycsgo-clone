const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const app = express();
app.use(bodyParser.json());

// Simple in-memory demo data (replace with DB in prod)
const demoCases = [
  {
    id: 1,
    title: 'Starter Case',
    price: 100,
    description: 'A demo case with three example items.'
  }
];

const demoItems = {
  1: [
    { id: 1, name: "Common Knife", rarity: "common", image_url: "/img/knife_common.svg", value: 50, probability: 0.7 },
    { id: 2, name: "Rare Rifle", rarity: "rare", image_url: "/img/rifle_rare.svg", value: 200, probability: 0.25 },
    { id: 3, name: "Ultra Knife", rarity: "ultra", image_url: "/img/knife_ultra.svg", value: 1000, probability: 0.05 }
  ]
};

// Provably-fair seeds (demo). In prod store securely and rotate!
let SERVER_STATE = (() => {
  const serverSeed = crypto.randomBytes(32).toString('hex');
  const serverSeedHash = crypto.createHash('sha256').update(serverSeed).digest('hex');
  return { serverSeed, serverSeedHash, nonce: 0 };
})();

app.get('/api/serverSeedHash', (req, res) => {
  res.json({ serverSeedHash: SERVER_STATE.serverSeedHash });
});

app.get('/api/cases', (req, res) => {
  res.json(demoCases);
});

app.get('/api/cases/:id/items', (req, res) => {
  const id = Number(req.params.id);
  res.json(demoItems[id] || []);
});

function prngFraction(serverSeed, clientSeed, nonce=0) {
  const hmac = crypto.createHmac('sha256', serverSeed);
  hmac.update(`${clientSeed}:${nonce}`);
  const digest = hmac.digest('hex');
  const slice = digest.slice(0, 13);
  const num = parseInt(slice, 16);
  const denom = Math.pow(16, slice.length);
  return num / denom;
}

function chooseItem(serverSeed, clientSeed, nonce, items) {
  const r = prngFraction(serverSeed, clientSeed, nonce);
  let acc = 0;
  for (const it of items) {
    acc += Number(it.probability);
    if (r <= acc) return it;
  }
  return items[items.length - 1];
}

app.post('/api/open-case', (req, res) => {
  // This is a demo endpoint. In production: authenticate, check balance, store transactions.
  const { userId, caseId, clientSeed } = req.body || {};
  const items = demoItems[caseId];
  if (!items) return res.status(400).json({ error: 'Unknown case' });
  const nonce = ++SERVER_STATE.nonce;
  const client = clientSeed || crypto.randomBytes(8).toString('hex');
  const chosen = chooseItem(SERVER_STATE.serverSeed, client, nonce, items);

  // For demo we return serverSeed (so user can verify). In prod reveal later.
  res.json({
    item: chosen,
    serverSeedHash: SERVER_STATE.serverSeedHash,
    serverSeed: SERVER_STATE.serverSeed,
    clientSeed: client,
    nonce
  });
});

// Serve client static (after React build -> client/build)
app.use(express.static(path.join(__dirname, '..', 'client', 'build')));

app.get('/api/health', (req, res) => res.send('OK'));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'build', 'index.html'));
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
