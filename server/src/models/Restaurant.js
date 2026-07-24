const mongoose = require('mongoose');
const { getLocalDbActive, MockModel } = require('../config/localDb');

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Restaurant name is required'],
    trim: true,
  },
  cuisine: {
    type: String,
    required: [true, 'Cuisine type is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Restaurant address is required'],
  },
  imageUrl: {
    type: String,
    required: [true, 'Restaurant image URL is required'],
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 4.5,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const MongooseRestaurant = mongoose.model('Restaurant', restaurantSchema);
const MockRestaurant = new MockModel('Restaurant');

const restaurantProxy = new Proxy(MongooseRestaurant, {
  get(target, prop) {
    const activeModel = getLocalDbActive() ? MockRestaurant : MongooseRestaurant;
    return activeModel[prop];
  },
  construct(target, args) {
    const activeModel = getLocalDbActive() ? MockRestaurant : MongooseRestaurant;
    return Reflect.construct(activeModel, args);
  }
});

module.exports = restaurantProxy;
