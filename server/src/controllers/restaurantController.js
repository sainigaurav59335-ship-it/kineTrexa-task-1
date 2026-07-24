const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({});
    res.json({ success: true, count: restaurants.length, data: restaurants });
  } catch (error) {
    console.error('Get restaurants error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching restaurants' });
  }
};

// @desc    Get single restaurant & its menu items
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    // Fetch associated menu items
    const menuItems = await MenuItem.find({ restaurantId: req.params.id });

    res.json({
      success: true,
      data: {
        restaurant,
        menu: menuItems,
      },
    });
  } catch (error) {
    console.error('Get restaurant error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }
    res.status(500).json({ success: false, message: 'Server error fetching restaurant details' });
  }
};

// @desc    Create a restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = async (req, res) => {
  try {
    const { name, cuisine, address, imageUrl, rating } = req.body;

    if (!name || !cuisine || !address || !imageUrl) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const restaurant = await Restaurant.create({
      name,
      cuisine,
      address,
      imageUrl,
      rating: rating || 4.5,
    });

    res.status(201).json({ success: true, data: restaurant });
  } catch (error) {
    console.error('Create restaurant error:', error);
    res.status(500).json({ success: false, message: 'Server error creating restaurant' });
  }
};

// @desc    Update a restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = async (req, res) => {
  try {
    const { name, cuisine, address, imageUrl, rating } = req.body;

    let restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { name, cuisine, address, imageUrl, rating },
      { new: true, runValidators: true }
    );

    res.json({ success: true, data: restaurant });
  } catch (error) {
    console.error('Update restaurant error:', error);
    res.status(500).json({ success: false, message: 'Server error updating restaurant' });
  }
};

// @desc    Delete a restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    // Delete associated menu items first
    await MenuItem.deleteMany({ restaurantId: req.params.id });

    // Delete restaurant
    await Restaurant.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Restaurant and its menu items removed successfully' });
  } catch (error) {
    console.error('Delete restaurant error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting restaurant' });
  }
};

module.exports = {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
