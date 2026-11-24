/**
 * Product Details Page (PDP) Interactive Logic — Nextgen Store
 * Galereya, o'lcham/rang tanlash, jonli taymer, akkordeonlar, sharhlar karuseli
 */

import { getProducts, getProductById, addToCart, toggleWishlist, isWishlisted } from './storage.js';
import { INITIAL_REVIEWS } from './data.js';
import { initCartDrawer } from './cart.js';
import { initTheme } from './theme.js';

let currentProduct = null;
let currentImageIndex = 0;
let selectedSize = null;
let selectedColor = null;
let currentReviewIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
  // 0. Dark/Light mavzuni sozlash
  initTheme();

  // 1. Savat Drawer tizimini ishga tushirish
  initCartDrawer();

  // 2. URL dan mahsulot ID sini olish (standart: prod_001)
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id') || 'prod_001';
  currentProduct = getProductById(productId) || getProducts()[0];

  if (!currentProduct) {
    console.error("Mahsulot topilmadi");
    return;
  }

  // 3. Sahifa sarlavhasini yangilash
  document.title = `${currentProduct.title} — Nextgen Minimalist Store`;

  // 4. Mahsulot ma'lumotlarini sahifaga joylash
  renderProductDetails(currentProduct);

  // 5. Galereya va Hikoya (Story) indikatorlarini sozlash
  initGallery(currentProduct.images || []);

  // 6. Ranglar va O'lchamlarni tanlashni sozlash
  initOptions(currentProduct);

  // 7. Jonli yetkazib berish taymerini ishga tushirish
  startDeliveryTimer();

  // 8. Akkordeonlarni ulash
  initAccordions();

  // 9. O'lchamlar jadvali (Size Guide) modalini sozlash
  initSizeGuideModal();

  // 10. Sharhlar karuseli
  initReviewsCarousel();

  // 11. O'xshash tovarlar ("You might also like")
  renderRelatedProducts(currentProduct.id);

  // 12. Savatga qo'shish va Sevimlilar tugmalari
  initActionButtons();
});

/**
 * Mahsulot ma'lumotlarini DOM ga chiqarish
 */
function renderProductDetails(product) {
  // Breadcrumb
  const bcCat = document.getElementById('bc-category');
  const bcSub = document.getElementById('bc-subcategory');
  const bcTitle = document.getElementById('bc-title');
  if (bcCat) bcCat.textContent = product.category || 'Katalog';
  if (bcSub) bcSub.textContent = product.subcategory || 'Fashion';
  if (bcTitle) bcTitle.textContent = product.title;

  // Header info
  const tagEl = document.getElementById('pdp-category-tag');
  const titleEl = document.getElementById('pdp-title');
  const priceEl = document.getElementById('pdp-price');
  const oldPriceEl = document.getElementById('pdp-old-price');
  const badgeEl = document.getElementById('pdp-discount-badge');
  const mobilePriceEl = document.getElementById('mobile-bar-price');

  if (tagEl) tagEl.textContent = product.subcategory || product.category;
  if (titleEl) titleEl.textContent = product.title;
  if (priceEl) priceEl.textContent = `$${product.price.toFixed(2)}`;
  if (mobilePriceEl) mobilePriceEl.textContent = `$${product.price.toFixed(2)}`;

  if (product.oldPrice) {
    if (oldPriceEl) oldPriceEl.textContent = `$${product.oldPrice.toFixed(2)}`;
    if (badgeEl) {
      const discount = product.discountPercent || Math.round((1 - product.price / product.oldPrice) * 100);
      badgeEl.textContent = `-${discount}%`;
      badgeEl.style.display = 'inline-flex';
    }
  } else {
    if (oldPriceEl) oldPriceEl.style.display = 'none';
    if (badgeEl) badgeEl.style.display = 'none';
  }

  // Description & Details Accordion
  const descEl = document.getElementById('pdp-full-description');
  if (descEl) descEl.textContent = product.description || '';

  const detailsListEl = document.getElementById('pdp-details-list');
  if (detailsListEl && product.details) {
    detailsListEl.innerHTML = product.details.map(d => `<li>${d}</li>`).join('');
  }

  // Shipping Accordion
  if (product.shipping) {
    const pkgEl = document.getElementById('shipping-package');
    const timeEl = document.getElementById('shipping-time');
    const arrEl = document.getElementById('shipping-arrival');
    if (pkgEl) pkgEl.textContent = product.shipping.package || 'Regular Package';
    if (timeEl) timeEl.textContent = product.shipping.deliveryTime || '3-4 ish kuni';
    if (arrEl) arrEl.textContent = product.shipping.estimatedArrival || 'Tez orada';
  }
}

/**
 * Galereya mantiqi: Katta rasm, Hikoya chiziqlari va Miniatyuralar
 */
function initGallery(images) {
  const mainImg = document.getElementById('gallery-main-img');
  const storyContainer = document.getElementById('story-indicators');
  const thumbContainer = document.getElementById('gallery-thumbnails');

  if (!images || images.length === 0) return;

  // Story indikatorlarini yasash
  if (storyContainer) {
    storyContainer.innerHTML = images.map((_, i) => `
      <div class="story-bar ${i === 0 ? 'active' : ''}" data-index="${i}"></div>
    `).join('');
  }

  // Thumbnail kartochkalarini yasash
  if (thumbContainer) {
    thumbContainer.innerHTML = images.map((src, i) => `
      <button type="button" class="thumbnail-btn ${i === 0 ? 'active' : ''}" data-index="${i}">
        <img src="${src}" alt="Thumbnail ${i + 1}" class="thumbnail-img" />
      </button>
    `).join('');

    thumbContainer.querySelectorAll('.thumbnail-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index, 10);
        switchImage(idx, images);
      });
    });
  }

  // Asosiy rasmni o'rnatish
  switchImage(0, images);
}

function switchImage(index, images) {
  currentImageIndex = index;
  const mainImg = document.getElementById('gallery-main-img');
  const storyBars = document.querySelectorAll('.story-bar');
  const thumbBtns = document.querySelectorAll('.thumbnail-btn');

  if (mainImg) {
    mainImg.style.opacity = '0.3';
    setTimeout(() => {
      mainImg.src = images[index];
      mainImg.style.opacity = '1';
    }, 120);
  }

  storyBars.forEach((bar, i) => {
    bar.classList.toggle('active', i === index);
  });

  thumbBtns.forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
  });
}

/**
 * Ranglar va O'lchamlar boshqaruvi
 */
function initOptions(product) {
  // 1. Ranglar (Colors)
  const colorContainer = document.getElementById('color-swatches-container');
  const colorLabel = document.getElementById('selected-color-label');

  if (colorContainer && product.colors && product.colors.length > 0) {
    selectedColor = product.colors[0].name;
    if (colorLabel) colorLabel.textContent = selectedColor;

    colorContainer.innerHTML = product.colors.map((c, i) => `
      <button type="button" class="color-swatch-btn ${i === 0 ? 'active' : ''}" data-color="${c.name}" title="${c.name}">
        <div class="color-swatch-circle" style="background-color: ${c.hex};"></div>
      </button>
    `).join('');

    colorContainer.querySelectorAll('.color-swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        colorContainer.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.dataset.color;
        if (colorLabel) colorLabel.textContent = selectedColor;
      });
    });
  }

  // 2. O'lchamlar (Sizes)
  const sizeContainer = document.getElementById('size-pills-container');
  const sizeLabel = document.getElementById('selected-size-label');

  if (sizeContainer && product.sizes && product.sizes.length > 0) {
    // Dastlabki mavjud o'lchamni tanlash
    const firstAvailable = product.sizes.find(s => s.inStock) || product.sizes[0];
    selectedSize = firstAvailable.label;
    if (sizeLabel) sizeLabel.textContent = selectedSize;

    sizeContainer.innerHTML = product.sizes.map(s => {
      const isSelected = s.label === selectedSize;
      const isOutOfStock = !s.inStock;
      return `
        <button type="button" 
          class="size-pill-btn ${isSelected ? 'active' : ''} ${isOutOfStock ? 'out-of-stock' : ''}" 
          data-size="${s.label}" 
          ${isOutOfStock ? 'disabled title="Sotuvda tugagan"' : ''}>
          ${s.label}
        </button>
      `;
    }).join('');

    sizeContainer.querySelectorAll('.size-pill-btn:not(.out-of-stock)').forEach(btn => {
      btn.addEventListener('click', () => {
        sizeContainer.querySelectorAll('.size-pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedSize = btn.dataset.size;
        if (sizeLabel) sizeLabel.textContent = selectedSize;
      });
    });
  }
}

/**
 * Jonli yetkazib berish teskari sanog'i (Countdown Timer)
 */
function startDeliveryTimer() {
  const timerEl = document.getElementById('delivery-timer');
  if (!timerEl) return;

  let totalSeconds = 2 * 3600 + 30 * 60 + 25; // 02:30:25

  setInterval(() => {
    if (totalSeconds <= 0) {
      totalSeconds = 24 * 3600; // Reset next day
    }
    totalSeconds--;

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n) => String(n).padStart(2, '0');
    timerEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }, 1000);
}

/**
 * Akkordeonlar (Description & Shipping)
 */
function initAccordions() {
  const headers = document.querySelectorAll('.accordion-header');

  headers.forEach(header => {
    const parent = header.closest('.accordion-item');
    const body = parent.querySelector('.accordion-body');

    // Dastlabki active holat uchun balandlikni hisoblash
    if (parent.classList.contains('active')) {
      body.style.maxHeight = body.scrollHeight + 'px';
    }

    header.addEventListener('click', () => {
      const isOpen = parent.classList.contains('active');
      
      if (isOpen) {
        parent.classList.remove('active');
        body.style.maxHeight = '0';
      } else {
        parent.classList.add('active');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

/**
 * O'lchamlar jadvali modali (Size Guide)
 */
function initSizeGuideModal() {
  const modal = document.getElementById('size-guide-modal');
  const openBtn = document.getElementById('open-size-guide');
  const closeBtn = document.getElementById('close-size-guide');

  if (!modal || !openBtn) return;

  function openModal() {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

/**
 * Sharhlar Karuseli (Reviews Carousel)
 */
function initReviewsCarousel() {
  const prevBtn = document.getElementById('review-prev-btn');
  const nextBtn = document.getElementById('review-next-btn');

  function renderReview(index) {
    const review = INITIAL_REVIEWS[index];
    if (!review) return;

    const avatarEl = document.getElementById('review-avatar');
    const nameEl = document.getElementById('review-author-name');
    const titleEl = document.getElementById('review-title');
    const commentEl = document.getElementById('review-comment');
    const dateEl = document.getElementById('review-date');
    const starsEl = document.getElementById('review-stars');

    if (avatarEl) avatarEl.src = review.avatar;
    if (nameEl) nameEl.textContent = review.author;
    if (titleEl) titleEl.textContent = review.title;
    if (commentEl) commentEl.textContent = review.comment;
    if (dateEl) dateEl.textContent = review.date;
    if (starsEl) starsEl.textContent = '★'.repeat(Math.round(review.rating));
  }

  if (INITIAL_REVIEWS.length > 0) {
    renderReview(currentReviewIndex);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentReviewIndex = (currentReviewIndex - 1 + INITIAL_REVIEWS.length) % INITIAL_REVIEWS.length;
      renderReview(currentReviewIndex);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentReviewIndex = (currentReviewIndex + 1) % INITIAL_REVIEWS.length;
      renderReview(currentReviewIndex);
    });
  }
}

/**
 * O'xshash Mahsulotlar (You might also like) Setkasi
 */
function renderRelatedProducts(currentId) {
  const grid = document.getElementById('related-products-grid');
  if (!grid) return;

  const allProducts = getProducts();
  const related = allProducts.filter(p => String(p.id) !== String(currentId)).slice(0, 4);

  grid.innerHTML = related.map(prod => {
    const isWished = isWishlisted(prod.id);
    const mainImg = (prod.images && prod.images[0]) || '';
    const discount = prod.discountPercent || (prod.oldPrice ? Math.round((1 - prod.price / prod.oldPrice) * 100) : 0);

    return `
      <div class="product-card">
        <div class="product-card-img-wrapper">
          <a href="product.html?id=${prod.id}">
            <img src="${mainImg}" alt="${prod.title}" class="product-card-img" />
          </a>
          ${discount > 0 ? `<span class="badge-sale product-card-badge">-${discount}%</span>` : ''}
          <button type="button" class="product-card-wishlist ${isWished ? 'active' : ''}" data-id="${prod.id}" title="Sevimlilar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWished ? '#EF4444' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
        <div class="product-card-info">
          <span class="product-card-category">${prod.subcategory || prod.category}</span>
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

  // Wishlist bosilishini ulash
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

/**
 * Xarid va Wishlist harakat tugmalari
 */
function initActionButtons() {
  const addBtn = document.getElementById('add-to-cart-btn');
  const mobileAddBtn = document.getElementById('mobile-add-to-cart-btn');
  const wishBtn = document.getElementById('pdp-wishlist-btn');

  function handleAddToCart() {
    if (!currentProduct) return;
    addToCart(currentProduct, selectedSize, selectedColor, 1);
  }

  if (addBtn) addBtn.addEventListener('click', handleAddToCart);
  if (mobileAddBtn) mobileAddBtn.addEventListener('click', handleAddToCart);

  // PDP Wishlist button
  if (wishBtn && currentProduct) {
    const isWished = isWishlisted(currentProduct.id);
    if (isWished) wishBtn.classList.add('active');

    wishBtn.addEventListener('click', () => {
      const added = toggleWishlist(currentProduct.id);
      wishBtn.classList.toggle('active', added);
    });
  }
}
