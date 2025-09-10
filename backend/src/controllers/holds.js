const express = require('express');
const router = express.Router();
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);
const { getIO } = require('../sockets');
const { v4: uuidv4 } = require('uuid');

const HOLD_TTL = Number(process.env.HOLD_TTL_SECONDS || 180);

// expected body: { tripId, seats: [ seatId, ... ], holderId, holderName }
router.post('/create', async (req,res) => {
  try {
    const { tripId, seats, holderId, holderName } = req.body;
    if (!seats || seats.length === 0) return res.status(400).json({error:'no seats'});
    // For each seat, create a hold key and zadd expiry
    const created = [];
    const now = Date.now();
    const expiryTs = now + HOLD_TTL*1000;
    for (const seatId of seats) {
      const holdKey = `hold:${tripId}:${seatId}`;
      // use setnx to ensure we don't overwrite an existing hold
      const set = await redis.set(holdKey, JSON.stringify({ tripId, seatId, holderId, holderName }), 'NX', 'EX', HOLD_TTL);
      if (!set) {
        // seat is already held or sold — bail (you might optimize to partial success)
        return res.status(409).json({ error: `Seat ${seatId} already held/sold` });
      }
      // record in sorted set so poller can find expiry
      await redis.zadd('holds:expiry', expiryTs, holdKey);
      created.push({ seatId, holdKey, expiryTs });
      // broadcast to trip room
      const io = getIO();
      if (io) io.to(`trip_${tripId}`).emit('seat_held', { tripId, seatId, holderId, expiryTs });
    }
    res.json({ ok: true, holds: created, expiryTs });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
