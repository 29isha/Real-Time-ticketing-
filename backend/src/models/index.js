const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false
});

const Trip = require('./trip')(sequelize);
const Seat = require('./seat')(sequelize);
const Booking = require('./booking')(sequelize);

Trip.hasMany(Seat, { onDelete: 'CASCADE' });
Seat.belongsTo(Trip);

Booking.belongsTo(Trip);
Booking.belongsToMany(Seat, { through: 'booking_seats' });
Seat.belongsToMany(Booking, { through: 'booking_seats' });

module.exports = {
  sequelize, Trip, Seat, Booking
};
