const http = require('http');
const app = require('./app');
const { initSockets } = require('./sockets');
const { sequelize } = require('./models');
const Redis = require('ioredis');

const server = http.createServer(app);
const io = initSockets(server);

const PORT = process.env.PORT || 4000;

(async () => {
  await sequelize.sync();
  server.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
  });
})();

// Hold poller: uses a sorted set "holds:expiry" to find expired holds and release them
const redis = new Redis(process.env.REDIS_URL);
const POLL_INTERVAL = 2000; // 2s

async function releaseExpiredHolds() {
  const now = Date.now();
  // members in sorted set with score <= now
  const expired = await redis.zrangebyscore('holds:expiry', 0, now);
  if (!expired || expired.length === 0) return;
  for (const holdKey of expired) {
    // holdKey e.g. "hold:<tripId>:<seatId>"
    const hold = await redis.get(holdKey);
    // if key absent, cleanup
    if (!hold) {
      await redis.zrem('holds:expiry', holdKey);
      continue;
    }
    // remove hold key + zset
    await redis.del(holdKey);
    await redis.zrem('holds:expiry', holdKey);
    // broadcast release
    try {
      const payload = JSON.parse(hold);
      io.emit('seat_released', { tripId: payload.tripId, seatId: payload.seatId });
    } catch (e) { console.error(e); }
  }
}

setInterval(releaseExpiredHolds, POLL_INTERVAL);
