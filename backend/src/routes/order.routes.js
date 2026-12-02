const express = require('express');
const orderController = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole('manager'), orderController.listOrders);
router.post('/', requireRole('manager'), orderController.createOrder);
router.put('/:orderId/assign', requireRole('manager'), orderController.assignOrder);
router.put(
  '/:orderId/status',
  requireRole('manager', 'partner'),
  orderController.updateOrderStatus
);

module.exports = router;
