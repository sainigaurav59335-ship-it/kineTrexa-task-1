import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { ClipboardList, MapPin, CheckCircle, Clock, Truck, ShieldAlert, Sparkles, Utensils } from 'lucide-react';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const statusWorkflow = ['Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];

  useEffect(() => {
    const fetchOrderStatus = async () => {
      try {
        const res = await API.get(`/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.data);
          setError('');
        }
      } catch (err) {
        console.error('Error fetching order status:', err);
        setError('Error fetching order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderStatus();

    // Poll the backend every 5 seconds for status updates
    const pollInterval = setInterval(fetchOrderStatus, 5000);

    return () => clearInterval(pollInterval);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center gap-4">
        <ShieldAlert className="h-12 w-12 text-red-500 stroke-1" />
        <h2 className="text-xl font-bold text-gray-900">{error || 'Order not found'}</h2>
        <Link to="/" className="btn-primary py-2 px-6">
          Back to Home
        </Link>
      </div>
    );
  }

  const currentStatusIndex = statusWorkflow.indexOf(order.status);

  // Helper to get step styles & icons
  const getStepStatus = (index) => {
    if (index < currentStatusIndex) return 'completed';
    if (index === currentStatusIndex) return 'current';
    return 'upcoming';
  };

  const getStepIcon = (status, state) => {
    const iconClass = `h-6 w-6 ${state === 'completed' ? 'text-white' : state === 'current' ? 'text-primary-500' : 'text-gray-400'}`;
    switch (status) {
      case 'Placed':
        return <ClipboardList className={iconClass} />;
      case 'Confirmed':
        return <CheckCircle className={iconClass} />;
      case 'Preparing':
        return <Utensils className={iconClass} />;
      case 'Out for Delivery':
        return <Truck className={iconClass} />;
      case 'Delivered':
        return <Clock className={iconClass} />;
      default:
        return <ClipboardList className={iconClass} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-8">
          {/* Order Title */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-100 pb-5 gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-450 uppercase tracking-wider">
                Order Reference
              </p>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-0.5">
                #{order._id.substring(12).toUpperCase()}
              </h1>
            </div>
            <div className="flex flex-col sm:items-end">
              <span className="text-sm font-medium text-gray-500">
                Placed from: <span className="font-bold text-gray-800">{order.restaurantId?.name}</span>
              </span>
              <span className="text-xs text-gray-400 mt-0.5">
                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(order.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Visual Tracking Stepper */}
          <div className="py-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative gap-8 md:gap-2">
              {/* Stepper Connecting Line (desktop only) */}
              <div className="hidden md:block absolute top-6 left-10 right-10 h-0.5 bg-gray-200 z-0">
                <div
                  className="h-full bg-primary-500 transition-all duration-500"
                  style={{ width: `${(currentStatusIndex / (statusWorkflow.length - 1)) * 100}%` }}
                ></div>
              </div>

              {/* Steps */}
              {statusWorkflow.map((status, index) => {
                const state = getStepStatus(index);
                return (
                  <div
                    key={status}
                    className="flex md:flex-col items-center gap-4 md:gap-2 z-10 w-full md:w-auto relative"
                  >
                    {/* Visual Node */}
                    <div
                      className={`h-12 w-12 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        state === 'completed'
                          ? 'bg-primary-500 border-primary-500 shadow-md shadow-primary-200'
                          : state === 'current'
                          ? 'bg-white border-primary-500 ring-4 ring-primary-50'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      {getStepIcon(status, state)}
                    </div>

                    {/* Step Label */}
                    <div className="text-left md:text-center">
                      <p
                        className={`text-sm font-bold ${
                          state === 'completed' || state === 'current'
                            ? 'text-gray-900 font-extrabold'
                            : 'text-gray-450'
                        }`}
                      >
                        {status}
                      </p>
                      {state === 'current' && (
                        <span className="text-[10px] text-primary-500 font-semibold uppercase tracking-wider animate-pulse flex items-center gap-1">
                          <Sparkles className="h-3 w-3 shrink-0" /> In Progress
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          {/* Summary & Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Delivery & Billing */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                  Delivery Destination
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed flex items-start gap-2 bg-gray-50 p-3.5 border border-gray-100 rounded-xl">
                  <MapPin className="h-5 w-5 text-primary-500 shrink-0 mt-0.5" />
                  {order.deliveryAddress}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                  Billing Details
                </h3>
                <div className="bg-gray-50 p-3.5 border border-gray-100 rounded-xl space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Status</span>
                    <span
                      className={`font-bold ${
                        order.paymentStatus === 'Paid' ? 'text-green-600' : 'text-amber-500'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Method</span>
                    <span className="text-gray-800 font-medium">Credit Card (Stripe)</span>
                  </div>
                  <div className="h-px bg-gray-200 my-2"></div>
                  <div className="flex justify-between text-base font-bold text-gray-900">
                    <span>Total Charged</span>
                    <span>₹{Math.round(order.totalAmount * 85)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                Items Ordered
              </h3>
              <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100">
                {order.items.map((item) => (
                  <div key={item._id} className="p-3.5 bg-white flex justify-between items-center text-sm">
                    <div>
                      <p className="font-bold text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Qty: {item.quantity} x ₹{Math.round(item.price * 85)}
                      </p>
                    </div>
                    <span className="font-bold text-gray-900">
                      ₹{Math.round(item.price * item.quantity * 85)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
