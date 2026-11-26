/**
 * Catalog & Home Page Logic — InfineShop Store
 * Bosh sahifa, filtrlash, qidiruv, saralash va mahsulotlar setkasi
 */

import { getProducts, toggleWishlist, isWishlisted, addToCart } from './storage.js';
import { initCommonUI } from './cart.js';

let allProducts = [];
let activeCategory = 'All';
let searchQuery = '';
let activeSort = 'default';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Umumiy UI elementlarini ishga tushirish (Savat, Checkout, Wishlist, Header)
  initCommonUI();

  // 2. Mahsulotlar ro'yxatini yuklash
  allProducts = getProducts();

  // 3. URL parametrlarini o'qish (?cat=... &search=...)
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  const searchParam = params.get('search');

  if (catParam) {
    activeCategory = catParam;
  }
  if (searchParam) {
    searchQuery = searchParam;
    const headerInput = document.getElementById('header-search-input');
    if (headerInput) headerInput.value = searchQuery;
  }

  // 4. UI elementlarini boshlang'ich holatga keltirish
  initCatalogFilters();
  initSorting();
  initSearch();

  // 5. Mahsulotlarni ekranga chiqarish
  renderCatalog();

  // 6. Admin yoki boshqa joydan ma'lumotlar yangilanishini tinglash
  window.addEventListener('products:updated', (e) => {
    allProducts = e.detail?.products || getProducts();
    renderCatalog();
  });

  window.addEventListener('wishlist:updated', () => {
    updateWishlistIcons();
  });
});

/**
 * Kategoriya tablari va chiplari hodisalarini ulash
 */
function initCatalogFilters() {
  const tabs = document.querySelectorAll('.catalog-tab-btn, .header-chips .chip');

  // URL bo'yicha faol tabni belgilash
  updateActiveTabUI();

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const cat = tab.dataset.category || tab.getAttribute('href')?.split('cat=')[1] || 'All';
      setCategory(cat);
    });
  });
}

function setCategory(cat) {
  activeCategory = cat;
  updateActiveTabUI();
  updateUrlParams();
  renderCatalog();
}

function updateActiveTabUI() {
  // Catalog tabs
  document.querySelectorAll('.catalog-tab-btn').forEach(btn => {
    const btnCat = btn.dataset.category || 'All';
    btn.classList.toggle('active', btnCat.toLowerCase() === activeCategory.toLowerCase());
  });

  // Header chips
  document.querySelectorAll('.header-chips .chip').forEach(chip => {
    const chipCat = chip.dataset.category || chip.getAttribute('href')?.split('cat=')[1] || 'All';
    chip.classList.toggle('active', chipCat.toLowerCase() === activeCategory.toLowerCase());
  });
}

/**
 * Saralash (Sort) boshqaruvi
 */
function initSorting() {
  const sortSelect = document.getElementById('catalog-sort-select');
  if (!sortSelect) return;

  sortSelect.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderCatalog();
  });
}

/**
 * Jonli qidiruv
 */
function initSearch() {
  const searchInput = document.getElementById('header-search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    updateUrlParams();
    renderCatalog();
  });
}

/**
 * URL parametrlarini yangilash (sahifani qayta yuklamasdan)
 */
function updateUrlParams() {
  const url = new URL(window.location);
  if (activeCategory && activeCategory !== 'All') {
    url.searchParams.set('cat', activeCategory);
  } else {
    url.searchParams.delete('cat');
  }

  if (searchQuery) {
    url.searchParams.set('search', searchQuery);
  } else {
    url.searchParams.delete('search');
  }

  window.history.replaceState({}, '', url);
}

/**
 * Filtrlash, saralash va mahsulotlar setkasini qayta chizish
 */
function renderCatalog() {
  const grid = document.getElementById('catalog-products-grid');
  const emptyState = document.getElementById('catalog-empty-state');
  const countEl = document.getElementById('catalog-count-badge');
  const filterDescEl = document.getElementById('catalog-active-filter-desc');
  const clearBtn = document.getElementById('catalog-clear-filters');

  if (!grid) return;

  // 1. Kategoriya bo'yicha filtrlash
  let filtered = allProducts.filter(item => {
    if (activeCategory === 'All') return true;
    if (activeCategory === 'Brands') return !!item.brand;
    return item.category && item.category.toLowerCase() === activeCategory.toLowerCase();
  });

  // 2. Qidiruv bo'yicha filtrlash
  if (searchQuery) {
    filtered = filtered.filter(item => {
      const titleMatch = item.title.toLowerCase().includes(searchQuery);
      const descMatch = item.description?.toLowerCase().includes(searchQuery);
      const catMatch = item.category?.toLowerCase().includes(searchQuery);
      const brandMatch = item.brand?.toLowerCase().includes(searchQuery);
      return titleMatch || descMatch || catMatch || brandMatch;
    });
  }

  // 3. Saralash
  if (activeSort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (activeSort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (activeSort === 'rating-desc') {
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (activeSort === 'discount-desc') {
    filtered.sort((a, b) => {
      const discA = a.discountPercent || (a.oldPrice ? Math.round((1 - a.price / a.oldPrice) * 100) : 0);
      const discB = b.discountPercent || (b.oldPrice ? Math.round((1 - b.price / b.oldPrice) * 100) : 0);
      return discB - discA;
    });
  }

  // 4. Meta ma'lumotlarni yangilash
  if (countEl) {
    countEl.textContent = `${filtered.length} ta mahsulot topildi`;
  }

  if (filterDescEl) {
    let desc = [];
    if (activeCategory !== 'All') desc.push(`Kategoriya: "${activeCategory}"`);
    if (searchQuery) desc.push(`Qidiruv: "${searchQuery}"`);
    filterDescEl.textContent = desc.length > 0 ? desc.join(' • ') : 'Barcha to\'plam';
  }

  if (clearBtn) {
    clearBtn.style.display = (activeCategory !== 'All' || searchQuery) ? 'inline-block' : 'none';
    clearBtn.onclick = () => {
      activeCategory = 'All';
      searchQuery = '';
      const sInput = document.getElementById('header-search-input');
      if (sInput) sInput.value = '';
      updateActiveTabUI();
      updateUrlParams();
      renderCatalog();
    };
  }

  // 5. Bo'sh holatni tekshirish
  if (filtered.length === 0) {
    grid.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  grid.style.display = 'grid';
  if (emptyState) emptyState.style.display = 'none';

  // 6. Kartochkalarni chizish
  grid.innerHTML = filtered.map(prod => {
    const isWished = isWishlisted(prod.id);
    const mainImg = (prod.images && prod.images[0]) || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80';
    const discount = prod.discountPercent || (prod.oldPrice ? Math.round((1 - prod.price / prod.oldPrice) * 100) : 0);

    return `
      <div class="product-card">
        <div class="product-card-img-wrapper">
          <a href="product.html?id=${prod.id}">
            <img src="${mainImg}" alt="${prod.title}" class="product-card-img" loading="lazy" />
          </a>
          ${discount > 0 ? `<span class="badge-sale product-card-badge">-${discount}%</span>` : ''}
          <button type="button" class="product-card-wishlist ${isWished ? 'active' : ''}" data-id="${prod.id}" title="Sevimlilar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? '#EF4444' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
        <div class="product-card-info">
          <span class="product-card-category">${prod.subcategory || prod.category || 'Kiyim'}</span>
          <a href="product.html?id=${prod.id}" class="product-card-title">${prod.title}</a>
          <div class="product-card-rating">
            <span style="color: var(--accent-star);">★</span>
            <span>${prod.rating || 4.5}</span>
            <span style="color: var(--text-muted);">(${prod.reviewsCount || 15})</span>
          </div>
          <div class="product-card-price-row">
            <span class="product-card-price">$${prod.price.toFixed(2)}</span>
            ${prod.oldPrice ? `<span class="product-card-old-price">$${prod.oldPrice.toFixed(2)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // 7. Wishlist tugmalariga hodisalarni ulash
  grid.querySelectorAll('.product-card-wishlist').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pId = btn.dataset.id;
      const isAdded = toggleWishlist(pId);
      btn.classList.toggle('active', isAdded);
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isAdded ? '#EF4444' : 'none');
    });
  });
}

function updateWishlistIcons() {
  document.querySelectorAll('.product-card-wishlist').forEach(btn => {
    const pId = btn.dataset.id;
    const isWished = isWishlisted(pId);
    btn.classList.toggle('active', isWished);
    const svg = btn.querySelector('svg');
    if (svg) svg.setAttribute('fill', isWished ? '#EF4444' : 'none');
  });
}
