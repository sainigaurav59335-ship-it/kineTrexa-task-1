import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { ShoppingBag, ArrowLeft, CreditCard, MapPin, AlertCircle, Sparkles } from 'lucide-react';

// Initialize stripe loading (optional, will only load if stripe secret key matches)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51Nxt80SDFdummykeyvalueforuirendering');

const Checkout = () => {
  const { user } = useAuth();
  const { cartItems, restaurant, subtotal, tax, deliveryFee, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [isMock, setIsMock] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if cart is empty
    if (cartItems.length === 0) {
      navigate('/');
      return;
    }

    const initPayment = async () => {
      try {
        const res = await API.post('/payments/create-payment-intent', { amount: total });
        if (res.data.success) {
          setClientSecret(res.data.clientSecret);
          setIsMock(res.data.isMock);
        }
      } catch (err) {
        console.error('Payment intent initialization error:', err);
        setError('Could not connect to payment gateway. Using mock billing mode.');
        setIsMock(true);
        setClientSecret('mock_secret_' + Math.random().toString(36).substring(2));
      } finally {
        setLoading(false);
      }
    };

    initPayment();
  }, [cartItems, total, navigate]);

  const handlePlaceOrder = async (paymentIntentId, paymentStatus) => {
    try {
      const orderItems = cartItems.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      }));

      const res = await API.post('/orders', {
        restaurantId: restaurant._id,
        items: orderItems,
        totalAmount: total,
        deliveryAddress,
        paymentIntentId,
        paymentStatus,
      });

      if (res.data.success) {
        clearCart();
        navigate(`/order-tracking/${res.data.data._id}`);
      } else {
        setError(res.data.message || 'Failed to place order.');
      }
    } catch (err) {
      console.error('Order creation error:', err);
      setError(err.response?.data?.message || 'Error processing order.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-primary-500 text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-2">Checkout</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Checkout forms */}
          <div className="md:col-span-3 space-y-6">
            {error && (
              <div className="bg-amber-50 border border-amber-250 rounded-lg p-3 flex items-center gap-2 text-sm text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Delivery address card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary-500" /> Delivery Details
              </h2>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Delivery Address
                </label>
                <textarea
                  required
                  placeholder="Enter your complete street address, apartment number, and delivery instructions..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="input-field min-h-24 resize-none"
                />
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary-500" /> Payment Information
              </h2>

              {!deliveryAddress ? (
                <div className="text-sm text-gray-400 py-4 text-center">
                  Please specify your delivery address first.
                </div>
              ) : isMock ? (
                // Display mock card checkout form
                <MockPaymentForm
                  amount={total}
                  onSubmit={(mockIntentId) => handlePlaceOrder(mockIntentId, 'Paid')}
                />
              ) : (
                // Display real Stripe Elements form
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <StripeCardForm
                    amount={total}
                    onSubmit={(intentId) => handlePlaceOrder(intentId, 'Paid')}
                    onError={(msg) => setError(msg)}
                  />
                </Elements>
              )}
            </div>
          </div>

          {/* Cart items summary panel */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-6 sticky top-24">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-150 pb-2">
                <ShoppingBag className="h-5 w-5 text-primary-500" /> Order Summary
              </h2>

              <div className="space-y-4 max-h-60 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between items-start gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Qty: {item.quantity} x ₹{Math.round(item.price * 85)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-gray-900 shrink-0">
                      ₹{Math.round(item.price * item.quantity * 85)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-gray-100"></div>

              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-gray-800">₹{Math.round(subtotal * 85)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (8%)</span>
                  <span className="text-gray-800">₹{Math.round(tax * 85)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="text-gray-800">
                    {deliveryFee === 0 ? (
                      <span className="text-green-600 font-semibold">Free</span>
                    ) : (
                      `₹${Math.round(deliveryFee * 85)}`
                    )}
                  </span>
                </div>
                <div className="h-px bg-gray-250 my-1"></div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-1">
                  <span>Total Due</span>
                  <span className="text-primary-500">₹{Math.round(total * 85)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Mock Payment Card Form Component --- */
const MockPaymentForm = ({ amount, onSubmit }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePay = (e) => {
    e.preventDefault();
    if (!cardNumber || !expiry || !cvc) {
      alert('Please fill in card details.');
      return;
    }

    setSubmitting(true);
    // Simulate transaction loader
    setTimeout(() => {
      setSubmitting(false);
      onSubmit('mock_intent_' + Math.random().toString(36).substring(3, 10));
    }, 2000);
  };

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-3 flex items-start gap-2.5 text-xs text-amber-800 leading-relaxed mb-1">
        <Sparkles className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
        <div>
          <span className="font-bold">Sandbox Mode:</span> Stripe gateway keys are not defined. You are running in offline sandbox mode. Any card number will succeed! (Use <span className="font-semibold">4242 4242 4242 4242</span> for testing)
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Card Number</label>
          <input
            type="text"
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            className="input-field"
            maxLength={19}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Expiration</label>
            <input
              type="text"
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="input-field text-center"
              maxLength={5}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">CVC</label>
            <input
              type="text"
              placeholder="123"
              value={cvc}
              onChange={(e) => setCvc(e.target.value)}
              className="input-field text-center"
              maxLength={3}
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-primary py-3 mt-4 flex justify-center items-center cursor-pointer shadow-md"
      >
        {submitting ? (
          <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
        ) : (
          `Pay ₹${Math.round(amount * 85)} (Sandbox)`
        )}
      </button>
    </form>
  );
};

/* --- Real Stripe Elements Card Form Component --- */
const StripeCardForm = ({ amount, onSubmit, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setSubmitting(true);

    const { error, paymentIntent } = await stripe.confirmCardPayment(
      // The Elements provider injects the clientSecret automatically
      elements.getElement(CardElement),
      {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      }
    );

    if (error) {
      console.error(error);
      onError(error.message || 'Payment failed.');
      setSubmitting(false);
    } else if (paymentIntent.status === 'succeeded') {
      setSubmitting(false);
      onSubmit(paymentIntent.id);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50/50">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '14px',
                color: '#1f2937',
                '::placeholder': {
                  color: '#9ca3af',
                },
              },
            },
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!stripe || submitting}
        className="w-full btn-primary py-3 mt-4 flex justify-center items-center cursor-pointer shadow-md"
      >
        {submitting ? (
          <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
        ) : (
          `Pay ₹${Math.round(amount * 85)}`
        )}
      </button>
    </form>
  );
};

export default Checkout;
