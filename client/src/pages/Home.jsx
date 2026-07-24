import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Search, Star, MapPin, UtensilsCrossed } from 'lucide-react';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await API.get('/restaurants');
        if (res.data.success) {
          setRestaurants(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // Extract unique cuisines for filter tags
  const cuisines = ['All', ...new Set(restaurants.map((r) => r.cuisine.split(' & ')[0]))];

  // Filter restaurants based on search term and cuisine tag
  const filteredRestaurants = restaurants.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCuisine =
      selectedCuisine === 'All' || r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase());
    return matchesSearch && matchesCuisine;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Premium Hero Banner */}
      <div className="relative bg-neutral-900 text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Image overlay */}
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"
            alt="Delicious food table background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary-650 to-amber-600/30 mix-blend-multiply z-0"></div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            Hungry? We've Got You Covered
          </h1>
          <p className="text-lg sm:text-xl text-orange-50/90 font-light max-w-2xl mx-auto">
            Order delicious food from your favorite restaurants and get it delivered straight to your door.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto relative rounded-2xl shadow-lg overflow-hidden bg-white mt-8">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
              <Search className="h-5 w-5" />
            </div>
            <input
              type="text"
              placeholder="Search for restaurants, cuisines, dishes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-gray-900 focus:outline-none placeholder-gray-400 text-sm sm:text-base border-0"
            />
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-8">
        {/* Cuisine Filter Tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
          <span className="text-sm font-semibold text-gray-500 mr-2 flex items-center gap-1.5 shrink-0">
            <UtensilsCrossed className="h-4 w-4" /> Filter by:
          </span>
          {cuisines.map((cuisine) => (
            <button
              key={cuisine}
              onClick={() => setSelectedCuisine(cuisine)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                selectedCuisine === cuisine
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-500'
              }`}
            >
              {cuisine}
            </button>
          ))}
        </div>

        {/* Restaurants Section */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
              {searchTerm || selectedCuisine !== 'All' ? 'Search Results' : 'Popular Restaurants'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Showing {filteredRestaurants.length} locations
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card h-80 animate-pulse bg-white">
                  <div className="h-44 bg-gray-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl py-16 px-4 text-center max-w-lg mx-auto shadow-xs">
              <UtensilsCrossed className="h-12 w-12 text-gray-300 mx-auto mb-4 stroke-1" />
              <h3 className="text-base font-bold text-gray-900">No restaurants match your search</h3>
              <p className="text-gray-500 text-sm mt-1">
                Try searching for a different keyword or removing selected filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredRestaurants.map((restaurant) => (
                <div
                  key={restaurant._id}
                  onClick={() => navigate(`/restaurant/${restaurant._id}`)}
                  className="card group cursor-pointer"
                >
                  {/* Restaurant Image */}
                  <div className="h-44 overflow-hidden relative bg-gray-100">
                    <img
                      src={restaurant.imageUrl}
                      alt={restaurant.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs py-1 px-2 rounded-lg flex items-center gap-1 shadow-sm text-xs font-bold text-gray-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {restaurant.rating.toFixed(1)}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-gray-900 group-hover:text-primary-500 transition-colors text-base truncate">
                      {restaurant.name}
                    </h3>
                    <p className="text-xs text-primary-600 font-semibold tracking-wide uppercase">
                      {restaurant.cuisine}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {restaurant.address}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
