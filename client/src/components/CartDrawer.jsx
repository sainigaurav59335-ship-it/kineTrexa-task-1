import { useCart as useCartContext } from '../context/CartContext';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CartDrawer = () => {
  const {
    cartItems,
    restaurant,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    tax,
    deliveryFee,
    total,
  } = useCartContext();

  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
      ></div>

      {/* Sliding Drawer Container */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-xl flex flex-col animate-slide-in">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-900">Your Shopping Cart</h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto py-4 px-6">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3">
                <div className="h-16 w-16 bg-primary-50 rounded-full flex items-center justify-center text-primary-500">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Your cart is empty</h3>
                  <p className="text-gray-500 text-sm mt-1">Add items from a restaurant to place an order</p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="btn-primary mt-2 py-2 px-6"
                >
                  Browse Restaurants
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-primary-50/50 border border-primary-100 rounded-lg p-3 mb-4">
                  <p className="text-xs text-primary-800">
                    Ordering from:{' '}
                    <span className="font-semibold">{restaurant?.name}</span>
                  </p>
                </div>

                {cartItems.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 object-cover rounded-lg bg-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {item.name}
                      </h4>
                      <p className="text-sm text-primary-600 font-medium mt-1">
                        ₹{Math.round(item.price * 85)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden h-8">
                        <button
                          onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          className="px-2 py-1 hover:bg-gray-50 text-gray-500 hover:text-gray-700 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-semibold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                          className="px-2 py-1 hover:bg-gray-50 text-gray-500 hover:text-gray-700 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.menuItemId)}
                        className="text-gray-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer & Totals */}
          {cartItems.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-6 bg-gray-50/50 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>₹{Math.round(subtotal * 85)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Sales Tax (8%)</span>
                  <span>₹{Math.round(tax * 85)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-600 font-medium">Free</span>
                    ) : (
                      `₹${Math.round(deliveryFee * 85)}`
                    )}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-[10px] text-gray-400">
                    Add ₹{Math.round((30 - subtotal) * 85)} more for Free Delivery!
                  </p>
                )}
                <div className="h-px bg-gray-200 my-2"></div>
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Total Amount</span>
                  <span>₹{Math.round(total * 85)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full btn-primary py-3 text-sm font-semibold tracking-wide shadow-md"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
