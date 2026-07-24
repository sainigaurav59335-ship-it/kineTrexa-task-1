const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');

// @desc    Add menu item to a restaurant
// @route   POST /api/restaurants/:restaurantId/menu
// @access  Private/Admin
const addMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, available } = req.body;
    const { restaurantId } = req.params;

    // Check if restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    if (!name || !description || price === undefined || !category || !imageUrl) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const menuItem = await MenuItem.create({
      restaurantId,
      name,
      description,
      price,
      category,
      imageUrl,
      available: available !== undefined ? available : true,
    });

    res.status(201).json({ success: true, data: menuItem });
  } catch (error) {
    console.error('Add menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error adding menu item' });
  }
};

// @desc    Update a menu item
// @route   PUT /api/restaurants/:restaurantId/menu/:itemId
// @access  Private/Admin
const updateMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, available } = req.body;
    const { itemId } = req.params;

    let menuItem = await MenuItem.findById(itemId);
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    menuItem = await MenuItem.findByIdAndUpdate(
      itemId,
      { name, description, price, category, imageUrl, available },
      { new: true, runValidators: true }
    );

    res.json({ success: true, data: menuItem });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error updating menu item' });
  }
};

// @desc    Delete a menu item
// @route   DELETE /api/restaurants/:restaurantId/menu/:itemId
// @access  Private/Admin
const deleteMenuItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const menuItem = await MenuItem.findById(itemId);
    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    await MenuItem.findByIdAndDelete(itemId);

    res.json({ success: true, message: 'Menu item removed successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting menu item' });
  }
};

module.exports = {
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
