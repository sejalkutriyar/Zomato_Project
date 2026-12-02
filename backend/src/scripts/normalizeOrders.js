const config = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const Order = require('../models/Order');
const User = require('../models/User');

// Repairs orders created before rider names, isActive and dispatchTime existed.
async function normalizeOrders() {
  const partners = await User.find({ role: 'partner' }).select('partnerId name').lean();
  const nameByPartnerId = new Map(partners.map((partner) => [partner.partnerId, partner.name]));

  const orders = await Order.find({});
  const activePartners = new Set();
  let updated = 0;

  for (const order of orders) {
    let changed = false;

    const partnerName =
      order.assignedPartner !== null ? nameByPartnerId.get(order.assignedPartner) : null;
    if (partnerName && order.assignedPartnerName !== partnerName) {
      order.assignedPartnerName = partnerName;
      changed = true;
    }

    if (!order.eta) {
      order.eta = 10;
      changed = true;
    }

    const rawPrepTime = Number(order.prepTime);
    const prepTime = Number.isFinite(rawPrepTime)
      ? Math.min(240, Math.max(1, Math.round(rawPrepTime)))
      : 15;
    if (prepTime !== order.prepTime) {
      console.warn(`Order ${order.orderId}: prepTime ${order.prepTime} clamped to ${prepTime}`);
      order.prepTime = prepTime;
      changed = true;
    }

    const rawEta = Number(order.eta);
    const eta = Number.isFinite(rawEta) ? Math.min(120, Math.max(1, Math.round(rawEta))) : 10;
    if (eta !== order.eta) {
      console.warn(`Order ${order.orderId}: eta ${order.eta} clamped to ${eta}`);
      order.eta = eta;
      changed = true;
    }

    const orphaned = order.assignedPartner === null && order.status !== 'DELIVERED';
    if (orphaned && order.status !== 'PREP') {
      console.warn(`Order ${order.orderId}: ${order.status} without a rider, reset to PREP`);
      order.status = 'PREP';
      changed = true;
    }

    const shouldBeActive = !orphaned && order.status !== 'DELIVERED';
    const partnerTaken = shouldBeActive && activePartners.has(order.assignedPartner);
    const isActive = shouldBeActive && !partnerTaken;

    if (partnerTaken) {
      console.warn(`Order ${order.orderId}: rider ${order.assignedPartner} already has a live order`);
    }

    if (order.isActive !== isActive) {
      order.isActive = isActive;
      changed = true;
    }

    if (isActive) {
      activePartners.add(order.assignedPartner);
      const dispatchTime = order.prepTime + order.eta;
      if (order.dispatchTime !== dispatchTime) {
        order.dispatchTime = dispatchTime;
        changed = true;
      }
    }

    if (changed) {
      await order.save();
      updated += 1;
    }
  }

  console.log(`Normalized ${updated} of ${orders.length} orders`);
}

async function run() {
  try {
    await connectDB(config.mongoUri);
    await normalizeOrders();
  } catch (error) {
    console.error('Normalization failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
