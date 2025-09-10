const express = require('express');
const router = express.Router();
const { Trip, Seat } = require('../models');

// create trip + seats
router.post('/', async (req,res) => {
  try {
    const { title, route, departure, arrival, busType, seats, saleStart, saleEnd, meta } = req.body;
    const trip = await Trip.create({ title, route, departure, arrival, busType, saleStart, saleEnd, meta });
    // seats: [{ seatNumber, price }, ...]
    const seatRows = seats.map(s => ({ ...s, TripId: trip.id }));
    await Seat.bulkCreate(seatRows);
    const tripWithSeats = await Trip.findByPk(trip.id, { include: Seat });
    res.json(tripWithSeats);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// get trip + seats
router.get('/:id', async (req,res) => {
  try {
    const trip = await Trip.findByPk(req.params.id, { include: Seat });
    if (!trip) return res.status(404).json({ error: 'not found' });
    res.json(trip);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
