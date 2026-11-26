/**
 * Catalog Page Interactive Logic — InfineShop Store
 * Bosh sahifa katalogi, jonli qidiruv, kategoriyalar va saralash
 */

import { getProducts, addToCart, toggleWishlist, isWishlisted, getWishlist } from './storage.js';
import { initCommonUI, updateBadges } from './cart.js';

let activeCategory = 'All';
let searchQuery = '';
let currentSort = 'featured';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Umumiy UI elementlarini (Savat Drawer, Checkout, Wishlist) ishga tushirish
  initCommonUI();

  // 2. URL parametrlarini o'qish (masalan: index.html?cat=Men yoki index.html?search=hoodie)
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('cat') || urlParams.get('category');
  const searchParam = urlParams.get('search') || urlParams.get('q');

  if (catParam) {
    activeCategory = catParam;
  }
  if (searchParam) {
    searchQuery = searchParam;
    const searchInput = document.getElementById('header-search-input');
    if (searchInput) searchInput.value = searchParam;
  }

  // 3. Hodisalar va filtrlarni ulash
  initCategoryFilters();
  initSearchInput();
  initSortSelect();
  initHeroActionButtons();

  // 4. Mahsulotlarni chizish
  renderCatalog();

  // 5. Tashqi o'zgarishlarni tinglash (Admin paneldan yangi tovar qo'shilsa yoki o'chirilsa)
  window.addEventListener('products:updated', () => {
    renderCatalog();
  });

  window.addEventListener('wishlist:updated', () => {
    renderCatalog();
  });
});

/**
 * Kategoriya filtri tugmalarini sozlash
 */
function initCategoryFilters() {
  const allChips = document.querySelectorAll('[data-category]');

  function setCategory(cat) {
    activeCategory = cat;

    // Barcha chipslarni faol holatini sinxronlash
    allChips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.category.toLowerCase() === cat.toLowerCase());
    });

    renderCatalog();
  }

  allChips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      setCategory(chip.dataset.category);
    });
  });

  // Dastlabki faol kategoriya chipini belgilash
  allChips.forEach(chip => {
    chip.classList.toggle('active', chip.dataset.category.toLowerCase() === activeCategory.toLowerCase());
  });

  // Filtrlarni tozalash tugmasi
  const resetBtn = document.getElementById('catalog-reset-filters');
  const emptyResetBtn = document.getElementById('empty-state-reset-btn');

  function resetAllFilters() {
    activeCategory = 'All';
    searchQuery = '';
    currentSort = 'featured';

    const searchInput = document.getElementById('header-search-input');
    if (searchInput) searchInput.value = '';

    const sortSelect = document.getElementById('catalog-sort-select');
    if (sortSelect) sortSelect.value = 'featured';

    allChips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.category === 'All');
    });

    renderCatalog();
  }

  if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);
}

/**
 * Jonli qidiruv maydoni
 */
function initSearchInput() {
  const searchInput = document.getElementById('header-search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderCatalog();
  });
}

/**
 * Saralash (Sort) tanlovi
 */
function initSortSelect() {
  const sortSelect = document.getElementById('catalog-sort-select');
  if (!sortSelect) return;

  sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderCatalog();
  });
}

/**
 * Hero banneridagi tezkor tugmalar
 */
function initHeroActionButtons() {
  const menBtn = document.querySelector('[data-action="filter-men"]');
  const womenBtn = document.querySelector('[data-action="filter-women"]');

  if (menBtn) {
    menBtn.addEventListener('click', () => {
      const chip = document.querySelector('.catalog-tabs [data-category="Men"]');
      if (chip) chip.click();
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (womenBtn) {
    womenBtn.addEventListener('click', () => {
      const chip = document.querySelector('.catalog-tabs [data-category="Women"]');
      if (chip) chip.click();
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

/**
 * Katalog mahsulotlarini filtrlash, saralash va DOM ga chizish
 */
function renderCatalog() {
  const grid = document.getElementById('catalog-products-grid');
  const countEl = document.getElementById('catalog-results-count');
  const emptyStateEl = document.getElementById('catalog-empty-state');
  const filterIndicatorEl = document.getElementById('active-filter-indicator');
  const resetBtn = document.getElementById('catalog-reset-filters');

  if (!grid) return;

  const allProducts = getProducts();
  const wishlist = getWishlist();

  // 1. Filtrlash
  let filtered = allProducts.filter(prod => {
    // Kategoriya tekshiruvi
    if (activeCategory === 'Wishlist') {
      if (!wishlist.includes(String(prod.id))) return false;
    } else if (activeCategory && activeCategory !== 'All') {
      const catMatch = (prod.category || '').toLowerCase() === activeCategory.toLowerCase();
      const subMatch = (prod.subcategory || '').toLowerCase().includes(activeCategory.toLowerCase());
      if (!catMatch && !subMatch) return false;
    }

    // Qidiruv tekshiruvi
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (prod.title || '').toLowerCase().includes(q);
      const matchCat = (prod.category || '').toLowerCase().includes(q);
      const matchSub = (prod.subcategory || '').toLowerCase().includes(q);
      const matchBrand = (prod.brand || '').toLowerCase().includes(q);
      const matchDesc = (prod.description || '').toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchSub && !matchBrand && !matchDesc) return false;
    }

    return true;
  });

  // 2. Saralash
  filtered.sort((a, b) => {
    switch (currentSort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'discount':
        const discA = a.discountPercent || (a.oldPrice ? Math.round((1 - a.price / a.oldPrice) * 100) : 0);
        const discB = b.discountPercent || (b.oldPrice ? Math.round((1 - b.price / b.oldPrice) * 100) : 0);
        return discB - discA;
      case 'featured':
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    }
  });

  // 3. Sanoq va indikatorlarni yangilash
  if (countEl) countEl.textContent = filtered.length;

  const hasActiveFilters = activeCategory !== 'All' || searchQuery !== '';
  if (resetBtn) resetBtn.style.display = hasActiveFilters ? 'inline-block' : 'none';

  if (filterIndicatorEl) {
    if (activeCategory !== 'All' && searchQuery) {
      filterIndicatorEl.textContent = `(${activeCategory} • "${searchQuery}")`;
    } else if (activeCategory !== 'All') {
      filterIndicatorEl.textContent = `(${activeCategory === 'Wishlist' ? 'Sevimlilar' : activeCategory})`;
    } else if (searchQuery) {
      filterIndicatorEl.textContent = `("${searchQuery}")`;
    } else {
      filterIndicatorEl.textContent = '';
    }
  }

  // 4. Bo'sh holatni tekshirish
  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (emptyStateEl) emptyStateEl.style.display = 'block';
    return;
  }

  if (emptyStateEl) emptyStateEl.style.display = 'none';

  // 5. Kartochkalarni chizish
  grid.innerHTML = filtered.map(prod => {
    const isWished = isWishlisted(prod.id);
    const mainImg = (prod.images && prod.images[0]) || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80';
    const discount = prod.discountPercent || (prod.oldPrice ? Math.round((1 - prod.price / prod.oldPrice) * 100) : 0);

    return `
      <div class="product-card" data-id="${prod.id}">
        <div class="product-card-img-wrapper">
          <a href="product.html?id=${prod.id}">
            <img src="${mainImg}" alt="${prod.title}" class="product-card-img" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80'" />
          </a>
          ${discount > 0 ? `<span class="badge-sale product-card-badge">-${discount}%</span>` : ''}
          <button type="button" class="product-card-wishlist ${isWished ? 'active' : ''}" data-wishlist-id="${prod.id}" title="Sevimlilar">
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
            <span style="color: var(--text-muted);">(${prod.reviewsCount || 20})</span>
          </div>
          <div class="product-card-price-row">
            <span class="product-card-price">$${prod.price.toFixed(2)}</span>
            ${prod.oldPrice ? `<span class="product-card-old-price">$${prod.oldPrice.toFixed(2)}</span>` : ''}
          </div>
          <div style="margin-top: 12px;">
            <button type="button" class="btn btn-secondary" data-quick-add="${prod.id}" style="width: 100%; padding: 8px 12px; font-size: 13px;">
              Savatga qo'shish +
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // 6. Kartochkalar ichidagi interaktiv harakatlar
  // Wishlist tugmasi
  grid.querySelectorAll('[data-wishlist-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pId = btn.dataset.wishlistId;
      const isAdded = toggleWishlist(pId);
      btn.classList.toggle('active', isAdded);
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isAdded ? '#EF4444' : 'none');
      updateBadges();
      if (activeCategory === 'Wishlist') {
        renderCatalog();
      }
    });
  });

  // Tezkor savatga qo'shish tugmasi
  grid.querySelectorAll('[data-quick-add]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pId = btn.dataset.quickAdd;
      const product = allProducts.find(p => String(p.id) === String(pId));
      if (product) {
        // Birinchi mavjud o'lchamni olish
        const defaultSize = (product.sizes && product.sizes.find(s => s.inStock)?.label) || 'M';
        const defaultColor = (product.colors && product.colors[0]?.name) || '';
        addToCart(product, defaultSize, defaultColor, 1);

        const originalText = btn.innerHTML;
        btn.innerHTML = 'Qo\'shildi';
        btn.classList.add('btn-primary');
        btn.classList.remove('btn-secondary');
        btn.disabled = true;

        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.classList.add('btn-secondary');
          btn.classList.remove('btn-primary');
          btn.disabled = false;
        }, 1400);
      }
    });
  });
}
