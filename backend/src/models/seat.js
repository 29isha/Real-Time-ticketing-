const { DataTypes } = require('sequelize');
module.exports = (sequelize) =>
  sequelize.define('Seat', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    seatNumber: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.ENUM('available','held','sold'), defaultValue: 'available' },
    price: { type: DataTypes.FLOAT, defaultValue: 0.0 }
  });
