const Order = require('../models/Order');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { isOrderStatus, getNextStatus } = require('../utils/orderStatus');
const {
  requireString,
  optionalString,
  parseInteger,
  escapeRegex,
  generateOrderId,
} = require('../utils/validate');

const listOrders = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};

  if (status) {
    if (!isOrderStatus(status)) {
      throw ApiError.badRequest('Unknown order status filter');
    }
    filter.status = status;
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ orderId: pattern }, { items: pattern }, { assignedPartnerName: pattern }];
  }

  const orders = await Order.find(filter)
    .sort({ isActive: -1, createdAt: -1 })
    .limit(200)
    .lean();

  res.json({ orders });
});

const createOrder = asyncHandler(async (req, res) => {
  const items = requireString(req.body?.items, 'Items', { min: 2, max: 300 });
  const prepTime = parseInteger(req.body?.prepTime, 'Prep time', { min: 1, max: 240 });
  const eta =
    req.body?.eta === undefined || req.body?.eta === ''
      ? 10
      : parseInteger(req.body.eta, 'Delivery ETA', { min: 1, max: 120 });

  const requestedId = optionalString(req.body?.orderId, 'Order ID', { max: 40 });
  if (requestedId && !/^[A-Za-z0-9_-]+$/.test(requestedId)) {
    throw ApiError.badRequest('Order ID may only contain letters, numbers, hyphens and underscores');
  }

  const basePayload = { items, prepTime, eta, status: 'PREP', isActive: false };

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const orderId = requestedId || generateOrderId();
    try {
      const order = await Order.create({ ...basePayload, orderId });
      return res.status(201).json(order);
    } catch (error) {
      const duplicate = error.code === 11000;
      if (duplicate && !requestedId && attempt < 3) continue;
      throw error;
    }
  }

  throw new ApiError(500, 'Could not allocate a unique order ID');
});

const assignOrder = asyncHandler(async (req, res) => {
  const partnerId = parseInteger(req.body?.partnerId, 'Partner ID', { min: 1, max: 9999 });
  const { orderId } = req.params;

  const [partner, order] = await Promise.all([
    User.findOne({ role: 'partner', partnerId, isActive: true }),
    Order.findOne({ orderId }),
  ]);

  if (!partner) throw ApiError.notFound('Delivery partner not found or inactive');
  if (!order) throw ApiError.notFound('Order not found');
  if (order.assignedPartner !== null || order.status !== 'PREP') {
    throw ApiError.conflict('Only unassigned orders in preparation can be assigned');
  }

  try {
    const updated = await Order.findOneAndUpdate(
      { orderId, status: 'PREP', assignedPartner: null, isActive: false },
      {
        assignedPartner: partner.partnerId,
        assignedPartnerName: partner.name,
        isActive: true,
        assignedAt: new Date(),
        dispatchTime: order.prepTime + order.eta,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      throw ApiError.conflict('Order changed while assigning, refresh and try again');
    }

    res.json(updated);
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict(`${partner.name} is already delivering another order`);
    }
    throw error;
  }
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const nextStatus = req.body?.nextStatus;

  if (!isOrderStatus(nextStatus)) {
    throw ApiError.badRequest('Unknown status value');
  }

  const order = await Order.findOne({ orderId });
  if (!order) throw ApiError.notFound('Order not found');

  if (req.user.role === 'partner' && order.assignedPartner !== req.user.partnerId) {
    throw ApiError.forbidden('This order is not assigned to you');
  }

  if (order.assignedPartner === null) {
    throw ApiError.conflict('Assign a delivery partner before updating this order');
  }

  const expected = getNextStatus(order.status);
  if (!expected) {
    throw ApiError.conflict('Order has already been delivered');
  }
  if (expected !== nextStatus) {
    throw ApiError.badRequest(`Next status must be ${expected}`);
  }

  const update = { status: nextStatus };
  const now = new Date();
  if (nextStatus === 'PICKED') update.pickedAt = now;
  if (nextStatus === 'ON_ROUTE') update.onRouteAt = now;
  if (nextStatus === 'DELIVERED') {
    update.deliveredAt = now;
    update.isActive = false;
  }

  const updated = await Order.findOneAndUpdate(
    { orderId, status: order.status, assignedPartner: order.assignedPartner },
    update,
    { new: true }
  );

  if (!updated) {
    throw ApiError.conflict('Order changed while updating, refresh and try again');
  }

  res.json(updated);
});

const getPartnerOrders = asyncHandler(async (req, res) => {
  const partnerId = req.user.partnerId;
  const history = req.query.scope === 'history';

  const filter = history
    ? { assignedPartner: partnerId, status: 'DELIVERED' }
    : { assignedPartner: partnerId, isActive: true };

  const orders = await Order.find(filter)
    .sort(history ? { deliveredAt: -1 } : { assignedAt: 1 })
    .limit(20)
    .lean();

  res.json({ orders });
});

const listPartners = asyncHandler(async (_req, res) => {
  const partners = await User.find({ role: 'partner', isActive: true })
    .select('name username partnerId')
    .sort({ partnerId: 1 })
    .lean();

  const activeOrders = await Order.find({
    isActive: true,
    assignedPartner: { $in: partners.map((partner) => partner.partnerId) },
  })
    .select('assignedPartner orderId status')
    .lean();

  const activeByPartner = new Map(
    activeOrders.map((order) => [order.assignedPartner, order])
  );

  res.json({
    partners: partners.map((partner) => {
      const activeOrder = activeByPartner.get(partner.partnerId);
      return {
        partnerId: partner.partnerId,
        name: partner.name,
        username: partner.username,
        available: !activeOrder,
        activeOrderId: activeOrder?.orderId || null,
        activeOrderStatus: activeOrder?.status || null,
      };
    }),
  });
});

module.exports = {
  listOrders,
  createOrder,
  assignOrder,
  updateOrderStatus,
  getPartnerOrders,
  listPartners,
};
