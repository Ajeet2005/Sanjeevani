/*
 * CartContext.jsx — Global cart state
 * Provides cart item count and actions across all components.
 * Currently uses mock state; will connect to backend API later.
 */
import { createContext, useContext, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './authStore.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  /** Add an item to cart; redirects to /login if user is not signed in */
  const addToCart = useCallback(
    (product, qty = 1) => {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: location.pathname } });
        return false;
      }
      const increment = Math.max(1, Number(qty) || 1);
      setCartItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + increment }
              : item
          );
        }
        return [...prev, { ...product, quantity: increment }];
      });
      return true;
    },
    [isAuthenticated, navigate, location.pathname]
  );

  /** Update quantity of an item in cart */
  const updateQuantity = useCallback((productId, qty) => {
    const nextQty = Math.max(1, Number(qty) || 1);
    setCartItems((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: nextQty } : item))
    );
  }, []);

  /** Remove an item from cart entirely */
  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  /** Total number of items in cart (for badge display) */
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, cartCount, addToCart, updateQuantity, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

/** Hook to access cart context from any component */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
