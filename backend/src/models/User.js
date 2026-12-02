const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, lowercase: true, trim: true, maxlength: 190 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['manager', 'partner'], required: true },
    partnerId: { type: Number, default: null },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index(
  { partnerId: 1 },
  { unique: true, partialFilterExpression: { role: 'partner' } }
);

userSchema.index({ email: 1 }, { unique: true, sparse: true });

userSchema.pre('validate', function enforcePartnerId(next) {
  if (this.role === 'partner' && !Number.isInteger(this.partnerId)) {
    return next(new Error('Partner accounts require an integer partnerId'));
  }
  if (this.role === 'manager') {
    this.partnerId = null;
  }
  next();
});

userSchema.methods.verifyPassword = function verifyPassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    username: this.username,
    name: this.name,
    email: this.email || null,
    role: this.role,
    partnerId: this.partnerId,
  };
};

module.exports = mongoose.model('User', userSchema);
