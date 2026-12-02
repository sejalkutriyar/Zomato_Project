const mongoose = require('mongoose');
const { STATUS_FLOW } = require('../utils/orderStatus');

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 40,
    },
    items: { type: String, required: true, trim: true, maxlength: 300 },
    prepTime: { type: Number, required: true, min: 1, max: 240 },
    eta: { type: Number, default: 10, min: 1, max: 120 },
    status: { type: String, enum: STATUS_FLOW, default: 'PREP', index: true },
    assignedPartner: { type: Number, default: null },
    assignedPartnerName: { type: String, default: null },
    isActive: { type: Boolean, default: false },
    dispatchTime: { type: Number, default: null },
    assignedAt: { type: Date, default: null },
    pickedAt: { type: Date, default: null },
    onRouteAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// A rider can hold at most one live order; completed orders drop out of the index.
orderSchema.index(
  { assignedPartner: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
