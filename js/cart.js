/**
 * Cart Drawer & Checkout Modal Logic — Nextgen Store
 * Savat paneli, buyurtma rasmiylashtirish, bepul yetkazish sanog'i va kupon
 */

import { getCart, getCartSummary, updateCartQty, removeFromCart, createOrder, getWishlist, showToast } from './storage.js';

let appliedPromo = null; // { code: 'INFINESHOP', discountPercent: 10 }

export function initCartDrawer() {
  const overlay = document.getElementById('cart-drawer-overlay');
  const openButtons = document.querySelectorAll('[data-action="open-cart"]');
  const closeButtons = document.querySelectorAll('[data-action="close-cart"]');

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

  // Event listeners
  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openDrawer();
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', closeDrawer);
  });

  // Overlay click to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeDrawer();
    }
  });

  // Escape key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeDrawer();
    }
  });

  // Listen to custom cart & wishlist update events
  window.addEventListener('cart:updated', () => {
    renderCart();
    updateBadges();
  });

  window.addEventListener('wishlist:updated', () => {
    updateBadges();
  });

  // Kupon formasini ulash
  initPromoCode();

  // 2. Checkout Modal init
  initCheckoutModal(closeDrawer);

  // Initial render
  renderCart();
  updateBadges();
}

/**
 * Header va tugmalardagi savat va wishlist nishonlarini (badge) yangilash
 */
export function updateBadges() {
  const { itemsCount } = getCartSummary();
  const cartBadges = document.querySelectorAll('.cart-badge');
  cartBadges.forEach(badge => {
    badge.textContent = itemsCount;
    badge.style.display = itemsCount > 0 ? 'flex' : 'none';
  });

  const wishlist = getWishlist();
  const wishBadges = document.querySelectorAll('.wishlist-badge');
  wishBadges.forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

/**
 * Kupon kiritish mantiqi
 */
function initPromoCode() {
  const promoInput = document.getElementById('cart-promo-input');
  const promoBtn = document.getElementById('cart-promo-btn');
  const promoMsg = document.getElementById('cart-promo-msg');

  if (!promoBtn || !promoInput) return;

  promoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const code = promoInput.value.trim().toUpperCase();
    if (!code) return;

    if (code === 'INFINESHOP' || code === 'NEXTGEN') {
      appliedPromo = { code: 'INFINESHOP', discountPercent: 10 };
      if (promoMsg) {
        promoMsg.textContent = "✓ 'INFINESHOP' kuponi faollashtirildi: -10% chegirma!";
        promoMsg.style.color = "var(--status-success)";
        promoMsg.style.display = "block";
      }
      showToast("Kupon qo'llandi: 10% chegirma berildi!", "success");
      renderCart();
    } else {
      if (promoMsg) {
        promoMsg.textContent = "Noto'g'ri kupon kodi";
        promoMsg.style.color = "var(--badge-sale-text)";
        promoMsg.style.display = "block";
      }
    }
  });
}

/**
 * Savat ichidagi tovarlar ro'yxatini va oraliq summani chizish
 */
export function renderCart() {
  const container = document.getElementById('cart-drawer-items');
  const totalEl = document.getElementById('cart-total-value');
  const countTitleEl = document.getElementById('cart-drawer-count');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const trackerBar = document.getElementById('shipping-tracker-bar');
  const trackerText = document.getElementById('shipping-tracker-text');
  const promoRow = document.getElementById('cart-promo-row');
  const discountValEl = document.getElementById('cart-discount-value');

  if (!container) return;

  const cart = getCart();
  const { itemsCount, totalPrice } = getCartSummary();

  // Bepul yetkazib berish progressi (Maqsad: $75)
  const freeThreshold = 75;
  if (trackerBar && trackerText) {
    if (totalPrice >= freeThreshold) {
      trackerBar.style.width = '100%';
      trackerText.innerHTML = `<span>🎉 <strong>Tabriklaymiz!</strong> Sizga bepul yetkazib berish berildi!</span>`;
    } else {
      const pct = Math.min(100, Math.round((totalPrice / freeThreshold) * 100));
      const remaining = (freeThreshold - totalPrice).toFixed(2);
      trackerBar.style.width = `${pct}%`;
      trackerText.innerHTML = `<span>Bepul yetkazishgacha yana <strong>$${remaining}</strong> qoldi</span><span>${pct}%</span>`;
    }
  }

  // Chegirma hisobi
  let discountAmount = 0;
  if (appliedPromo) {
    discountAmount = Number(((totalPrice * appliedPromo.discountPercent) / 100).toFixed(2));
    if (promoRow && discountValEl) {
      promoRow.style.display = 'flex';
      discountValEl.textContent = `-$${discountAmount.toFixed(2)}`;
    }
  } else {
    if (promoRow) promoRow.style.display = 'none';
  }

  const finalTotal = Math.max(0, totalPrice - discountAmount);

  if (countTitleEl) countTitleEl.textContent = `(${itemsCount})`;
  if (totalEl) totalEl.textContent = `$${finalTotal.toFixed(2)}`;

  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
    checkoutBtn.style.opacity = cart.length === 0 ? '0.5' : '1';
    checkoutBtn.style.cursor = cart.length === 0 ? 'not-allowed' : 'pointer';
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon">🛍️</div>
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

  // Attach item interaction listeners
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
 * Buyurtma rasmiylashtirish (Checkout Modal) mantiqi
 */
function initCheckoutModal(closeDrawerCallback) {
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const modal = document.getElementById('checkout-modal');
  const closeBtn = document.getElementById('close-checkout-modal');
  const form = document.getElementById('checkout-form');
  const formContainer = document.getElementById('checkout-form-container');
  const successContainer = document.getElementById('checkout-success-container');

  if (!modal) return;

  function openCheckout() {
    const cart = getCart();
    if (cart.length === 0) return;

    if (closeDrawerCallback) closeDrawerCallback();

    // Reset view
    if (formContainer) formContainer.style.display = 'block';
    if (successContainer) successContainer.style.display = 'none';

    // Summary hisobi
    const { itemsCount, totalPrice } = getCartSummary();
    const discount = appliedPromo ? Number(((totalPrice * appliedPromo.discountPercent) / 100).toFixed(2)) : 0;
    const finalTotal = Math.max(0, totalPrice - discount);

    const sumCountEl = document.getElementById('checkout-summary-count');
    const sumTotalEl = document.getElementById('checkout-summary-total');
    if (sumCountEl) sumCountEl.textContent = `${itemsCount} ta mahsulot`;
    if (sumTotalEl) sumTotalEl.textContent = `$${finalTotal.toFixed(2)}`;

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCheckout() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCheckout();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeCheckout);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCheckout();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeCheckout();
  });

  // Forma topshirilganda buyurtmani yaratish
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('order-name').value.trim();
      const phone = document.getElementById('order-phone').value.trim();
      const address = document.getElementById('order-address').value.trim();
      const note = document.getElementById('order-note') ? document.getElementById('order-note').value.trim() : '';

      if (!name || !phone || !address) {
        alert("Iltimos, ism, telefon va yetkazib berish manzilini to'ldiring.");
        return;
      }

      const order = createOrder({ name, phone, address, note });

      if (order) {
        if (formContainer) formContainer.style.display = 'none';
        if (successContainer) {
          successContainer.style.display = 'block';
          const orderIdEl = document.getElementById('success-order-id');
          const orderAmountEl = document.getElementById('success-order-amount');
          if (orderIdEl) orderIdEl.textContent = order.orderId;
          if (orderAmountEl) orderAmountEl.textContent = `$${order.totalAmount.toFixed(2)}`;
        }
        form.reset();
      }
    });
  }

  // Success viewdagi "Xaridni davom ettirish" tugmasi
  const continueBtn = document.getElementById('continue-shopping-btn');
  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      closeCheckout();
      window.location.href = 'index.html';
    });
  }
}
