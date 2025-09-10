const { DataTypes } = require('sequelize');
module.exports = (sequelize) =>
  sequelize.define('Trip', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    route: { type: DataTypes.TEXT },
    departure: { type: DataTypes.DATE },
    arrival: { type: DataTypes.DATE },
    busType: { type: DataTypes.STRING },
    saleStart: { type: DataTypes.DATE, allowNull: true },
    saleEnd: { type: DataTypes.DATE, allowNull: true },
    meta: { type: DataTypes.JSONB, defaultValue: {} } // seat layout JSON etc.
  });
