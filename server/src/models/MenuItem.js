const mongoose = require('mongoose');
const { getLocalDbActive, MockModel } = require('../config/localDb');

const menuItemSchema = new mongoose.Schema({
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Menu item name is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required'],
  },
  available: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const MongooseMenuItem = mongoose.model('MenuItem', menuItemSchema);
const MockMenuItem = new MockModel('MenuItem');

const menuItemProxy = new Proxy(MongooseMenuItem, {
  get(target, prop) {
    const activeModel = getLocalDbActive() ? MockMenuItem : MongooseMenuItem;
    return activeModel[prop];
  },
  construct(target, args) {
    const activeModel = getLocalDbActive() ? MockMenuItem : MongooseMenuItem;
    return Reflect.construct(activeModel, args);
  }
});

module.exports = menuItemProxy;
