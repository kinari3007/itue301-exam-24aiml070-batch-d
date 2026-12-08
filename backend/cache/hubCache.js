// cache/hubCache.js
// Shared node-cache instance used exclusively for hub data.
//
// TTL = 60 seconds: cached hub data expires automatically after one minute.
// stdTTL  – default TTL in seconds for every key stored in this cache.
// checkperiod – how often (seconds) node-cache scans for and deletes expired keys.
//
// This is a single shared module-level instance.
// Because Node.js caches require() calls, every file that does
//   require('../cache/hubCache')
// gets the same object, so the cache is truly shared within one process.

const NodeCache = require('node-cache');

const hubCache = new NodeCache({
  stdTTL:      60,   // keys expire after 60 seconds
  checkperiod: 10,   // check for expired keys every 10 seconds
});

// The only cache key used for the full hub list
const HUBS_CACHE_KEY = 'hubs:all';

module.exports = { hubCache, HUBS_CACHE_KEY };
