import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Calendar, ChevronRight, ShoppingBag, CreditCard, Clock } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get('/orders/my-orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-center border-b border-gray-200 pb-4">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">My Orders</h1>
          <span className="bg-primary-55 text-primary-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {orders.length} orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl py-16 px-4 text-center max-w-lg mx-auto shadow-xs space-y-4">
            <div className="h-16 w-16 bg-primary-50 rounded-full flex items-center justify-center text-primary-500 mx-auto">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">No orders placed yet</h3>
              <p className="text-gray-500 text-sm mt-1">
                You haven't ordered anything yet. Browse our selection and order your first meal!
              </p>
            </div>
            <Link to="/" className="btn-primary inline-flex mt-2 py-2 px-6">
              Find Restaurants
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const itemSummary = order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ');
              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs hover:shadow-sm transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  {/* Left: Restaurant Info & Details */}
                  <div className="flex gap-4 min-w-0">
                    <img
                      src={order.restaurantId?.imageUrl}
                      alt={order.restaurantId?.name}
                      className="h-16 w-16 object-cover rounded-xl bg-gray-100 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-bold text-gray-900 text-base truncate">
                        {order.restaurantId?.name}
                      </h3>
                      <p className="text-xs text-gray-400 font-medium truncate">
                        {itemSummary}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-primary-650">
                          ₹{Math.round(order.totalAmount * 85)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Status and Tracker Button */}
                  <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-0 pt-4 md:pt-0">
                    <div className="flex flex-col items-start md:items-end gap-1">
                      {/* Order status pill */}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          order.status === 'Delivered'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-orange-50 text-orange-700 animate-pulse'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {order.status}
                      </span>

                      {/* Payment status */}
                      <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        Payment: {order.paymentStatus}
                      </span>
                    </div>

                    <Link
                      to={`/order-tracking/${order._id}`}
                      className="btn-secondary py-1.5 px-4 text-xs font-bold border-gray-250 text-gray-700 flex items-center gap-1 cursor-pointer"
                    >
                      Track <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
