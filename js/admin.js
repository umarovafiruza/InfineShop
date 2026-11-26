/**
 * Admin Panel Logic — InfineShop Clothing Store
 * Statistika, Mahsulotlar (CRUD) va Buyurtmalar boshqaruvi
 */

import { 
  getProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct, 
  getOrders, 
  updateOrderStatus, 
  deleteOrder, 
  showToast 
} from './storage.js';
import { renderAuthUI } from './auth.js';
import { notifyOrderStatusTelegram } from './telegram.js';

let productsList = [];
let ordersList = [];
let editingProductId = null;

let productSearchQuery = '';
let orderSearchQuery = '';
let orderStatusFilter = 'All';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dastlabki ma'lumotlarni yuklash
  refreshData();

  // 2. Tablarni almashtirishni ulash
  initAdminTabs();

  // 3. Foydalanuvchi profilini ko'rsatish
  renderAuthUI();

  // 3. Mahsulot qidirish va modalni boshqarish
  initProductEvents();

  // 4. Buyurtmalar qidiruvi va filtrini ulash
  initOrderEvents();

  // 5. Tashqi hodisalarni tinglash
  window.addEventListener('products:updated', () => {
    refreshData();
  });

  window.addEventListener('orders:updated', () => {
    refreshData();
  });
});

/**
 * Ma'lumotlarni yangilash va barcha ekranlarni qayta chizish
 */
function refreshData() {
  productsList = getProducts();
  ordersList = getOrders();

  renderKPIStats();
  renderProductsTable();
  renderOrdersTable();
}

/**
 * 1. KPI Statistika kartochkalari
 */
function renderKPIStats() {
  const statProducts = document.getElementById('stat-total-products');
  const statOrders = document.getElementById('stat-total-orders');
  const statNewOrders = document.getElementById('stat-new-orders');
  const statRevenue = document.getElementById('stat-total-revenue');

  const totalProducts = productsList.length;
  const totalOrders = ordersList.length;
  const newOrdersCount = ordersList.filter(o => o.status === 'Yangi').length;
  const totalRevenue = ordersList.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0);

  if (statProducts) statProducts.textContent = totalProducts;
  if (statOrders) statOrders.textContent = totalOrders;
  if (statNewOrders) statNewOrders.textContent = newOrdersCount;
  if (statRevenue) statRevenue.textContent = `$${totalRevenue.toFixed(2)}`;
}

/**
 * 2. Tablarni almashtirish
 */
function initAdminTabs() {
  const tabBtns = document.querySelectorAll('.admin-tab-btn');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.style.display = 'none');

      btn.classList.add('active');
      const activeContent = document.getElementById(`tab-${targetTab}`);
      if (activeContent) {
        activeContent.style.display = 'block';
      }
    });
  });
}

/**
 * 3. Mahsulotlar jadvali va boshqaruvi
 */
function renderProductsTable() {
  const tbody = document.getElementById('admin-products-tbody');
  const countBadge = document.getElementById('admin-products-count');
  if (!tbody) return;

  let filtered = [...productsList];
  if (productSearchQuery) {
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(productSearchQuery) ||
      (p.category && p.category.toLowerCase().includes(productSearchQuery)) ||
      (p.brand && p.brand.toLowerCase().includes(productSearchQuery))
    );
  }

  if (countBadge) {
    countBadge.textContent = `${filtered.length} ta kiyim`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 48px 16px; color: var(--text-secondary);">
          Mos keladigan mahsulot topilmadi.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(prod => {
    const mainImg = (prod.images && prod.images[0]) || '';
    const discount = prod.discountPercent || (prod.oldPrice ? Math.round((1 - prod.price / prod.oldPrice) * 100) : 0);
    const sizesStr = prod.sizes ? prod.sizes.map(s => s.label || s).join(', ') : 'S, M, L';

    return `
      <tr>
        <td style="width: 60px;">
          <img src="${mainImg}" alt="${prod.title}" class="table-product-thumb" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80'" />
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">${prod.title}</div>
          <div style="font-size: 11.5px; color: var(--text-muted);">${prod.brand || 'InfineShop'} • ID: ${prod.id}</div>
        </td>
        <td>
          <span style="display: inline-block; padding: 2px 8px; border-radius: var(--radius-xs); background-color: var(--bg-surface); font-size: 12px; font-weight: 500;">
            ${prod.category || 'Erkaklar'}
          </span>
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">$${prod.price.toFixed(2)}</div>
          ${prod.oldPrice ? `<div style="font-size: 11.5px; color: var(--text-muted); text-decoration: line-through;">$${prod.oldPrice.toFixed(2)} (-${discount}%)</div>` : ''}
        </td>
        <td>
          <span style="font-size: 12px; color: var(--text-secondary);">${sizesStr}</span>
        </td>
        <td>
          <span style="color: var(--accent-star); font-size: 13px;">★</span>
          <span style="font-weight: 600; font-size: 13px;">${prod.rating || 4.5}</span>
        </td>
        <td>
          <div style="display: flex; gap: 6px; align-items: center;">
            <a href="product.html?id=${prod.id}" target="_blank" class="admin-action-btn" title="Saytda ko'rish">
              Ko'rish
            </a>
            <button type="button" class="admin-action-btn" data-action="edit-product" data-id="${prod.id}">
              Tahrirlash
            </button>
            <button type="button" class="admin-action-btn delete" data-action="delete-product" data-id="${prod.id}">
              O'chirish
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Tahrirlash va O'chirish tugmalariga hodisalarni ulash
  tbody.querySelectorAll('[data-action="edit-product"]').forEach(btn => {
    btn.addEventListener('click', () => {
      openProductModal(btn.dataset.id);
    });
  });

  tbody.querySelectorAll('[data-action="delete-product"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pId = btn.dataset.id;
      const prod = productsList.find(p => p.id === pId);
      if (!prod) return;
      
      if (confirm(`Haqiqatan ham "${prod.title}" mahsulotini o'chirmoqchimisiz?`)) {
        deleteProduct(pId);
        showToast(`"${prod.title}" muvaffaqiyatli o'chirildi!`, 'info');
      }
    });
  });
}

function initProductEvents() {
  const searchInput = document.getElementById('admin-product-search');
  const addBtn = document.getElementById('admin-add-product-btn');
  const modal = document.getElementById('admin-product-modal');
  const closeModalBtns = document.querySelectorAll('[data-action="close-product-modal"]');
  const form = document.getElementById('admin-product-form');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      productSearchQuery = e.target.value.trim().toLowerCase();
      renderProductsTable();
    });
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      openProductModal(null);
    });
  }

  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', closeProductModal);
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProductModal();
    });
  }

  if (form) {
    form.addEventListener('submit', handleProductFormSubmit);
  }
}

function openProductModal(productId = null) {
  const modal = document.getElementById('admin-product-modal');
  const titleEl = document.getElementById('admin-modal-title');
  const form = document.getElementById('admin-product-form');
  if (!modal || !form) return;

  editingProductId = productId;

  if (productId) {
    const prod = productsList.find(p => p.id === productId);
    if (!prod) return;

    if (titleEl) titleEl.textContent = 'Mahsulotni tahrirlash';
    document.getElementById('form-product-title').value = prod.title || '';
    document.getElementById('form-product-category').value = prod.category || 'Men';
    document.getElementById('form-product-subcategory').value = prod.subcategory || 'Man Fashion';
    document.getElementById('form-product-brand').value = prod.brand || 'InfineShop Studio';
    document.getElementById('form-product-price').value = prod.price || '';
    document.getElementById('form-product-oldprice').value = prod.oldPrice || '';
    document.getElementById('form-product-image').value = (prod.images && prod.images[0]) || '';
    document.getElementById('form-product-desc').value = prod.description || '';

    // O'lchamlar checkboxlari
    const sizeLabels = (prod.sizes || []).map(s => s.label || s);
    ['S', 'M', 'L', 'XL', 'XXL'].forEach(size => {
      const cb = document.getElementById(`size-cb-${size}`);
      if (cb) cb.checked = sizeLabels.includes(size);
    });
  } else {
    if (titleEl) titleEl.textContent = 'Yangi kiyim qo\'shish';
    form.reset();
    ['S', 'M', 'L', 'XL', 'XXL'].forEach(size => {
      const cb = document.getElementById(`size-cb-${size}`);
      if (cb) cb.checked = true;
    });
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  const modal = document.getElementById('admin-product-modal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  editingProductId = null;
}

function handleProductFormSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('form-product-title').value.trim();
  const category = document.getElementById('form-product-category').value;
  const subcategory = document.getElementById('form-product-subcategory').value.trim();
  const brand = document.getElementById('form-product-brand').value.trim();
  const price = parseFloat(document.getElementById('form-product-price').value) || 0;
  const oldPriceRaw = document.getElementById('form-product-oldprice').value;
  const oldPrice = oldPriceRaw ? parseFloat(oldPriceRaw) : null;
  const image = document.getElementById('form-product-image').value.trim() || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80';
  const description = document.getElementById('form-product-desc').value.trim();

  // Tanlangan o'lchamlar
  const sizes = [];
  ['S', 'M', 'L', 'XL', 'XXL'].forEach(size => {
    const cb = document.getElementById(`size-cb-${size}`);
    if (cb && cb.checked) {
      sizes.push({ label: size, inStock: true });
    }
  });

  const discountPercent = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

  const productData = {
    title,
    category,
    subcategory: subcategory || (category === 'Men' ? 'Man Fashion' : 'Woman Fashion'),
    brand: brand || 'InfineShop Studio',
    price,
    oldPrice,
    discountPercent,
    images: [image],
    sizes: sizes.length > 0 ? sizes : [{ label: 'Standard', inStock: true }],
    description: description || 'Zamonaviy minimalist kiyimlar to\'plami.',
    details: [
      "100% yuqori sifatli organik paxta",
      "Mustahkam choklar va qulay bichim",
      "Mashinada 30°C da yuvish tavsiya etiladi"
    ],
    shipping: {
      package: "Standart qadoq",
      deliveryTime: "1-3 ish kuni",
      estimatedArrival: "Ertaga"
    }
  };

  if (editingProductId) {
    updateProduct(editingProductId, productData);
    showToast(`"${title}" muvaffaqiyatli yangilandi!`, 'success');
  } else {
    addProduct(productData);
    showToast(`"${title}" muvaffaqiyatli qo'shildi!`, 'success');
  }

  closeProductModal();
}

/**
 * 4. Buyurtmalar (Orders) boshqaruvi
 */
function renderOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  const countBadge = document.getElementById('admin-orders-count');
  if (!tbody) return;

  let filtered = [...ordersList];

  // Holat bo'yicha filtrlash
  if (orderStatusFilter !== 'All') {
    filtered = filtered.filter(o => o.status === orderStatusFilter);
  }

  // Qidiruv bo'yicha filtrlash
  if (orderSearchQuery) {
    filtered = filtered.filter(o => 
      o.orderId.toLowerCase().includes(orderSearchQuery) ||
      o.customerName.toLowerCase().includes(orderSearchQuery) ||
      o.phone.toLowerCase().includes(orderSearchQuery) ||
      o.address.toLowerCase().includes(orderSearchQuery)
    );
  }

  if (countBadge) {
    countBadge.textContent = `${filtered.length} ta buyurtma`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 48px 16px; color: var(--text-secondary);">
          Buyurtmalar mavjud emas.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(order => {
    const formattedDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('uz-UZ', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Bugun';

    const itemsSummary = (order.items || []).map(it => `${it.title} (${it.size || 'M'}) x${it.qty}`).join('<br>');

    const statusBadgeClass = order.status === 'Yetkazildi' ? 'status-badge-yetkazildi' : 
                             order.status === 'Tasdiqlangan' ? 'status-badge-tasdiqlangan' : 'status-badge-yangi';

    return `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-primary); font-family: monospace;">${order.orderId}</div>
          <div style="font-size: 11.5px; color: var(--text-muted);">${formattedDate}</div>
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary);">${order.customerName}</div>
          <div style="font-size: 12px; color: var(--text-secondary);">${order.phone}</div>
        </td>
        <td style="max-width: 200px;">
          <div style="font-size: 12.5px; color: var(--text-primary); line-height: 1.4;">${order.address}</div>
          ${order.note ? `<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">Eslatma: ${order.note}</div>` : ''}
          <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">To'lov: ${order.paymentMethod || 'Naqd'}</div>
        </td>
        <td>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.4;">
            ${itemsSummary || '1 ta mahsulot'}
          </div>
        </td>
        <td>
          <span style="font-weight: 700; color: var(--text-primary); font-size: 14px;">$${Number(order.totalAmount).toFixed(2)}</span>
        </td>
        <td>
          <div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start;">
            <span class="status-badge ${statusBadgeClass}">
              ${order.status}
            </span>
            <select class="status-select" data-action="change-order-status" data-id="${order.orderId}">
              <option value="Yangi" ${order.status === 'Yangi' ? 'selected' : ''}>Yangi</option>
              <option value="Tasdiqlangan" ${order.status === 'Tasdiqlangan' ? 'selected' : ''}>Tasdiqlangan</option>
              <option value="Yetkazildi" ${order.status === 'Yetkazildi' ? 'selected' : ''}>Yetkazildi</option>
            </select>
          </div>
        </td>
        <td>
          <button type="button" class="admin-action-btn delete" data-action="delete-order" data-id="${order.orderId}" title="Buyurtmani o'chirish">
            ✕ O'chirish
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Status o'zgartirish va o'chirish hodisalari
  tbody.querySelectorAll('[data-action="change-order-status"]').forEach(select => {
    select.addEventListener('change', (e) => {
      const oId = select.dataset.id;
      const newStatus = e.target.value;
      updateOrderStatus(oId, newStatus);
      notifyOrderStatusTelegram(oId, newStatus);
      showToast(`${oId} buyurtma holati "${newStatus}" ga o'zgartirildi!`, 'success');
    });
  });

  tbody.querySelectorAll('[data-action="delete-order"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const oId = btn.dataset.id;
      if (confirm(`${oId} buyurtmasini ro'yxatdan o'chirmoqchimisiz?`)) {
        deleteOrder(oId);
        showToast(`${oId} buyurtmasi o'chirildi!`, 'info');
      }
    });
  });
}

function initOrderEvents() {
  const searchInput = document.getElementById('admin-order-search');
  const filterSelect = document.getElementById('admin-order-status-filter');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      orderSearchQuery = e.target.value.trim().toLowerCase();
      renderOrdersTable();
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      orderStatusFilter = e.target.value;
      renderOrdersTable();
    });
  }
}
