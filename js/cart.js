/**
 * Cart Drawer, Wishlist, Checkout & Common UI Logic — InfineShop Store
 * Barcha sahifalar uchun umumiy savat, sevimlilar va buyurtma mantiqi
 */

import { 
  getCart, 
  getCartSummary, 
  updateCartQty, 
  removeFromCart, 
  clearCart, 
  createOrder, 
  getWishlist, 
  isWishlisted, 
  toggleWishlist, 
  getProductById, 
  addToCart,
  showToast 
} from './storage.js';
import { initGoogleAuth } from './auth.js';
import { notifyNewOrderTelegram } from './telegram.js';

/**
 * Barcha umumiy elementlarni ishga tushirish (Header, Cart, Checkout, Wishlist, Auth)
 */
export function initCommonUI() {
  initCartDrawer();
  initCheckoutModal();
  initWishlistModal();
  initHeaderSearch();
  initCategoryDropdown();
  initGoogleAuth();
  updateBadges();
}

/**
 * 1. Yon tomondan ochiluvchi savat (Cart Drawer)
 */
export function initCartDrawer() {
  const overlay = document.getElementById('cart-drawer-overlay');
  const openButtons = document.querySelectorAll('[data-action="open-cart"]');
  const closeButtons = document.querySelectorAll('[data-action="close-cart"]');
  const checkoutBtn = document.getElementById('cart-checkout-btn');

  if (!overlay) return;

  function openDrawer() {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderCart();
  }

  function closeDrawer() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openDrawer();
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', closeDrawer);
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDrawer();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeDrawer();
    }
  });

  // Savatdan buyurtmaga o'tish tugmasi
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = getCart();
      if (cart.length === 0) {
        showToast("Savatingiz bo'sh. Xarid qilish uchun avval mahsulot tanlang.", "warning");
        return;
      }
      closeDrawer();
      openCheckoutModal();
    });
  }

  // Savat va Wishlist hodisalarini tinglash
  window.addEventListener('cart:updated', () => {
    renderCart();
    updateBadges();
  });

  window.addEventListener('wishlist:updated', () => {
    updateBadges();
    renderWishlist();
  });

  renderCart();
  updateBadges();
}

/**
 * Savat va Wishlist nishonlarini (badges) yangilash
 */
export function updateBadges() {
  // 1. Cart badge
  const { itemsCount } = getCartSummary();
  const cartBadges = document.querySelectorAll('.cart-badge');
  cartBadges.forEach(badge => {
    badge.textContent = itemsCount;
    badge.style.display = itemsCount > 0 ? 'flex' : 'none';
  });

  // 2. Wishlist badge
  const wishlist = getWishlist();
  const wishBadges = document.querySelectorAll('.wishlist-badge');
  wishBadges.forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

/**
 * Savat ichidagi tovarlar ro'yxatini chizish
 */
export function renderCart() {
  const container = document.getElementById('cart-drawer-items');
  const totalEl = document.getElementById('cart-total-value');
  const countTitleEl = document.getElementById('cart-drawer-count');
  const checkoutBtn = document.getElementById('cart-checkout-btn');

  if (!container) return;

  const cart = getCart();
  const { itemsCount, totalPrice } = getCartSummary();

  if (countTitleEl) {
    countTitleEl.textContent = `(${itemsCount})`;
  }

  if (totalEl) {
    totalEl.textContent = `$${totalPrice.toFixed(2)}`;
  }

  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
    checkoutBtn.style.opacity = cart.length === 0 ? '0.5' : '1';
    checkoutBtn.style.cursor = cart.length === 0 ? 'not-allowed' : 'pointer';
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
        </div>
        <p style="font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">Savatingiz bo'sh</p>
        <p style="font-size: 13px; color: var(--text-secondary);">Katalogdan o'zingizga ma'qul kiyimlarni tanlang va xaridni boshlang.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.title}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80'" />
      <div class="cart-item-details">
        <div>
          <h4 class="cart-item-title">${item.title}</h4>
          <div class="cart-item-meta">
            ${item.size ? `<span>O'lcham: <strong>${item.size}</strong></span>` : ''}
            ${item.color ? `<span>• Rang: <strong>${item.color}</strong></span>` : ''}
          </div>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-action="decrease-qty" data-index="${index}">−</button>
            <span class="qty-val">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="increase-qty" data-index="${index}">+</button>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
            <button type="button" class="cart-item-remove" data-action="remove-item" data-index="${index}" title="O'chirish">✕</button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Event listeners for cart item buttons
  container.querySelectorAll('[data-action="decrease-qty"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      updateCartQty(idx, cart[idx].qty - 1);
    });
  });

  container.querySelectorAll('[data-action="increase-qty"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      updateCartQty(idx, cart[idx].qty + 1);
    });
  });

  container.querySelectorAll('[data-action="remove-item"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      removeFromCart(idx);
    });
  });
}

/**
 * 2. Buyurtma Rasmiylashtirish Modali (Checkout Modal)
 */
export function openCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;

  const formView = document.getElementById('checkout-form-view');
  const successView = document.getElementById('checkout-success-view');

  if (formView) formView.style.display = 'block';
  if (successView) successView.style.display = 'none';

  renderCheckoutSummary();

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

export function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function renderCheckoutSummary() {
  const container = document.getElementById('checkout-summary-items');
  const totalEl = document.getElementById('checkout-summary-total');
  const countEl = document.getElementById('checkout-summary-count');

  if (!container) return;

  const cart = getCart();
  const { itemsCount, totalPrice } = getCartSummary();

  if (countEl) countEl.textContent = `${itemsCount} ta mahsulot`;
  if (totalEl) totalEl.textContent = `$${totalPrice.toFixed(2)}`;

  container.innerHTML = cart.map(item => `
    <div class="checkout-item-mini">
      <div class="checkout-item-info">
        <img src="${item.image}" alt="${item.title}" class="checkout-item-thumb" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=100&q=80'" />
        <div>
          <div style="font-weight: 600; color: var(--text-primary);">${item.title}</div>
          <div style="font-size: 11.5px; color: var(--text-secondary);">${item.size ? `O'lcham: ${item.size} • ` : ''}${item.qty} dona</div>
        </div>
      </div>
      <span style="font-weight: 600;">$${(item.price * item.qty).toFixed(2)}</span>
    </div>
  `).join('');
}

export function initCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  const closeButtons = document.querySelectorAll('[data-action="close-checkout"]');
  const form = document.getElementById('checkout-form');

  if (!modal) return;

  closeButtons.forEach(btn => {
    btn.addEventListener('click', closeCheckoutModal);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCheckoutModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeCheckoutModal();
    }
  });

  // Forma yuborilishi
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('checkout-name')?.value.trim();
      const phone = document.getElementById('checkout-phone')?.value.trim();
      const address = document.getElementById('checkout-address')?.value.trim();
      const note = document.getElementById('checkout-note')?.value.trim() || '';
      
      const paymentInput = form.querySelector('input[name="paymentMethod"]:checked');
      const paymentMethod = paymentInput ? paymentInput.value : 'COD (Yetkazilganda to\'lov)';

      if (!name || name.length < 2) {
        showToast("Iltimos, ismingizni to'liq kiriting.", "warning");
        return;
      }

      if (!phone || phone.length < 7) {
        showToast("Iltimos, telefon raqamingizni to'g'ri kiriting.", "warning");
        return;
      }

      if (!address || address.length < 5) {
        showToast("Iltimos, yetkazib berish manzilini aniq ko'rsating.", "warning");
        return;
      }

      const order = createOrder({
        name,
        phone,
        address,
        note,
        paymentMethod
      });

      if (!order) {
        showToast("Savat bo'sh bo'lgani uchun buyurtma yaratilmadi.", "warning");
        return;
      }

      // Telegram Botga real vaqtda buyurtmani yuborish
      notifyNewOrderTelegram(order);

      // Muvaffaqiyatli xarid ko'rinishi
      const formView = document.getElementById('checkout-form-view');
      const successView = document.getElementById('checkout-success-view');
      const orderIdEl = document.getElementById('success-order-id');
      const customerEl = document.getElementById('success-customer-name');
      const totalSuccessEl = document.getElementById('success-order-total');

      if (formView) formView.style.display = 'none';
      if (successView) successView.style.display = 'block';

      if (orderIdEl) orderIdEl.textContent = order.orderId;
      if (customerEl) customerEl.textContent = order.customerName;
      if (totalSuccessEl) totalSuccessEl.textContent = `$${order.totalAmount.toFixed(2)}`;

      form.reset();
      showToast(`Buyurtmangiz qabul qilindi! ID: ${order.orderId}`, "success");
      updateBadges();
      renderCart();
    });
  }
}

/**
 * 3. Sevimlilar Modali (Wishlist Modal)
 */
export function openWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  if (!modal) return;
  renderWishlist();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

export function closeWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

export function renderWishlist() {
  const container = document.getElementById('wishlist-modal-items');
  const countEl = document.getElementById('wishlist-modal-count');

  if (!container) return;

  const wishlist = getWishlist();
  if (countEl) countEl.textContent = `(${wishlist.length})`;

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state" style="padding: 40px 16px;">
        <div class="cart-empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        </div>
        <p style="font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">Sevimlilar ro'yxati bo'sh</p>
        <p style="font-size: 13px; color: var(--text-secondary);">O'zingizga yoqqan kiyimlarni yurakcha belgisi orqali saqlab qo'yishingiz mumkin.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = wishlist.map(id => {
    const prod = getProductById(id);
    if (!prod) return '';

    const img = (prod.images && prod.images[0]) || '';
    return `
      <div class="wishlist-item" data-id="${prod.id}">
        <img src="${img}" alt="${prod.title}" class="wishlist-item-img" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80'" />
        <div class="wishlist-item-info">
          <a href="product.html?id=${prod.id}" class="wishlist-item-title">${prod.title}</a>
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">${prod.subcategory || prod.category}</div>
          <div class="wishlist-item-price">$${prod.price.toFixed(2)}</div>
        </div>
        <div class="wishlist-item-actions">
          <button type="button" class="btn btn-secondary" data-action="wishlist-add-to-cart" data-id="${prod.id}" style="padding: 8px 14px; font-size: 12px;">
            Savatga
          </button>
          <button type="button" class="btn-icon" data-action="wishlist-remove" data-id="${prod.id}" title="O'chirish" style="width: 36px; height: 36px;">
            ✕
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Wishlist item actions
  container.querySelectorAll('[data-action="wishlist-add-to-cart"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.id;
      const product = getProductById(prodId);
      if (product) {
        addToCart(product, 'Standard', '', 1);
        btn.textContent = 'Qo\'shildi';
        btn.disabled = true;
        setTimeout(() => {
          btn.textContent = 'Savatga';
          btn.disabled = false;
        }, 1500);
      }
    });
  });

  container.querySelectorAll('[data-action="wishlist-remove"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.id;
      toggleWishlist(prodId);
      renderWishlist();
    });
  });
}

export function initWishlistModal() {
  const modal = document.getElementById('wishlist-modal');
  const openButtons = document.querySelectorAll('#header-wishlist-btn, [data-action="open-wishlist"]');
  const closeButtons = document.querySelectorAll('[data-action="close-wishlist"]');

  if (!modal) return;

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openWishlistModal();
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', closeWishlistModal);
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeWishlistModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeWishlistModal();
    }
  });
}

/**
 * 4. Header Qidiruv Maydoni (Sahifalararo bog'lanish)
 */
export function initHeaderSearch() {
  const searchInput = document.getElementById('header-search-input');
  if (!searchInput) return;

  // Agar bosh sahifada bo'lmasa, Enter bosilganda index.html?search=... ga yo'naltirish
  const isIndexPage = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '';
  
  if (!isIndexPage) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
          window.location.href = `index.html?search=${encodeURIComponent(query)}`;
        }
      }
    });
  }
}

/**
 * 5. Header "Kategoriyalar" dropdown menyusi
 */
export function initCategoryDropdown() {
  const btn = document.querySelector('.header-dropdown-btn');
  if (!btn) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'header-dropdown-wrapper';
  btn.parentNode.insertBefore(wrapper, btn);
  wrapper.appendChild(btn);

  const menu = document.createElement('div');
  menu.className = 'header-dropdown-menu';
  menu.setAttribute('role', 'menu');

  const categories = [
    { key: 'All', label: 'Hammasi' },
    { key: 'Men', label: 'Erkaklar' },
    { key: 'Women', label: 'Ayollar' },
    { key: 'Children', label: 'Bolalar' },
    { key: 'Brands', label: 'Brendlar' }
  ];

  menu.innerHTML = categories.map(cat => `
    <a href="index.html?cat=${cat.key}" class="header-dropdown-item" data-category="${cat.key}" role="menuitem">
      ${cat.label}
    </a>
  `).join('');

  wrapper.appendChild(menu);

  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-haspopup', 'true');

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menu.classList.toggle('show');
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  menu.querySelectorAll('.header-dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const cat = item.dataset.category;
      const catalogTab = document.querySelector(`.catalog-tab-btn[data-category="${cat}"]`);
      if (catalogTab) {
        e.preventDefault();
        catalogTab.click();
        menu.classList.remove('show');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      menu.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('show')) {
      menu.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}
