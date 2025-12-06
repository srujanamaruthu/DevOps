const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Event = require('./Event');

const Ticket = sequelize.define('Ticket', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    status: {
        type: DataTypes.ENUM('valid', 'cancelled', 'used'),
        defaultValue: 'valid'
    }
});

// Associations
User.hasMany(Ticket);
Ticket.belongsTo(User);
Event.hasMany(Ticket);
Ticket.belongsTo(Event);

module.exports = Ticket;
