const mongoose = require('mongoose');
const { getLocalDbActive, MockModel } = require('../config/localDb');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
  items: [
    {
      menuItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: true,
      },
      name: {
        type: String,
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
      },
      price: {
        type: Number,
        required: true,
      },
    },
  ],
  totalAmount: {
    type: Number,
    required: true,
  },
  deliveryAddress: {
    type: String,
    required: [true, 'Delivery address is required'],
  },
  status: {
    type: String,
    enum: ['Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'],
    default: 'Placed',
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed'],
    default: 'Pending',
  },
  paymentIntentId: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const MongooseOrder = mongoose.model('Order', orderSchema);
const MockOrder = new MockModel('Order');

const orderProxy = new Proxy(MongooseOrder, {
  get(target, prop) {
    const activeModel = getLocalDbActive() ? MockOrder : MongooseOrder;
    return activeModel[prop];
  },
  construct(target, args) {
    const activeModel = getLocalDbActive() ? MockOrder : MongooseOrder;
    return Reflect.construct(activeModel, args);
  }
});

module.exports = orderProxy;
