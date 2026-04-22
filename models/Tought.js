const {Datatypes} = require('sequelize');

const db = require('../db/conn');

const User = require('./user');

// User //

const Tought = db.define('Tought', {
    title: {
        type: Datatypes.STRING,
        allowNull: false,
        required: true,
    }
})

Tought.belongsTo(User);
User.hasMany(Tought);

module.exports = Tought;
