/**
 * LocalStorage Service & Data Access Layer — InfineShop Store
 * Foydalanuvchi va Admin o'rtasida ma'lumotlarni sinxronlash
 */

import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data.js';

const STORAGE_KEYS = {
  PRODUCTS: 'infineshop_products_v1',
  CART: 'infineshop_cart_v1',
  WISHLIST: 'infineshop_wishlist_v1',
  ORDERS: 'infineshop_orders_v1'
};

/* ==========================================================================
   1. Mahsulotlar (Products) API
   ========================================================================== */

/**
 * Barcha mahsulotlarni olish (Agar bo'sh bo'lsa, initial data bilan to'ldiradi)
 */
export function getProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS) || localStorage.getItem('nextgen_products_v1');
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PRODUCTS;
  } catch (e) {
    console.error('getProducts xatosi:', e);
    return INITIAL_PRODUCTS;
  }
}

/**
 * ID bo'yicha bitta mahsulotni topish
 */
export function getProductById(id) {
  const products = getProducts();
  return products.find(p => String(p.id) === String(id)) || null;
}

/**
 * Barcha mahsulotlarni saqlash
 */
export function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  window.dispatchEvent(new CustomEvent('products:updated', { detail: { products } }));
}

/**
 * Yangi mahsulot qo'shish (Admin uchun)
 */
export function addProduct(productData) {
  const products = getProducts();
  const newProduct = {
    ...productData,
    id: 'prod_' + Date.now().toString().slice(-6),
    rating: productData.rating || 5.0,
    reviewsCount: productData.reviewsCount || 0
  };
  products.unshift(newProduct);
  saveProducts(products);
  return newProduct;
}

/**
 * Mahsulotni tahrirlash (Admin uchun)
 */
export function updateProduct(id, updatedFields) {
  const products = getProducts();
  const index = products.findIndex(p => String(p.id) === String(id));
  if (index !== -1) {
    products[index] = { ...products[index], ...updatedFields };
    saveProducts(products);
    return products[index];
  }
  return null;
}

/**
 * Mahsulotni o'chirish (Admin uchun)
 */
export function deleteProduct(id) {
  let products = getProducts();
  products = products.filter(p => String(p.id) !== String(id));
  saveProducts(products);
}

/* ==========================================================================
   2. Savat (Cart) API
   ========================================================================== */

export function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART) || localStorage.getItem('nextgen_cart_v1');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
}

export function addToCart(product, size, color, qty = 1) {
  const cart = getCart();
  const existingIndex = cart.findIndex(
    item => item.productId === product.id && item.size === size && item.color === color
  );

  if (existingIndex > -1) {
    cart[existingIndex].qty += qty;
  } else {
    cart.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: (product.images && product.images[0]) || '',
      size: size || 'Standard',
      color: color || '',
      qty: qty
    });
  }

  saveCart(cart);
  showToast(`"${product.title}" (${size}) savatga qo'shildi!`, 'success');
}

export function updateCartQty(index, newQty) {
  const cart = getCart();
  if (!cart[index]) return;

  if (newQty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = newQty;
  }
  saveCart(cart);
}

export function removeFromCart(index) {
  const cart = getCart();
  if (cart[index]) {
    cart.splice(index, 1);
    saveCart(cart);
  }
}

export function clearCart() {
  saveCart([]);
}

export function getCartSummary() {
  const cart = getCart();
  const count = cart.reduce((acc, item) => acc + item.qty, 0);
  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  return {
    itemsCount: count,
    totalPrice: Number(total.toFixed(2))
  };
}

/* ==========================================================================
   3. Sevimlilar (Wishlist) API
   ========================================================================== */

export function getWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST) || localStorage.getItem('nextgen_wishlist_v1');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function isWishlisted(productId) {
  const list = getWishlist();
  return list.includes(String(productId));
}

export function toggleWishlist(productId) {
  const idStr = String(productId);
  let list = getWishlist();
  let added = false;

  if (list.includes(idStr)) {
    list = list.filter(id => id !== idStr);
  } else {
    list.push(idStr);
    added = true;
  }

  localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent('wishlist:updated', { detail: { list, productId, added } }));
  showToast(added ? "Sevimlilarga saqlandi!" : "Sevimlilardan olib tashlandi", added ? 'success' : 'info');
  return added;
}

/* ==========================================================================
   4. Buyurtmalar (Orders) API
   ========================================================================== */

export function getOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS) || localStorage.getItem('nextgen_orders_v1');
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
  } catch (e) {
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  window.dispatchEvent(new CustomEvent('orders:updated', { detail: { orders } }));
}

export function createOrder(customerInfo) {
  const cart = getCart();
  if (cart.length === 0) return null;

  const orders = getOrders();
  const { totalPrice } = getCartSummary();

  const newOrder = {
    orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    customerName: customerInfo.name,
    phone: customerInfo.phone,
    address: customerInfo.address,
    note: customerInfo.note || '',
    paymentMethod: customerInfo.paymentMethod || 'COD',
    items: [...cart],
    totalAmount: totalPrice,
    status: 'Yangi', // 'Yangi', 'Tasdiqlangan', 'Yetkazildi'
    createdAt: new Date().toISOString()
  };

  orders.unshift(newOrder);
  saveOrders(orders);
  clearCart();
  return newOrder;
}

export function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const index = orders.findIndex(o => o.orderId === orderId);
  if (index !== -1) {
    orders[index].status = newStatus;
    saveOrders(orders);
    return orders[index];
  }
  return null;
}

export function deleteOrder(orderId) {
  let orders = getOrders();
  orders = orders.filter(o => o.orderId !== orderId);
  saveOrders(orders);
}

/* ==========================================================================
   5. Xabarnoma (Toast Notification Helper)
   ========================================================================== */

export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3200);
}
