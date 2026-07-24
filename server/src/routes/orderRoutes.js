const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

// Order History & Placement Routes
router.route('/')
  .post(protect, createOrder)
  .get(protect, admin, getAllOrders);

router.route('/my-orders')
  .get(protect, getMyOrders);

router.route('/analytics/summary')
  .get(protect, admin, getAnalytics);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/status')
  .put(protect, admin, updateOrderStatus);

module.exports = router;
