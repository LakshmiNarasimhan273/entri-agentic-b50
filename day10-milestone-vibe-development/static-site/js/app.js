// Shopsmart — Core App Module (Auth Guard, Session, Cart Badge, Shared Helpers)

export const STORAGE_KEYS = {
  USERS: 'shopsmart_users',
  SESSION: 'shopsmart_session',
  CART: 'shopsmart_cart',
  ORDERS: 'shopsmart_orders',
  PROMO: 'shopsmart_promo',
};

export const CURRENCY_SYMBOL = '₹';

export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `${CURRENCY_SYMBOL}${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PROTECTED_PAGES = new Set([
  'home.html',
  'products.html',
  'product-detail.html',
  'cart.html',
  'checkout.html',
  'profile.html',
]);

function getCurrentPageName() {
  const path = window.location.pathname;
  let segment = path.split('/').pop() || 'index.html';
  segment = segment.toLowerCase();
  if (segment && !segment.endsWith('.html')) {
    segment = `${segment}.html`;
  }
  return segment;
}

export function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.token || !session.expiresAt) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      return null;
    }
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    return null;
  }
}

export function setSession(user) {
  const randomBytes = new Uint8Array(16);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < randomBytes.length; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const token = Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const session = {
    userId: user.id,
    name: user.name,
    email: user.email,
    token,
    expiresAt,
  };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  return session;
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  updateCartBadge();
  window.dispatchEvent(new CustomEvent('shopsmart:cart-updated'));
}

export function addToCart(productId, qty = 1, stock = 10) {
  const maxAllowed = Math.min(Number(stock) || 0, 10);
  if (maxAllowed <= 0) return { ok: false, reason: 'Out of stock' };

  const cart = getCart();
  const existing = cart.find((item) => item.productId === productId);
  const requestedQty = Math.max(1, Number(qty) || 1);

  if (existing) {
    const nextQty = Math.min(maxAllowed, existing.qty + requestedQty);
    existing.qty = nextQty;
  } else {
    cart.push({ productId, qty: Math.min(maxAllowed, requestedQty) });
  }

  saveCart(cart);
  return { ok: true };
}

export function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  badge.textContent = String(totalQty);
  badge.classList.toggle('d-none', totalQty === 0);
}

let catalogCache = null;

export async function fetchCatalog() {
  if (catalogCache) return catalogCache;
  const response = await fetch('js/data/products.json');
  if (!response.ok) {
    throw new Error(`Failed to load product catalog (${response.status})`);
  }
  catalogCache = await response.json();
  return catalogCache;
}

function renderNavbarAuth(session) {
  const authLink = document.querySelector('header nav a[href="auth.html"]');
  if (!authLink) return;

  const container = authLink.parentElement;
  if (!container) return;

  // Remove any previously injected logout controls
  const existingGreeting = document.getElementById('nav-user-greeting');
  if (existingGreeting) existingGreeting.remove();
  const existingLogout = document.getElementById('logout-btn');
  if (existingLogout) existingLogout.remove();

  if (session) {
    authLink.classList.add('d-none');

    const greeting = document.createElement('span');
    greeting.id = 'nav-user-greeting';
    greeting.className = 'small text-muted d-none d-md-inline';
    greeting.textContent = `Hi, ${session.name.split(' ')[0]}`;

    const logoutBtn = document.createElement('button');
    logoutBtn.id = 'logout-btn';
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn btn-outline-secondary btn-sm';
    logoutBtn.textContent = 'Logout';
    logoutBtn.addEventListener('click', () => {
      clearSession();
      window.location.href = 'auth.html';
    });

    container.insertBefore(greeting, authLink);
    container.insertBefore(logoutBtn, authLink);
  } else {
    authLink.classList.remove('d-none');
  }
}

export function showToast(message, variant = 'success') {
  let toastContainer = document.getElementById('ss-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'ss-toast-container';
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '1080';
    document.body.appendChild(toastContainer);
  }

  const toastEl = document.createElement('div');
  const bgClass = variant === 'danger' ? 'text-bg-danger' : 'text-bg-success';
  toastEl.className = `toast align-items-center ${bgClass} border-0`;
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;
  toastContainer.appendChild(toastEl);

  if (window.bootstrap && window.bootstrap.Toast) {
    const instance = new window.bootstrap.Toast(toastEl, { delay: 2500 });
    instance.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  } else {
    toastEl.classList.add('show');
    setTimeout(() => toastEl.remove(), 2500);
  }
}

function initApp() {
  const page = getCurrentPageName();
  const session = getSession();

  if (PROTECTED_PAGES.has(page) && !session) {
    window.location.replace('auth.html');
    return;
  }

  if (page === 'auth.html' && session) {
    window.location.replace('home.html');
    return;
  }

  // Reveal protected page body after auth check passes
  document.body.removeAttribute('hidden');

  renderNavbarAuth(session);
  updateCartBadge();

  // Sync cart badge and auth state across browser tabs
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.CART) {
      updateCartBadge();
    }
    if (event.key === STORAGE_KEYS.SESSION) {
      const updatedSession = getSession();
      if (PROTECTED_PAGES.has(page) && !updatedSession) {
        window.location.replace('auth.html');
        return;
      }
      renderNavbarAuth(updatedSession);
    }
  });
}

initApp();
