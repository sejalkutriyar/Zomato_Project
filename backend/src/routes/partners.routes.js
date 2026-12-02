const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireRole('manager'));
router.get('/', orderController.listPartners);

module.exports = router;
