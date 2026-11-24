/**
 * Catalog & Home Page Logic — Nextgen Store
 * Filtrlash, qidiruv, saralash, tezkor xarid va sevimlilar filtri
 */

import { getProducts, getProductById, addToCart, toggleWishlist, isWishlisted, getWishlist } from './storage.js';
import { initCartDrawer } from './cart.js';
import { initTheme } from './theme.js';

let currentCategory = 'All';
let currentSearchQuery = '';
let currentSort = 'featured';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Dark/Light mavzuni sozlash
  initTheme();

  // 1. Savat drawerini ishga tushirish
  initCartDrawer();

  // 2. URL dan toifani olish (masalan: ?cat=Men yoki ?filter=wishlist)
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  const filterParam = params.get('filter');

  if (filterParam === 'wishlist') {
    currentCategory = 'Wishlist';
  } else if (catParam) {
    currentCategory = catParam;
  }

  // 3. UI elementlarni sozlash
  initCategoryChips();
  initSearch();
  initSorting();
  initWishlistHeaderButton();

  // 4. Mahsulotlarni chizish
  renderCatalog();

  // 5. Tashqaridan mahsulotlar yoki sevimlilar o'zgarganda qayta chizish
  window.addEventListener('products:updated', renderCatalog);
  window.addEventListener('wishlist:updated', () => {
    if (currentCategory === 'Wishlist') renderCatalog();
  });
});

/**
 * Headerdagi Wishlist tugmasi bosilganda sevimlilarni ko'rsatish
 */
function initWishlistHeaderButton() {
  const wishBtn = document.getElementById('header-wishlist-btn');
  if (!wishBtn) return;

  wishBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentCategory === 'Wishlist') {
      currentCategory = 'All';
    } else {
      currentCategory = 'Wishlist';
    }

    // Scroll to catalog section smoothly
    const catalogEl = document.getElementById('katalog');
    if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });

    renderCatalog();
  });
}

/**
 * Kategoriya chiplari (All, Men, Women, Children, Brands)
 */
function initCategoryChips() {
  const chips = document.querySelectorAll('.header-chips .chip, .catalog-chips .chip');

  function updateActiveChip(cat) {
    chips.forEach(chip => {
      const chipCat = chip.getAttribute('data-cat') || (chip.href ? new URL(chip.href, window.location.origin).searchParams.get('cat') : null);
      if (chipCat === cat || (cat === 'All' && chipCat === 'All')) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const cat = chip.getAttribute('data-cat') || new URL(chip.href, window.location.origin).searchParams.get('cat') || 'All';
      currentCategory = cat;
      updateActiveChip(cat);

      // URL ni yangilash
      const newUrl = cat === 'All' ? window.location.pathname : `?cat=${cat}`;
      window.history.pushState({}, '', newUrl);

      renderCatalog();
    });
  });

  updateActiveChip(currentCategory);
}

/**
 * Qidiruv maydoni (Search)
 */
function initSearch() {
  const searchInputs = document.querySelectorAll('.search-input');
  searchInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value.trim().toLowerCase();
      // Boshqa qidiruv inputlarini sinxronlash
      searchInputs.forEach(other => {
        if (other !== input) other.value = e.target.value;
      });
      renderCatalog();
    });
  });
}

/**
 * Saralash (Sorting)
 */
function initSorting() {
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderCatalog();
    });
  }
}

/**
 * Mahsulotlarni filtrlash, saralash va DOM ga chiqarish
 */
export function renderCatalog() {
  const grid = document.getElementById('catalog-products-grid');
  const countEl = document.getElementById('catalog-items-count');
  const titleEl = document.getElementById('catalog-active-category-title');
  if (!grid) return;

  let products = getProducts();

  // 1. Toifa yoki Sevimlilar bo'yicha filtrlash
  if (currentCategory === 'Wishlist') {
    const wishListIds = getWishlist();
    products = products.filter(p => wishListIds.includes(String(p.id)));
  } else if (currentCategory && currentCategory !== 'All') {
    products = products.filter(p => 
      p.category.toLowerCase() === currentCategory.toLowerCase() ||
      (p.subcategory && p.subcategory.toLowerCase().includes(currentCategory.toLowerCase()))
    );
  }

  // 2. Qidiruv so'zi bo'yicha filtrlash
  if (currentSearchQuery) {
    products = products.filter(p => 
      p.title.toLowerCase().includes(currentSearchQuery) ||
      (p.description && p.description.toLowerCase().includes(currentSearchQuery)) ||
      (p.category && p.category.toLowerCase().includes(currentSearchQuery)) ||
      (p.subcategory && p.subcategory.toLowerCase().includes(currentSearchQuery))
    );
  }

  // 3. Saralash
  if (currentSort === 'price-low') {
    products.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-high') {
    products.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'rating') {
    products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (currentSort === 'newest') {
    products.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  }

  // Sarlavha va sonni yangilash
  if (countEl) countEl.textContent = `${products.length} ta mahsulot`;
  if (titleEl) {
    const catMap = {
      'All': 'Barcha Kolleksiya',
      'Men': 'Erkaklar Kiyimlari',
      'Women': 'Ayollar Kiyimlari',
      'Children': 'Bolalar Kiyimlari',
      'Brands': 'Brendlar & Aksessuarlar',
      'Wishlist': '❤️ Sevimlilar Ro\'yxati'
    };
    titleEl.textContent = catMap[currentCategory] || currentCategory;
  }

  // Bo'sh holat (Empty State)
  if (products.length === 0) {
    const isWish = currentCategory === 'Wishlist';
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--text-secondary);">
        <div style="font-size: 48px; margin-bottom: 12px; opacity: 0.4;">${isWish ? '🤍' : '🔍'}</div>
        <h3 style="font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">
          ${isWish ? "Sevimlilar ro'yxatingiz bo'sh" : "Mos kiyimlar topilmadi"}
        </h3>
        <p style="font-size: 14px;">
          ${isWish ? "O'zingizga yoqqan kiyimlarni yurakcha belgisini bosib saqlang." : "Boshqa qidiruv so'zini sinab ko'ring yoki toifani o'zgartiring."}
        </p>
      </div>
    `;
    return;
  }

  // Kartochkalarni chizish
  grid.innerHTML = products.map(prod => {
    const isWished = isWishlisted(prod.id);
    const mainImg = (prod.images && prod.images[0]) || '';
    const discount = prod.discountPercent || (prod.oldPrice ? Math.round((1 - prod.price / prod.oldPrice) * 100) : 0);

    const swatchesHtml = (prod.colors || []).map(c => `
      <span class="swatch-dot" style="background-color: ${c.hex};" title="${c.name}"></span>
    `).join('');

    return `
      <div class="product-card">
        <div class="product-card-img-wrapper">
          <a href="product.html?id=${prod.id}">
            <img src="${mainImg}" alt="${prod.title}" class="product-card-img" onerror="this.src='https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80'" />
          </a>
          ${discount > 0 ? `<span class="badge-sale product-card-badge">-${discount}%</span>` : ''}
          <button type="button" class="product-card-wishlist ${isWished ? 'active' : ''}" data-id="${prod.id}" title="Sevimlilar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? '#EF4444' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          
          <!-- Quick Add Button Overlay -->
          <button type="button" class="product-card-quick-add" data-action="quick-add" data-id="${prod.id}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Tezkor xarid</span>
          </button>
        </div>

        <div class="product-card-info">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span class="product-card-category">${prod.subcategory || prod.category}</span>
            <div class="product-card-swatches">${swatchesHtml}</div>
          </div>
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
        </div>
      </div>
    `;
  }).join('');

  // Wishlist event listeners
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

  // Quick Add event listeners
  grid.querySelectorAll('[data-action="quick-add"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pId = btn.dataset.id;
      const prod = getProductById(pId);
      if (prod) {
        const defaultSize = (prod.sizes && prod.sizes.find(s => s.inStock)?.label) || 'M';
        const defaultColor = (prod.colors && prod.colors[0]?.name) || 'Standard';
        addToCart(prod, defaultSize, defaultColor, 1);
      }
    });
  });
}
