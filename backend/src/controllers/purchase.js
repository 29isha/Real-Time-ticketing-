const express = require('express');
const router = express.Router();
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);
const { Trip, Seat, Booking, sequelize } = require('../models');
const { getIO } = require('../sockets');
const { generateInvoiceBuffer } = require('../utils/pdf');
const { sendEmailWithAttachment } = require('../utils/email');

router.post('/', async (req,res) => {
  const t = await sequelize.transaction();
  try {
    const { tripId, seatIds, holderId, passengerName, passengerEmail } = req.body;
    if (!seatIds || seatIds.length === 0) return res.status(400).json({ error: 'no seats' });

    // 1) Validate holds exist in Redis for each seat
    for (const seatId of seatIds) {
      const holdKey = `hold:${tripId}:${seatId}`;
      const val = await redis.get(holdKey);
      if (!val) {
        await t.rollback();
        return res.status(409).json({ error: `Hold missing for seat ${seatId}` });
      }
      const obj = JSON.parse(val);
      if (obj.holderId !== holderId) {
        await t.rollback();
        return res.status(403).json({ error: `Seat ${seatId} is held by another user` });
      }
    }

    // 2) Double check DB seat statuses, prevent double-sell
    const seats = await Seat.findAll({ where: { id: seatIds, TripId: tripId }, lock: t.LOCK.UPDATE, transaction: t });
    for (const s of seats) {
      if (s.status === 'sold') { await t.rollback(); return res.status(409).json({ error: `Seat ${s.id} already sold` }); }
    }

    // 3) Mark seats sold and create booking
    let total = 0;
    for (const s of seats) {
      total += s.price;
      s.status = 'sold';
      await s.save({ transaction: t });
    }

    const booking = await Booking.create({
      TripId: tripId,
      passengerName,
      passengerEmail,
      totalAmount: total
    }, { transaction: t });

    // link seats to booking through booking_seats join table (Sequelize will create it automatically)
    await booking.addSeats(seats, { transaction: t });

    await t.commit();

    // 4) Remove holds in Redis and remove from expiry zset + broadcast 'seat_sold'
    for (const seatId of seatIds) {
      const key = `hold:${tripId}:${seatId}`;
      await redis.del(key);
      await redis.zrem('holds:expiry', key);
      const io = getIO();
      if (io) io.to(`trip_${tripId}`).emit('seat_sold', { tripId, seatId, bookingId: booking.id });
    }

    // 5) Generate PDF invoice and send email
    const invoiceBuffer = await generateInvoiceBuffer({ booking, seats });
    await sendEmailWithAttachment({
      to: passengerEmail,
      subject: 'Your Bus Ticket — Invoice',
      text: `Thanks ${passengerName}. Booking ${booking.id}`,
      attachment: invoiceBuffer,
      filename: `invoice-${booking.id}.pdf`
    });

    res.json({ ok: true, bookingId: booking.id });
  } catch (err) {
    console.error(err);
    try { await t.rollback(); } catch(e){/*ignore*/ }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
