import { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart when user changes
  useEffect(() => {
    if (user) {
      const savedCart = localStorage.getItem(`cart_items_${user._id}`);
      const savedRestaurant = localStorage.getItem(`cart_restaurant_${user._id}`);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      } else {
        setCartItems([]);
      }
      if (savedRestaurant) {
        setRestaurant(JSON.parse(savedRestaurant));
      } else {
        setRestaurant(null);
      }
    } else {
      setCartItems([]);
      setRestaurant(null);
    }
  }, [user]);

  // Save cart changes to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem(`cart_items_${user._id}`, JSON.stringify(cartItems));
      if (restaurant) {
        localStorage.setItem(`cart_restaurant_${user._id}`, JSON.stringify(restaurant));
      } else {
        localStorage.removeItem(`cart_restaurant_${user._id}`);
      }
    }
  }, [cartItems, restaurant, user]);

  // Add item to cart
  const addToCart = (item, restaurantInfo) => {
    // Prevent adding from different restaurant
    if (restaurant && restaurant._id !== restaurantInfo._id) {
      return {
        error: true,
        message: `You already have items from "${restaurant.name}" in your cart. Would you like to clear your cart and start a new order?`,
        conflictingRestaurant: restaurantInfo,
      };
    }

    if (!restaurant) {
      setRestaurant(restaurantInfo);
    }

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.menuItemId === item._id);
      if (existingItem) {
        return prevItems.map((i) =>
          i.menuItemId === item._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        return [
          ...prevItems,
          {
            menuItemId: item._id,
            name: item.name,
            price: item.price,
            imageUrl: item.imageUrl,
            quantity: 1,
          },
        ];
      }
    });

    setIsCartOpen(true);
    return { success: true };
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => {
      const newItems = prevItems.filter((i) => i.menuItemId !== itemId);
      if (newItems.length === 0) {
        setRestaurant(null);
      }
      return newItems;
    });
  };

  // Update item quantity
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((i) => (i.menuItemId === itemId ? { ...i, quantity } : i))
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
    setRestaurant(null);
  };

  // Computed totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08; // 8% tax rate
  const deliveryFee = subtotal > 0 ? (subtotal > 30 ? 0 : 3.99) : 0; // free delivery over $30
  const total = subtotal + tax + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        restaurant,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        subtotal: Math.round(subtotal * 100) / 100,
        tax: Math.round(tax * 100) / 100,
        deliveryFee: Math.round(deliveryFee * 100) / 100,
        total: Math.round(total * 100) / 100,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
