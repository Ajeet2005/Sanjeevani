/*
 * CartContext.jsx — Global cart state
 * Opens in-page blurred LoginModal when an unauthenticated user clicks Add to Cart,
 * and automatically completes adding the item once they sign in.
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './authStore.js';
import { getProductById } from '../data/productCatalog.js';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'sanjeevani_purchase_cart_v2';

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const { isAuthenticated, openAuthModal } = useAuth();

  const appendItem = useCallback((product, qty = 1) => {
    const increment = Math.max(1, Number(qty) || 1);
    const catalogProduct = getProductById(product.id) || product;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === catalogProduct.id);
      if (existing) {
        return prev.map((item) =>
          item.id === catalogProduct.id
            ? { ...item, quantity: item.quantity + increment }
            : item
        );
      }
      return [...prev, { ...catalogProduct, quantity: increment }];
    });
  }, []);

  /** Add an item to cart; opens blurred LoginModal if user is not signed in */
  const addToCart = useCallback(
    (product, qty = 1) => {
      if (!isAuthenticated) {
        openAuthModal('login', () => appendItem(product, qty));
        return false;
      }
      appendItem(product, qty);
      return true;
    },
    [isAuthenticated, openAuthModal, appendItem]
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

  const removeManyFromCart = useCallback((productIds) => {
    const ids = new Set(productIds);
    setCartItems((prev) => prev.filter((item) => !ids.has(item.id)));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Keep the in-memory cart usable when browser storage is unavailable.
    }
  }, [cartItems]);

  /** Total number of items in cart (for badge display) */
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, cartCount, addToCart, updateQuantity, removeFromCart, removeManyFromCart }}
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
