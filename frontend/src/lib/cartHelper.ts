import { Product } from './types';

export interface CartItem {
  product: Product;
  quantity: number;
}

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem('omni_cart');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: any) => ({
      ...item,
      quantity: Math.max(1, parseInt(String(item.quantity), 10) || 1)
    }));
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]): void {
  if (typeof window === 'undefined') return;
  const sanitized = cart.map(item => ({
    ...item,
    quantity: Math.max(0, parseInt(String(item.quantity), 10) || 0)
  })).filter(item => item.quantity > 0);

  localStorage.setItem('omni_cart', JSON.stringify(sanitized));
  window.dispatchEvent(new Event('omni_cart_updated'));
}

export function addToCartHelper(product: Product, quantity = 1): CartItem[] {
  const currentCart = getCart();
  const qtyToAdd = Math.max(1, parseInt(String(quantity), 10) || 1);
  const existingIndex = currentCart.findIndex(item => item.product.id === product.id);
  let updated: CartItem[];

  if (existingIndex > -1) {
    updated = [...currentCart];
    const currentQty = parseInt(String(updated[existingIndex].quantity), 10) || 1;
    updated[existingIndex].quantity = currentQty + qtyToAdd;
  } else {
    updated = [...currentCart, { product, quantity: qtyToAdd }];
  }

  saveCart(updated);
  return updated;
}

export function removeFromCartHelper(productId: string): CartItem[] {
  const currentCart = getCart();
  const updated = currentCart.filter(item => item.product.id !== productId);
  saveCart(updated);
  return updated;
}

export function updateCartQuantityHelper(productId: string, delta: number): CartItem[] {
  const currentCart = getCart();
  const step = parseInt(String(delta), 10) || 0;
  
  const updated = currentCart
    .map(item => {
      if (item.product.id === productId) {
        const currentQty = parseInt(String(item.quantity), 10) || 1;
        const newQty = currentQty + step;
        return { ...item, quantity: newQty };
      }
      return item;
    })
    .filter(item => item.quantity > 0);

  saveCart(updated);
  return updated;
}

export function setCartQuantityHelper(productId: string, exactQty: number): CartItem[] {
  const targetQty = parseInt(String(exactQty), 10) || 0;
  if (targetQty <= 0) {
    return removeFromCartHelper(productId);
  }
  const currentCart = getCart();
  const updated = currentCart.map(item => {
    if (item.product.id === productId) {
      return { ...item, quantity: targetQty };
    }
    return item;
  });
  saveCart(updated);
  return updated;
}

export function getCartSummary(cart: CartItem[]) {
  const totalCount = cart.reduce((sum, item) => sum + (parseInt(String(item.quantity), 10) || 0), 0);
  const totalPrice = cart.reduce((sum, item) => {
    const price = typeof item.product.price === 'number' ? item.product.price : parseFloat(String(item.product.price || 0));
    const qty = parseInt(String(item.quantity), 10) || 0;
    return sum + (price * qty);
  }, 0);
  return { totalCount, totalPrice };
}
