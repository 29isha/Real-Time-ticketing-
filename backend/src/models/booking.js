const { DataTypes } = require('sequelize');
module.exports = (sequelize) =>
  sequelize.define('Booking', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    passengerName: { type: DataTypes.STRING },
    passengerEmail: { type: DataTypes.STRING },
    totalAmount: { type: DataTypes.FLOAT },
    invoiceUrl: { type: DataTypes.STRING }
  });
