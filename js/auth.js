/**
 * Google OAuth 2.0 Authentication — InfineShop Store
 * Google Identity Services (GIS) integratsiyasi
 */

import { showToast } from './storage.js';

export const GOOGLE_CLIENT_ID = "669194382380-3pdspcq90s400buf30b76tu4qq2gcs08.apps.googleusercontent.com";
const STORAGE_USER_KEY = 'infineshop_user';

/**
 * Hozirgi kirgan foydalanuvchini olish
 */
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Foydalanuvchini saqlash va voqeani tarqatish
 */
export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_USER_KEY);
  }
  window.dispatchEvent(new CustomEvent('auth:changed', { detail: { user } }));
}

/**
 * Tizimdan chiqish (Sign Out)
 */
export function signOut() {
  const user = getCurrentUser();
  setCurrentUser(null);
  
  if (window.google?.accounts?.id) {
    window.google.accounts.id.disableAutoSelect();
  }
  
  showToast(user ? `${user.given_name || user.name} tizimdan chiqdi` : "Tizimdan chiqildi", 'info');
  renderAuthUI();
}

/**
 * JWT tokenini ochish (Base64 URL decode)
 */
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("JWT dekodlashda xatolik:", e);
    return null;
  }
}

/**
 * Google Credential javobini qayta ishlash
 */
export function handleGoogleCredentialResponse(response) {
  if (!response || !response.credential) return;

  const payload = parseJwt(response.credential);
  if (payload) {
    const user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      picture: payload.picture,
      given_name: payload.given_name || payload.name,
      family_name: payload.family_name || ''
    };

    setCurrentUser(user);
    closeAuthModal();
    showToast(`Xush kelibsiz, ${user.given_name}!`, 'success');
    renderAuthUI();
  }
}

/**
 * Google Identity Services kutubxonasini yuklash va ishga tushirish
 */
export function initGoogleAuth() {
  // 1. Dastlabki UI holatini chizish
  renderAuthUI();
  initAuthModalEvents();

  // 2. Google Identity Services scriptini yuklash
  if (!document.getElementById('google-gsi-script')) {
    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setupGoogleGIS();
    };
    document.head.appendChild(script);
  } else if (window.google?.accounts?.id) {
    setupGoogleGIS();
  }

  // 3. Auth o'zgarishlarini tinglash
  window.addEventListener('auth:changed', () => {
    renderAuthUI();
    autoFillCheckoutUser();
  });

  autoFillCheckoutUser();
}

/**
 * Google Identity Services sozlamalari va tugmani chizish
 */
function setupGoogleGIS() {
  if (!window.google?.accounts?.id) return;

  try {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true
    });

    renderGoogleButtons();

    // Agar foydalanuvchi tizimga kirmagan bo'lsa, One Tap taklif qilish
    if (!getCurrentUser()) {
      window.google.accounts.id.prompt();
    }
  } catch (err) {
    console.warn("Google GIS ishga tushirishda ogohlantirish:", err);
  }
}

/**
 * Google Sign-In tugmalarini render qilish
 */
export function renderGoogleButtons() {
  const modalContainer = document.getElementById('google-signin-btn-container');
  if (!modalContainer) return;

  if (window.google?.accounts?.id) {
    modalContainer.innerHTML = '';
    window.google.accounts.id.renderButton(modalContainer, {
      type: 'standard',
      shape: 'pill',
      theme: 'outline',
      text: 'signin_with',
      size: 'large',
      logo_alignment: 'left',
      width: 280
    });
  } else {
    renderLocalAuthFallback(modalContainer);
  }
}

/**
 * Google GIS yuklanmasa yoki oflayn/lokal rejimda tezkor lokal kirish formasi
 */
function renderLocalAuthFallback(container) {
  if (!container || container.querySelector('.local-auth-form')) return;
  container.innerHTML = `
    <form class="local-auth-form" id="local-auth-form" style="display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 300px; margin: 0 auto; text-align: left;">
      <p style="font-size: 12px; color: var(--text-secondary); text-align: center; margin-bottom: 4px;">
        Lokal hisob orqali tezkor kirish
      </p>
      <input type="text" id="local-auth-name" class="form-input" placeholder="Ismingiz" required style="padding: 10px 14px; border: 1px solid var(--border-default); border-radius: var(--radius-pill); font-size: 13px;" />
      <input type="email" id="local-auth-email" class="form-input" placeholder="Email (ixtiyoriy)" style="padding: 10px 14px; border: 1px solid var(--border-default); border-radius: var(--radius-pill); font-size: 13px;" />
      <button type="submit" class="btn btn-primary" style="width: 100%; padding: 10px 18px; font-size: 13px;">
        Kirish
      </button>
    </form>
  `;

  const form = container.querySelector('#local-auth-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = container.querySelector('#local-auth-name')?.value.trim();
      const email = container.querySelector('#local-auth-email')?.value.trim() || 'local@infineshop.uz';
      if (!name) return;

      const user = {
        id: 'local_' + Date.now(),
        name,
        email,
        picture: 'image for shop/photo_2026-11-25_22-32-41.jpg',
        given_name: name.split(' ')[0],
        family_name: name.split(' ').slice(1).join(' ')
      };

      setCurrentUser(user);
      closeAuthModal();
      showToast(`Xush kelibsiz, ${user.given_name}!`, 'success');
      renderAuthUI();
    });
  }
}

/**
 * Header va sahifadagi Auth UI elementlarini yangilash
 */
export function renderAuthUI() {
  const container = document.getElementById('auth-header-container');
  if (!container) return;

  const user = getCurrentUser();

  if (user) {
    // Foydalanuvchi tizimga kirgan holati
    container.innerHTML = `
      <div class="user-profile-menu">
        <button type="button" class="user-profile-btn" id="user-menu-toggle" title="${user.name}">
          <img src="${user.picture}" alt="${user.name}" class="user-avatar-img" onerror="this.src='image for shop/photo_2026-11-25_22-32-41.jpg'" />
          <span class="user-name-label">${user.given_name || user.name.split(' ')[0]}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="user-dropdown-menu" id="user-dropdown">
          <div class="user-dropdown-header">
            <div style="font-weight: 600; color: var(--text-primary); font-size: 13px;">${user.name}</div>
            <div style="font-size: 11px; color: var(--text-secondary); word-break: break-all;">${user.email}</div>
          </div>
          <button type="button" class="user-dropdown-item" id="btn-logout">
            Tizimdan chiqish
          </button>
        </div>
      </div>
    `;

    // Dropdown ochish/yopish
    const toggleBtn = container.querySelector('#user-menu-toggle');
    const dropdown = container.querySelector('#user-dropdown');
    const logoutBtn = container.querySelector('#btn-logout');

    if (toggleBtn && dropdown) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
      });

      document.addEventListener('click', (e) => {
        if (!container.contains(e.target)) {
          dropdown.classList.remove('show');
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        signOut();
      });
    }
  } else {
    // Foydalanuvchi kirmagan holati
    container.innerHTML = `
      <button type="button" class="btn btn-secondary auth-login-btn" id="open-auth-btn">
        Kirish
      </button>
    `;

    const openBtn = container.querySelector('#open-auth-btn');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        openAuthModal();
      });
    }
  }
}

/**
 * Auth modalini ochish / yopish boshqaruvi
 */
export function openAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderGoogleButtons();
}

export function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;

  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function initAuthModalEvents() {
  const modal = document.getElementById('auth-modal');
  const closeBtns = document.querySelectorAll('[data-action="close-auth-modal"]');

  closeBtns.forEach(btn => {
    btn.addEventListener('click', closeAuthModal);
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAuthModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) {
      closeAuthModal();
    }
  });
}

/**
 * Checkout oynasida foydalanuvchi ismini avtomatik to'ldirish
 */
function autoFillCheckoutUser() {
  const user = getCurrentUser();
  const nameInput = document.getElementById('checkout-name');
  if (user && nameInput && !nameInput.value) {
    nameInput.value = user.name;
  }
}
