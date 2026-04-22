const express = require('express');
const router = express.Router();
// controller
const ToughtController = require('../Controllers/ToughtController');

router.get('/', ToughtController.showToughts);

module.exports = router;