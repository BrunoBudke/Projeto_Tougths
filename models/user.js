const {Datatypes} = require('sequelize');
const db = require('../db/conn');

const User = db.define('User', {
    name: {
        type: Datatypes.STRING,
        required: true,
    },
    email: {
        type: Datatypes.STRING,
        required: true,
        unique: true,
    },
    password: {
        type: Datatypes.STRING,
        required: true,
        unique: true,
    }
    }

)

module.exports = User;