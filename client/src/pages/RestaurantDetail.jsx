import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, ArrowLeft, Plus, AlertTriangle, ShieldCheck } from 'lucide-react';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, clearCart } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Cart conflict modal states
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [conflictMessage, setConflictMessage] = useState('');

  useEffect(() => {
    const fetchRestaurantDetail = async () => {
      try {
        const res = await API.get(`/restaurants/${id}`);
        if (res.data.success) {
          setRestaurant(res.data.data.restaurant);
          setMenu(res.data.data.menu);
        }
      } catch (error) {
        console.error('Error fetching restaurant details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantDetail();
  }, [id]);

  // Group menu items by category
  const categories = [...new Set(menu.map((item) => item.category))];

  const handleAddItem = (item) => {
    if (!user) {
      alert('Please log in to add items to your cart.');
      return;
    }

    const restaurantInfo = {
      _id: restaurant._id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
    };

    const result = addToCart(item, restaurantInfo);

    if (result && result.error) {
      // Show conflict resolution modal
      setPendingItem(item);
      setConflictMessage(result.message);
      setConflictModalOpen(true);
    }
  };

  const handleResolveConflict = () => {
    clearCart();
    
    // Retry adding item after clearing cart
    const restaurantInfo = {
      _id: restaurant._id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
    };
    
    addToCart(pendingItem, restaurantInfo);
    
    // Close modal
    setConflictModalOpen(false);
    setPendingItem(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center gap-4">
        <h2 className="text-xl font-bold text-gray-900 font-sans">Restaurant not found</h2>
        <Link to="/" className="btn-primary py-2 px-6">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Restaurant Header Banner */}
      <div className="relative bg-neutral-900 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-0"></div>

        <div className="relative z-10 max-w-5xl mx-auto space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-orange-200 hover:text-white text-sm font-semibold transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Restaurants
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
              {restaurant.name}
            </h1>
            <p className="text-sm sm:text-base text-orange-300 font-semibold tracking-wide uppercase">
              {restaurant.cuisine}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <div className="bg-white/95 text-gray-900 py-1 px-2.5 rounded-lg flex items-center gap-1 shadow-sm font-bold">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {restaurant.rating.toFixed(1)}
            </div>
            <span className="flex items-center gap-1 text-gray-300">
              <MapPin className="h-4 w-4 text-orange-400" /> {restaurant.address}
            </span>
          </div>
        </div>
      </div>

      {/* Menu Categories List */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Menu Navigation */}
          <div className="lg:col-span-1 hidden lg:block">
            <div className="bg-white rounded-2xl border border-gray-100 p-4 sticky top-24 space-y-2 shadow-xs">
              <h3 className="font-bold text-gray-900 text-sm mb-3 px-2 border-b border-gray-100 pb-2">
                Menu Categories
              </h3>
              {categories.map((category) => (
                <a
                  key={category}
                  href={`#category-${category}`}
                  className="block px-3 py-2 text-sm font-semibold text-gray-650 hover:bg-orange-50 hover:text-primary-500 rounded-lg transition-colors"
                >
                  {category}
                </a>
              ))}
            </div>
          </div>

          {/* Menu Items Area */}
          <div className="lg:col-span-3 space-y-12">
            {categories.map((category) => (
              <div key={category} id={`category-${category}`} className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-extrabold text-gray-950 border-b border-gray-200 pb-2">
                  {category}
                </h2>
                
                <div className="space-y-4">
                  {menu
                    .filter((item) => item.category === category)
                    .map((item) => (
                      <div
                        key={item._id}
                        className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 sm:gap-6 shadow-xs hover:shadow-sm transition-shadow"
                      >
                        {/* Food Image */}
                        <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 bg-gray-55 overflow-hidden rounded-xl">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Food Details */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div className="space-y-1">
                            <div className="flex justify-between items-start gap-4">
                              <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">
                                {item.name}
                              </h3>
                              <span className="font-bold text-gray-900 text-sm sm:text-base shrink-0">
                                ₹{Math.round(item.price * 85)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-gray-500 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex justify-between items-center mt-3">
                            <span className="text-xs">
                              {item.available ? (
                                <span className="text-green-600 font-semibold flex items-center gap-1">
                                  <ShieldCheck className="h-3.5 w-3.5" /> In Stock
                                </span>
                              ) : (
                                <span className="text-red-500 font-semibold">Out of Stock</span>
                              )}
                            </span>

                            {item.available && (
                              <button
                                onClick={() => handleAddItem(item)}
                                className="btn-primary py-1 px-3.5 text-xs shadow-xs cursor-pointer font-semibold rounded-lg flex items-center gap-1 transition-all"
                              >
                                <Plus className="h-3.5 w-3.5" /> Add
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Conflict Modal */}
      {conflictModalOpen && (
        <div className="fixed inset-0 z-55 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
              onClick={() => setConflictModalOpen(false)}
            ></div>

            {/* Modal Box */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>
            <div className="inline-block align-middle bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-100">
              <div className="bg-white px-6 pt-6 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start gap-4">
                  <div className="mx-auto shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-amber-50 text-amber-500 sm:mx-0">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:text-left">
                    <h3 className="text-lg font-bold text-gray-900">
                      Cart Conflict Detected
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {conflictMessage}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-4 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                <button
                  type="button"
                  onClick={handleResolveConflict}
                  className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-500 text-base font-semibold text-white hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm cursor-pointer"
                >
                  Clear Cart & Add
                </button>
                <button
                  type="button"
                  onClick={() => setConflictModalOpen(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
