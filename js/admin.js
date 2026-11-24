/**
 * Admin Dashboard Logic — Nextgen Store
 * Buyurtmalar boshqaruvi, mahsulotlar CRUD, saralash va qidiruv
 */

import { getProducts, addProduct, updateProduct, deleteProduct, getOrders, updateOrderStatus, showToast, getTelegramConfig, saveTelegramConfig, sendTelegramMessage } from './storage.js';
import { initTheme } from './theme.js';

let editingProductId = null;
let currentOrderStatusFilter = 'All';
let currentOrderSearch = '';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Dark/Light mavzuni sozlash
  initTheme();

  // 1. Dastlabki yuklash
  refreshDashboard();

  // 2. Tablar almashinuvi
  initTabs();

  // 3. Buyurtmalar filtrlari va qidiruv
  initOrderFilters();

  // 4. Mahsulot qo'shish/tahrirlash modali
  initProductModal();

  // 5. Telegram Bot sozlamalarini sozlash
  initTelegramSettings();

  // 6. Ma'lumotlar o'zgarganda avtomatik yangilash
  window.addEventListener('orders:updated', refreshDashboard);
  window.addEventListener('products:updated', refreshDashboard);
});

/**
 * Butun dashboardni (statistika, buyurtmalar, mahsulotlar) qayta yangilash
 */
export function refreshDashboard() {
  const products = getProducts();
  const orders = getOrders();

  // 1. KPI Statistikalar
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'Yangi').length;

  const revEl = document.getElementById('stat-revenue');
  const ordersCountEl = document.getElementById('stat-orders-count');
  const pendingEl = document.getElementById('stat-pending-orders');
  const prodsCountEl = document.getElementById('stat-products-count');
  const tabOrdersCounter = document.getElementById('tab-orders-counter');
  const tabProdsCounter = document.getElementById('tab-products-counter');

  if (revEl) revEl.textContent = `$${totalRevenue.toFixed(2)}`;
  if (ordersCountEl) ordersCountEl.textContent = orders.length;
  if (pendingEl) pendingEl.textContent = pendingOrders;
  if (prodsCountEl) prodsCountEl.textContent = products.length;
  if (tabOrdersCounter) tabOrdersCounter.textContent = orders.length;
  if (tabProdsCounter) tabProdsCounter.textContent = products.length;

  // 2. Jadvallarni chizish
  renderOrdersTable(orders);
  renderProductsTable(products);
}

/**
 * Tablarni boshqarish (Buyurtmalar / Mahsulotlar / Telegram)
 */
function initTabs() {
  const tabOrdersBtn = document.getElementById('tab-orders-btn');
  const tabProdsBtn = document.getElementById('tab-products-btn');
  const tabTgBtn = document.getElementById('tab-telegram-btn');
  
  const viewOrders = document.getElementById('view-orders');
  const viewProds = document.getElementById('view-products');
  const viewTg = document.getElementById('view-telegram');

  function switchTab(activeBtn, activeView) {
    [tabOrdersBtn, tabProdsBtn, tabTgBtn].forEach(btn => btn && btn.classList.remove('active'));
    [viewOrders, viewProds, viewTg].forEach(view => view && (view.style.display = 'none'));

    if (activeBtn) activeBtn.classList.add('active');
    if (activeView) activeView.style.display = 'block';
  }

  if (tabOrdersBtn) {
    tabOrdersBtn.addEventListener('click', () => switchTab(tabOrdersBtn, viewOrders));
  }
  if (tabProdsBtn) {
    tabProdsBtn.addEventListener('click', () => switchTab(tabProdsBtn, viewProds));
  }
  if (tabTgBtn) {
    tabTgBtn.addEventListener('click', () => switchTab(tabTgBtn, viewTg));
  }
}

/**
 * Buyurtmalarni status va qidiruv bo'yicha filtrlash
 */
function initOrderFilters() {
  const chips = document.querySelectorAll('.order-filter-chip');
  const searchInput = document.getElementById('order-search-input');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentOrderStatusFilter = chip.dataset.status;
      renderOrdersTable(getOrders());
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentOrderSearch = e.target.value.trim().toLowerCase();
      renderOrdersTable(getOrders());
    });
  }
}

/**
 * Buyurtmalar jadvalini chizish
 */
function renderOrdersTable(orders) {
  const tbody = document.getElementById('orders-table-body');
  if (!tbody) return;

  // Filtrlash
  let filtered = [...orders];
  if (currentOrderStatusFilter && currentOrderStatusFilter !== 'All') {
    filtered = filtered.filter(o => o.status === currentOrderStatusFilter);
  }

  if (currentOrderSearch) {
    filtered = filtered.filter(o => 
      o.orderId.toLowerCase().includes(currentOrderSearch) ||
      o.customerName.toLowerCase().includes(currentOrderSearch) ||
      o.phone.toLowerCase().includes(currentOrderSearch) ||
      o.address.toLowerCase().includes(currentOrderSearch)
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 48px 20px; color: var(--text-secondary);">
          <div style="display: flex; justify-content: center; margin-bottom: 12px; color: var(--text-muted);">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
              <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>
            </svg>
          </div>
          <p style="font-weight: 600; color: var(--text-primary);">Mos buyurtmalar topilmadi</p>
          <p style="font-size: 13px;">Boshqa filtr yoki qidiruv so'zini sinab ko'ring.</p>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(order => {
    const dateFormatted = order.createdAt ? new Date(order.createdAt).toLocaleString('uz-UZ', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }) : 'Bugun';

    const itemsSummary = (order.items || []).map(item => `
      <span class="order-items-badge">
        ${item.title} <strong>(${item.size} x${item.qty})</strong>
      </span>
    `).join(' ');

    return `
      <tr>
        <td>
          <span style="font-weight: 700; color: var(--text-primary);">${order.orderId}</span>
        </td>
        <td style="color: var(--text-secondary); white-space: nowrap;">${dateFormatted}</td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">${order.customerName}</div>
          <div style="font-size: 12px; color: var(--text-secondary);">${order.phone}</div>
        </td>
        <td style="max-width: 200px;">
          <div style="font-size: 13px; color: var(--text-primary);">${order.address}</div>
          ${order.note ? `<div style="font-size: 11.5px; color: var(--text-muted); font-style: italic;">"${order.note}"</div>` : ''}
        </td>
        <td style="max-width: 240px;">${itemsSummary}</td>
        <td>
          <span style="font-weight: 700; color: var(--text-primary); font-size: 15px;">
            $${(order.totalAmount || 0).toFixed(2)}
          </span>
        </td>
        <td>
          <select class="form-select order-status-select" data-order-id="${order.orderId}" style="padding: 6px 10px; font-size: 12px; font-weight: 600;">
            <option value="Yangi" ${order.status === 'Yangi' ? 'selected' : ''}>Yangi</option>
            <option value="Tasdiqlangan" ${order.status === 'Tasdiqlangan' ? 'selected' : ''}>Tasdiqlangan</option>
            <option value="Yetkazildi" ${order.status === 'Yetkazildi' ? 'selected' : ''}>Yetkazildi</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');

  // Status almashtirgich hodisalari
  tbody.querySelectorAll('.order-status-select').forEach(select => {
    select.addEventListener('change', (e) => {
      const orderId = select.dataset.orderId;
      const newStatus = e.target.value;
      updateOrderStatus(orderId, newStatus);
      showToast(`Buyurtma #${orderId} holati "${newStatus}"ga o'zgartirildi`, 'info');
    });
  });
}

/**
 * Mahsulotlar jadvalini chizish
 */
function renderProductsTable(products) {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;

  tbody.innerHTML = products.map(prod => {
    const mainImg = (prod.images && prod.images[0]) || '';
    const sizesStr = (prod.sizes || []).map(s => s.label).join(', ');

    return `
      <tr>
        <td style="width: 64px;">
          <img src="${mainImg}" alt="${prod.title}" style="width: 48px; height: 60px; object-fit: cover; border-radius: var(--radius-sm); background-color: var(--bg-surface);" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=120&q=80'" />
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">${prod.title}</div>
          <div style="font-size: 12px; color: var(--text-muted);">${prod.brand || 'InfineShop'}</div>
        </td>
        <td>
          <span style="font-size: 12px; background: var(--bg-surface); padding: 4px 8px; border-radius: var(--radius-pill); font-weight: 500;">
            ${prod.category}
          </span>
        </td>
        <td>
          <span style="font-weight: 700;">$${prod.price.toFixed(2)}</span>
          ${prod.oldPrice ? `<span style="font-size: 12px; color: var(--text-muted); text-decoration: line-through; margin-left: 4px;">$${prod.oldPrice.toFixed(2)}</span>` : ''}
        </td>
        <td style="font-size: 12px; color: var(--text-secondary);">${sizesStr}</td>
        <td>
          <span style="color: var(--accent-star);">★</span>
          <span style="font-weight: 600;">${prod.rating || 4.5}</span>
        </td>
        <td style="white-space: nowrap;">
          <div style="display: flex; gap: 6px;">
            <button type="button" class="action-btn-sm" data-action="edit-product" data-id="${prod.id}">
              Tahrirlash
            </button>
            <button type="button" class="action-btn-sm action-btn-danger" data-action="delete-product" data-id="${prod.id}">
              O'chirish
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Tahrirlash va O'chirish tugmalari
  tbody.querySelectorAll('[data-action="edit-product"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.id;
      openEditProductModal(prodId);
    });
  });

  tbody.querySelectorAll('[data-action="delete-product"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.id;
      if (confirm("Haqiqatan ham bu mahsulotni do'kondan o'chirmoqchimisiz?")) {
        deleteProduct(prodId);
        showToast("Mahsulot o'chirildi", 'info');
      }
    });
  });
}

/**
 * Mahsulot Qo'shish / Tahrirlash Modali
 */
function initProductModal() {
  const modal = document.getElementById('product-modal');
  const openBtn = document.getElementById('open-add-product-modal');
  const closeBtn = document.getElementById('close-product-modal');
  const form = document.getElementById('product-form');

  if (!modal) return;

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    editingProductId = null;
    form.reset();
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      editingProductId = null;
      document.getElementById('product-modal-title').textContent = "Yangi mahsulot qo'shish";
      document.getElementById('form-product-id').value = "";
      form.reset();
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Forma yuborilganda
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const title = document.getElementById('form-title').value.trim();
      const category = document.getElementById('form-category').value;
      const subcategory = document.getElementById('form-subcategory').value.trim() || category;
      const price = parseFloat(document.getElementById('form-price').value);
      const oldPriceVal = document.getElementById('form-old-price').value;
      const oldPrice = oldPriceVal ? parseFloat(oldPriceVal) : null;
      const imageUrl = document.getElementById('form-image').value.trim();
      const description = document.getElementById('form-desc').value.trim();

      // Selected sizes
      const sizeCheckboxes = form.querySelectorAll('input[name="form-sizes"]:checked');
      const sizes = Array.from(sizeCheckboxes).map(cb => ({
        label: cb.value,
        inStock: true
      }));

      const productPayload = {
        title,
        category,
        subcategory,
        price,
        oldPrice,
        images: [imageUrl],
        sizes: sizes.length > 0 ? sizes : [{ label: 'M', inStock: true }],
        description: description || "Zamonaviy minimalist kiyim.",
        details: ["Yuqori sifatli mato", "Kundalik qulay bichim"]
      };

      if (editingProductId) {
        updateProduct(editingProductId, productPayload);
        showToast("Mahsulot muvaffaqiyatli yangilandi!", 'success');
      } else {
        addProduct(productPayload);
        showToast("Yangi mahsulot katalogga qo'shildi!", 'success');
      }

      closeModal();
    });
  }
}

function openEditProductModal(productId) {
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');
  const products = getProducts();
  const prod = products.find(p => String(p.id) === String(productId));

  if (!prod || !modal || !form) return;

  editingProductId = prod.id;
  document.getElementById('product-modal-title').textContent = "Mahsulotni tahrirlash";
  document.getElementById('form-product-id').value = prod.id;
  document.getElementById('form-title').value = prod.title;
  document.getElementById('form-category').value = prod.category;
  document.getElementById('form-subcategory').value = prod.subcategory || '';
  document.getElementById('form-price').value = prod.price;
  document.getElementById('form-old-price').value = prod.oldPrice || '';
  document.getElementById('form-image').value = (prod.images && prod.images[0]) || '';
  document.getElementById('form-desc').value = prod.description || '';

  // Sizes checkbox checks
  const existingLabels = (prod.sizes || []).map(s => s.label);
  form.querySelectorAll('input[name="form-sizes"]').forEach(cb => {
    cb.checked = existingLabels.includes(cb.value);
  });

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

/**
 * Telegram Bot Sozlamalarini boshqarish (V2 Plan)
 */
function initTelegramSettings() {
  const form = document.getElementById('telegram-settings-form');
  const enabledInput = document.getElementById('telegram-enabled');
  const tokenInput = document.getElementById('telegram-token');
  const chatIdInput = document.getElementById('telegram-chat-id');
  const testBtn = document.getElementById('telegram-test-btn');
  const slider = document.getElementById('telegram-toggle-slider');

  if (!form || !enabledInput || !tokenInput || !chatIdInput) return;

  // 1. Mavjud sozlamalarni yuklash
  const currentConfig = getTelegramConfig();
  enabledInput.checked = !!currentConfig.isEnabled;
  tokenInput.value = currentConfig.botToken || '';
  chatIdInput.value = currentConfig.chatId || '';
  updateSliderVisual(enabledInput.checked);

  // Toggle o'zgarganda rangini yangilash
  enabledInput.addEventListener('change', () => {
    updateSliderVisual(enabledInput.checked);
  });

  function updateSliderVisual(isChecked) {
    if (slider) {
      slider.style.backgroundColor = isChecked ? 'var(--status-success)' : '#D1D5DB';
    }
  }

  // 2. Sozlamalarni saqlash
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const botToken = tokenInput.value.trim();
    const chatId = chatIdInput.value.trim();
    const isEnabled = enabledInput.checked;

    if (isEnabled && (!botToken || !chatId)) {
      showToast("Iltimos, Bot Token va Chat ID maydonlarini to'ldiring!", 'warning');
      return;
    }

    saveTelegramConfig({ botToken, chatId, isEnabled });
    showToast("Telegram sozlamalari muvaffaqiyatli saqlandi!", 'success');
  });

  // 3. Test xabar yuborish
  if (testBtn) {
    testBtn.addEventListener('click', async () => {
      const botToken = tokenInput.value.trim();
      const chatId = chatIdInput.value.trim();

      if (!botToken || !chatId) {
        showToast("Test yuborish uchun Bot Token va Chat ID ni kiriting!", 'warning');
        return;
      }

      // Vaqtincha test uchun saqlab turamiz
      saveTelegramConfig({ botToken, chatId, isEnabled: true });

      const testMsg = `<b>InfineShop Store — Sinov Xabari</b>\n\n` +
        `Tabriklaymiz! Telegram Bot xabarnomalari muvaffaqiyatli ishga tushirildi.\n` +
        `Endi har bir yangi buyurtma real vaqtda ushbu chatga yuboriladi.\n\n` +
        `<b>Vaqt:</b> ${new Date().toLocaleString('uz-UZ')}`;

      testBtn.disabled = true;
      testBtn.textContent = "Yuborilmoqda...";

      const res = await sendTelegramMessage(testMsg);
      testBtn.disabled = false;
      testBtn.textContent = "Test xabar yuborish";

      if (res && res.success) {
        showToast("Telegramga test xabar muvaffaqiyatli yuborildi!", 'success');
      } else {
        const errorDesc = res.error || (res.result && res.result.description) || "Noma'lum xatolik";
        showToast(`Telegram xatosi: ${errorDesc}`, 'warning');
      }
    });
  }
}
