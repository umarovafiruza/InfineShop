/**
 * LocalStorage Service & Data Access Layer — Nextgen Store
 * Foydalanuvchi va Admin o'rtasida ma'lumotlarni sinxronlash
 */

import { INITIAL_PRODUCTS } from './data.js';

const STORAGE_KEYS = {
  PRODUCTS: 'nextgen_products_v1',
  CART: 'nextgen_cart_v1',
  WISHLIST: 'nextgen_wishlist_v1',
  ORDERS: 'nextgen_orders_v1',
  TELEGRAM: 'nextgen_telegram_config_v1'
};

/* ==========================================================================
   1. Mahsulotlar (Products) API
   ========================================================================== */

/**
 * Barcha mahsulotlarni olish (Agar bo'sh bo'lsa, initial data bilan to'ldiradi)
 */
export function getProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      let changed = false;
      parsed.forEach(p => {
        if (p.brand && p.brand.includes('Nextgen')) {
          p.brand = p.brand.replace('Nextgen', 'InfineShop');
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(parsed));
      }
      return parsed;
    }
    return INITIAL_PRODUCTS;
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
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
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
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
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
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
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
    items: [...cart],
    totalAmount: totalPrice,
    status: 'Yangi', // 'Yangi', 'Tasdiqlangan', 'Yetkazildi'
    createdAt: new Date().toISOString()
  };

  orders.unshift(newOrder);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  clearCart();
  window.dispatchEvent(new CustomEvent('orders:updated', { detail: { newOrder } }));

  // Telegram Botga avtomatik xabar yuborish (agar sozlangan bo'lsa)
  sendOrderToTelegram(newOrder).catch(err => {
    console.warn('Telegram bildirishnoma yuborilmadi:', err);
  });

  return newOrder;
}

export function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const index = orders.findIndex(o => o.orderId === orderId);
  if (index !== -1) {
    orders[index].status = newStatus;
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent('orders:updated'));
    return orders[index];
  }
  return null;
}

/* ==========================================================================
   5. Telegram Bot Integratsiyasi API (V2 Plan)
   ========================================================================== */

export const DEFAULT_TELEGRAM_CONFIG = {
  botToken: '9210638752:AAFJLiWfSrKKmG_L7RlJpjmoNjck_GTiU1M',
  chatId: '7579857040',
  botUsername: '@InfineShop_bot',
  isEnabled: true
};

export function getTelegramConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TELEGRAM);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.TELEGRAM, JSON.stringify(DEFAULT_TELEGRAM_CONFIG));
      return DEFAULT_TELEGRAM_CONFIG;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.botToken || !parsed.chatId) {
      const merged = { ...DEFAULT_TELEGRAM_CONFIG, ...parsed, botToken: DEFAULT_TELEGRAM_CONFIG.botToken, chatId: DEFAULT_TELEGRAM_CONFIG.chatId, isEnabled: true };
      localStorage.setItem(STORAGE_KEYS.TELEGRAM, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch (e) {
    return DEFAULT_TELEGRAM_CONFIG;
  }
}

export function saveTelegramConfig(config) {
  localStorage.setItem(STORAGE_KEYS.TELEGRAM, JSON.stringify(config));
  window.dispatchEvent(new CustomEvent('telegram:updated', { detail: { config } }));
}

export async function sendTelegramMessage(text) {
  const config = getTelegramConfig();
  if (!config.isEnabled || !config.botToken || !config.chatId) {
    return { success: false, reason: 'not_configured' };
  }

  try {
    const url = `https://api.telegram.org/bot${config.botToken.trim()}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.chatId.trim(),
        text: text,
        parse_mode: 'HTML'
      })
    });
    const result = await response.json();
    return { success: result.ok, result };
  } catch (error) {
    console.warn('Telegram xabarnoma yuborishda xatolik:', error);
    return { success: false, error: error.message };
  }
}

export async function sendOrderToTelegram(order) {
  const itemsText = order.items.map(i => `  ▫️ <b>${i.title}</b> (${i.selectedSize || 'Standart'}, ${i.quantity}x) — $${(i.price * i.quantity).toFixed(2)}`).join('\n');
  const message = `🛍 <b>YANGI BUYURTMA #${order.orderId}</b>\n\n` +
    `👤 <b>Mijoz:</b> ${order.customerName}\n` +
    `📞 <b>Telefon:</b> ${order.phone}\n` +
    `📍 <b>Yetkazish manzili:</b> ${order.address}\n` +
    (order.note ? `📝 <b>Mijoz izohi:</b> ${order.note}\n` : '') +
    `\n📦 <b>Buyurtma tarkibi:</b>\n${itemsText}\n\n` +
    `💰 <b>Jami summa:</b> $${order.totalAmount.toFixed(2)}\n` +
    `🚚 <b>Yetkazib berish:</b> ${order.totalAmount >= 75 ? 'Bepul kuryer' : 'Standart'}\n` +
    `🕒 <b>Vaqt:</b> ${new Date(order.createdAt).toLocaleString('uz-UZ')}\n\n` +
    `🤖 <i>InfineShop Store (@InfineShop_bot)</i>`;

  return await sendTelegramMessage(message);
}

/* ==========================================================================
   6. Xabarnoma (Toast Notification Helper)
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
    <span style="display:inline-block; font-size:16px;">${type === 'success' ? '✓' : type === 'warning' ? '⚠' : 'ℹ'}</span>
    <span>${message}</span>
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
