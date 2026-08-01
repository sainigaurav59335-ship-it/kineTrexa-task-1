import { useState, useEffect } from 'react';
import API from '../services/api';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  ListOrdered,
  Plus,
  Edit2,
  Trash2,
  Check,
  Eye,
  UtensilsCrossed,
  X,
  AlertCircle
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, orders, restaurants
  
  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  
  // Orders State
  const [orders, setOrders] = useState([]);
  
  // Restaurants State
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null); // For menu CRUD
  const [menuItems, setMenuItems] = useState([]);
  
  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  // Modals States
  const [restaurantModalOpen, setRestaurantModalOpen] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null); // null means adding
  const [restaurantForm, setRestaurantForm] = useState({
    name: '',
    cuisine: '',
    address: '',
    imageUrl: '',
    rating: 4.5
  });

  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState(null); // null means adding
  const [menuForm, setMenuForm] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Mains',
    imageUrl: '',
    available: true
  });

  // Fetch initial dashboard data
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setActionError('');
    try {
      if (activeTab === 'analytics') {
        const res = await API.get('/orders/analytics/summary');
        if (res.data.success) setAnalytics(res.data.data);
      } else if (activeTab === 'orders') {
        const res = await API.get('/orders');
        if (res.data.success) setOrders(res.data.data);
      } else if (activeTab === 'restaurants') {
        const res = await API.get('/restaurants');
        if (res.data.success) {
          setRestaurants(res.data.data);
          // If a restaurant was selected, refresh its menu items
          if (selectedRestaurant) {
            const menuRes = await API.get(`/restaurants/${selectedRestaurant._id}`);
            if (menuRes.data.success) setMenuItems(menuRes.data.data.menu);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setActionError('Failed to fetch data from server.');
    } finally {
      setLoading(false);
    }
  };

  /* --- Order Actions --- */
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await API.put(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      setActionError('Error updating order status.');
    }
  };

  /* --- Restaurant CRUD Actions --- */
  const handleOpenRestaurantModal = (restaurant = null) => {
    if (restaurant) {
      setEditingRestaurant(restaurant);
      setRestaurantForm({
        name: restaurant.name,
        cuisine: restaurant.cuisine,
        address: restaurant.address,
        imageUrl: restaurant.imageUrl,
        rating: restaurant.rating
      });
    } else {
      setEditingRestaurant(null);
      setRestaurantForm({
        name: '',
        cuisine: '',
        address: '',
        imageUrl: '',
        rating: 4.5
      });
    }
    setRestaurantModalOpen(true);
  };

  const handleRestaurantSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRestaurant) {
        // Update
        const res = await API.put(`/restaurants/${editingRestaurant._id}`, restaurantForm);
        if (res.data.success) {
          setRestaurants(restaurants.map(r => r._id === editingRestaurant._id ? res.data.data : r));
        }
      } else {
        // Create
        const res = await API.post('/restaurants', restaurantForm);
        if (res.data.success) {
          setRestaurants([...restaurants, res.data.data]);
        }
      }
      setRestaurantModalOpen(false);
    } catch (err) {
      console.error('Error submitting restaurant:', err);
      setActionError('Failed to save restaurant.');
    }
  };

  const handleDeleteRestaurant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant and all its menu items?')) return;
    try {
      const res = await API.delete(`/restaurants/${id}`);
      if (res.data.success) {
        setRestaurants(restaurants.filter(r => r._id !== id));
        if (selectedRestaurant?._id === id) {
          setSelectedRestaurant(null);
          setMenuItems([]);
        }
      }
    } catch (err) {
      console.error('Error deleting restaurant:', err);
      setActionError('Failed to delete restaurant.');
    }
  };

  const handleSelectRestaurantMenu = async (restaurant) => {
    setSelectedRestaurant(restaurant);
    setLoading(true);
    try {
      const res = await API.get(`/restaurants/${restaurant._id}`);
      if (res.data.success) {
        setMenuItems(res.data.data.menu);
      }
    } catch (err) {
      console.error('Error fetching menu items:', err);
      setActionError('Failed to load menu items.');
    } finally {
      setLoading(false);
    }
  };

  /* --- Menu Item CRUD Actions --- */
  const handleOpenMenuModal = (menuItem = null) => {
    if (menuItem) {
      setEditingMenuItem(menuItem);
      setMenuForm({
        name: menuItem.name,
        description: menuItem.description,
        price: menuItem.price,
        category: menuItem.category,
        imageUrl: menuItem.imageUrl,
        available: menuItem.available
      });
    } else {
      setEditingMenuItem(null);
      setMenuForm({
        name: '',
        description: '',
        price: 0,
        category: 'Mains',
        imageUrl: '',
        available: true
      });
    }
    setMenuModalOpen(true);
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestaurant) return;
    const url = `/restaurants/${selectedRestaurant._id}/menu`;
    
    try {
      if (editingMenuItem) {
        // Update
        const res = await API.put(`${url}/${editingMenuItem._id}`, menuForm);
        if (res.data.success) {
          setMenuItems(menuItems.map(item => item._id === editingMenuItem._id ? res.data.data : item));
        }
      } else {
        // Create
        const res = await API.post(url, menuForm);
        if (res.data.success) {
          setMenuItems([...menuItems, res.data.data]);
        }
      }
      setMenuModalOpen(false);
    } catch (err) {
      console.error('Error saving menu item:', err);
      setActionError('Failed to save menu item.');
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      const res = await API.delete(`/restaurants/${selectedRestaurant._id}/menu/${itemId}`);
      if (res.data.success) {
        setMenuItems(menuItems.filter(item => item._id !== itemId));
      }
    } catch (err) {
      console.error('Error deleting menu item:', err);
      setActionError('Failed to delete menu item.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-end border-b border-gray-200 pb-4 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Manage orders, update menus, and view sales intelligence</p>
          </div>
          
          {/* Navigation tabs */}
          <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-xs shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'text-gray-600 hover:text-primary-500'
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'text-gray-600 hover:text-primary-500'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('restaurants')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                activeTab === 'restaurants'
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'text-gray-600 hover:text-primary-500'
              }`}
            >
              Menu Editor
            </button>
          </div>
        </div>

        {actionError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <span>{actionError}</span>
          </div>
        )}

        {/* LOADING INDICATOR */}
        {loading && !analytics && orders.length === 0 && restaurants.length === 0 ? (
          <div className="min-h-80 flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          /* TAB CONTENT CONTAINER */
          <div className="space-y-6">
            
            {/* 1. ANALYTICS PANEL */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-8">
                {/* Stats cards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs flex items-center gap-5">
                    <div className="h-12 w-12 rounded-xl bg-orange-50 text-primary-500 flex items-center justify-center shrink-0">
                      <DollarSign className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Revenue</p>
                      <h3 className="text-2xl font-black text-gray-900 mt-1">₹{Math.round(analytics.totalRevenue * 85)}</h3>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs flex items-center gap-5">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Orders</p>
                      <h3 className="text-2xl font-black text-gray-900 mt-1">{analytics.totalOrders}</h3>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs flex items-center gap-5">
                    <div className="h-12 w-12 rounded-xl bg-green-50 text-green-500 flex items-center justify-center shrink-0">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Average Order</p>
                      <h3 className="text-2xl font-black text-gray-900 mt-1">
                        ₹{analytics.totalOrders > 0 ? Math.round((analytics.totalRevenue / analytics.totalOrders) * 85) : 0}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Detailed breakdown tables */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Popular Dishes */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-4">
                    <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <TrendingUp className="h-5 w-5 text-primary-500" /> Popular Dishes
                    </h3>
                    <div className="divide-y divide-gray-100">
                      {analytics.popularItems.map((item, index) => (
                        <div key={index} className="py-3 flex justify-between items-center text-sm">
                          <div>
                            <span className="font-semibold text-gray-800">{item.name}</span>
                            <span className="text-gray-400 text-xs ml-2">({item.quantity} sold)</span>
                          </div>
                          <span className="font-bold text-gray-900">₹{Math.round(item.revenue * 85)}</span>
                        </div>
                      ))}
                      {analytics.popularItems.length === 0 && (
                        <p className="text-gray-400 py-4 text-center text-sm">No sales recorded yet.</p>
                      )}
                    </div>
                  </div>

                  {/* Order Status Breakdown */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-4">
                    <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <ListOrdered className="h-5 w-5 text-primary-500" /> Order Tracking Overview
                    </h3>
                    <div className="space-y-4">
                      {Object.entries(analytics.statusBreakdown).map(([status, count]) => {
                        const percent = analytics.totalOrders > 0 ? (count / analytics.totalOrders) * 100 : 0;
                        return (
                          <div key={status} className="space-y-1 text-sm">
                            <div className="flex justify-between font-semibold">
                              <span className="text-gray-700">{status}</span>
                              <span className="text-gray-900">{count}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary-500 rounded-full"
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ORDERS MANAGEMENT */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <th className="py-4 px-6">Order ID</th>
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Restaurant</th>
                        <th className="py-4 px-6">Total Amount</th>
                        <th className="py-4 px-6">Payment</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-gray-50/50">
                          <td className="py-4 px-6 font-bold text-gray-700">
                            #{order._id.substring(12).toUpperCase()}
                          </td>
                          <td className="py-4 px-6">
                            <p className="font-semibold text-gray-900">{order.userId?.name}</p>
                            <p className="text-xs text-gray-400">{order.userId?.email}</p>
                          </td>
                          <td className="py-4 px-6 font-semibold text-gray-800">
                            {order.restaurantId?.name}
                          </td>
                          <td className="py-4 px-6 font-bold text-primary-650">
                            ₹{Math.round(order.totalAmount * 85)}
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                order.paymentStatus === 'Paid'
                                  ? 'bg-green-55 text-green-700'
                                  : 'bg-amber-50 text-amber-600'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                order.status === 'Delivered'
                                  ? 'bg-gray-100 text-gray-700'
                                  : 'bg-orange-50 text-primary-650 animate-pulse'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            {/* Update Status Dropdown */}
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                              className="text-xs border border-gray-250 rounded-lg p-1 bg-white focus:ring-1 focus:ring-primary-500 focus:outline-none cursor-pointer"
                            >
                              <option value="Placed">Placed</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Preparing">Preparing</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan="7" className="py-12 text-center text-gray-400">
                            No orders placed yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. RESTAURANTS & MENU CRUD */}
            {activeTab === 'restaurants' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left side: Restaurants List */}
                <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 p-5 shadow-xs space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h3 className="font-bold text-gray-900 text-base">Restaurants</h3>
                    <button
                      onClick={() => handleOpenRestaurantModal()}
                      className="btn-primary py-1 px-3 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add New
                    </button>
                  </div>

                  <div className="space-y-2 divide-y divide-gray-100 max-h-[500px] overflow-y-auto pr-1">
                    {restaurants.map((restaurant) => (
                      <div
                        key={restaurant._id}
                        onClick={() => handleSelectRestaurantMenu(restaurant)}
                        className={`p-3 rounded-xl flex items-center justify-between gap-3 cursor-pointer group transition-colors ${
                          selectedRestaurant?._id === restaurant._id
                            ? 'bg-primary-50 border border-primary-100'
                            : 'hover:bg-gray-50 border border-transparent'
                        }`}
                      >
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-gray-900 group-hover:text-primary-500 transition-colors truncate">
                            {restaurant.name}
                          </h4>
                          <p className="text-xs text-gray-400 mt-0.5 truncate">{restaurant.cuisine}</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenRestaurantModal(restaurant);
                            }}
                            className="p-1 rounded-lg text-gray-400 hover:bg-gray-105 hover:text-gray-700 cursor-pointer"
                            title="Edit details"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteRestaurant(restaurant._id);
                            }}
                            className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {restaurants.length === 0 && (
                      <p className="text-gray-400 py-8 text-center text-sm">No restaurants added yet.</p>
                    )}
                  </div>
                </div>

                {/* Right side: Selected Restaurant's Menu Items */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-xs space-y-4">
                  {!selectedRestaurant ? (
                    <div className="h-80 flex flex-col items-center justify-center text-center text-gray-400 gap-3">
                      <UtensilsCrossed className="h-10 w-10 text-gray-350 stroke-1" />
                      <p className="text-sm">Select a restaurant from the left panel to manage its menu items.</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                        <div>
                          <h3 className="font-bold text-gray-950 text-base">
                            Menu: <span className="text-primary-500">{selectedRestaurant.name}</span>
                          </h3>
                          <p className="text-xs text-gray-400 mt-0.5">Showing {menuItems.length} items</p>
                        </div>
                        <button
                          onClick={() => handleOpenMenuModal()}
                          className="btn-primary py-1.5 px-3 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Menu Item
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                        {menuItems.map((item) => (
                          <div
                            key={item._id}
                            className="border border-gray-100 rounded-xl p-3 flex gap-3 shadow-2xs hover:shadow-xs hover:border-gray-150 transition-all"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-16 w-16 object-cover rounded-lg bg-gray-100 shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between gap-2">
                                  <h4 className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                                    {item.name}
                                  </h4>
                                  <span className="font-bold text-xs sm:text-sm text-gray-800 shrink-0">
                                    ₹{Math.round(item.price * 85)}
                                  </span>
                                </div>
                                <p className="text-[10px] text-gray-400 uppercase font-semibold tracking-wider mt-0.5">
                                  {item.category}
                                </p>
                              </div>
                              <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
                                <span
                                  className={`text-[10px] font-bold ${
                                    item.available ? 'text-green-600' : 'text-red-500'
                                  }`}
                                >
                                  {item.available ? 'Available' : 'Unavailable'}
                                </span>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleOpenMenuModal(item)}
                                    className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                                    title="Edit item"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteMenuItem(item._id)}
                                    className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                                    title="Delete item"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {menuItems.length === 0 && (
                          <div className="col-span-2 py-12 text-center text-gray-400 text-sm">
                            This restaurant doesn't have any menu items yet.
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- RESTAURANT MODAL --- */}
      {restaurantModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setRestaurantModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-middle bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-gray-900">{editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant'}</h3>
                <button onClick={() => setRestaurantModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleRestaurantSubmit}>
                <div className="p-6 space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Restaurant Name</label>
                    <input
                      type="text"
                      required
                      value={restaurantForm.name}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                      className="input-field"
                      placeholder="e.g. Pizza Palace"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Cuisine Style</label>
                    <input
                      type="text"
                      required
                      value={restaurantForm.cuisine}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisine: e.target.value })}
                      className="input-field"
                      placeholder="e.g. Italian & Pizza"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={restaurantForm.address}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, address: e.target.value })}
                      className="input-field"
                      placeholder="e.g. 456 Olive St, Rome City"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Restaurant Photo URL</label>
                    <input
                      type="url"
                      required
                      value={restaurantForm.imageUrl}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, imageUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://unsplash.com/..."
                    />
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse gap-2">
                  <button type="submit" className="btn-primary py-2 px-5 text-sm cursor-pointer font-semibold shadow-xs">Save</button>
                  <button type="button" onClick={() => setRestaurantModalOpen(false)} className="btn-secondary py-2 px-4 text-sm cursor-pointer font-semibold border-gray-300 text-gray-700">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* --- MENU ITEM MODAL --- */}
      {menuModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setMenuModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-middle bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-gray-900">{editingMenuItem ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
                <button onClick={() => setMenuModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleMenuSubmit}>
                <div className="p-6 space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Item Name</label>
                      <input
                        type="text"
                        required
                        value={menuForm.name}
                        onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                        className="input-field"
                        placeholder="e.g. Pepperoni Pizza"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={menuForm.price}
                        onChange={(e) => setMenuForm({ ...menuForm, price: parseFloat(e.target.value) || 0 })}
                        className="input-field"
                        placeholder="e.g. 12.99"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={menuForm.category}
                      onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                      className="input-field cursor-pointer bg-white"
                    >
                      <option value="Starters">Starters</option>
                      <option value="Mains">Mains</option>
                      <option value="Desserts">Desserts</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Description</label>
                    <textarea
                      required
                      value={menuForm.description}
                      onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                      className="input-field h-20 resize-none"
                      placeholder="Describe what's in this dish..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Item Photo URL</label>
                    <input
                      type="url"
                      required
                      value={menuForm.imageUrl}
                      onChange={(e) => setMenuForm({ ...menuForm, imageUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://unsplash.com/..."
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="available"
                      checked={menuForm.available}
                      onChange={(e) => setMenuForm({ ...menuForm, available: e.target.checked })}
                      className="h-4 w-4 rounded-md text-primary-500 focus:ring-primary-500 border-gray-300 cursor-pointer"
                    />
                    <label htmlFor="available" className="text-sm font-semibold text-gray-700 cursor-pointer">Available in Menu</label>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse gap-2">
                  <button type="submit" className="btn-primary py-2 px-5 text-sm cursor-pointer font-semibold shadow-xs">Save</button>
                  <button type="button" onClick={() => setMenuModalOpen(false)} className="btn-secondary py-2 px-4 text-sm cursor-pointer font-semibold border-gray-300 text-gray-700">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
