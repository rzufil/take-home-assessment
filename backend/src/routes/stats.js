const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');

const CACHE_TTL_IN_MS = 30000;

// Simple in-memory cache
let cache = {
  stats: null,
  expiresAt: 0
};


// GET /api/stats
router.get('/', (req, res, next) => {
  const now = Date.now();
  if (cache.stats && now < cache.expiresAt) {
    return res.json(cache.stats);
  }

  fs.readFile(DATA_PATH, (err, raw) => {
    if (err) return next(err);

    const items = JSON.parse(raw);
    // Intentional heavy CPU calculation
    const stats = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
    };

    cache = {
      stats,
      expiresAt: Date.now() + CACHE_TTL_IN_MS
    };

    res.json(stats);
  });
});

module.exports = router;