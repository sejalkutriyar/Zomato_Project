const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireRole('partner'));
router.get('/orders', orderController.getPartnerOrders);

module.exports = router;
