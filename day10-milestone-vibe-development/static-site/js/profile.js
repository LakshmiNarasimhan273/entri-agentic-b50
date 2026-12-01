// Shopsmart — Profile Module (User Details, User-Scoped Orders, Simulated Status Progression)
import { STORAGE_KEYS, getSession, formatPrice, escapeHtml } from './app.js';

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Simulated order status progression for M2 (client-side only):
 * Derives status from elapsed seconds since order.createdAt:
 *   0–30s   -> Pending
 *   30–90s  -> Processing
 *   90–180s -> Shipped
 *   >180s   -> Delivered
 */
export function computeSimulatedStatus(createdAtIso) {
  const elapsedSeconds = Math.max(0, (Date.now() - new Date(createdAtIso).getTime()) / 1000);
  if (elapsedSeconds <= 30) return 'Pending';
  if (elapsedSeconds <= 90) return 'Processing';
  if (elapsedSeconds <= 180) return 'Shipped';
  return 'Delivered';
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Pending':
      return 'bg-warning text-dark';
    case 'Processing':
      return 'bg-info text-dark';
    case 'Shipped':
      return 'bg-primary text-white';
    case 'Delivered':
      return 'bg-success text-white';
    default:
      return 'bg-secondary text-white';
  }
}

function formatPlacedAgo(createdAtIso) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(createdAtIso).getTime()) / 1000));
  if (diffSec < 60) return `Placed ${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Placed ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Placed ${diffHr}h ago`;
  return `Placed on ${new Date(createdAtIso).toLocaleDateString()}`;
}

function renderOrderCard(order, status) {
  const badgeClass = getStatusBadgeClass(status);
  const itemsHtml = (order.items || [])
    .map(
      (item) => `
    <div class="d-flex align-items-center justify-content-between py-1">
      <div class="d-flex align-items-center gap-3">
        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" width="50" height="40" class="rounded">
        <div>
          <h3 class="fs-6 fw-bold mb-0">${escapeHtml(item.title)}</h3>
          <span class="text-muted small">Qty: ${item.qty} &bull; ${formatPrice(item.price)} each</span>
        </div>
      </div>
      <span class="fw-bold text-dark">${formatPrice(item.price * item.qty)}</span>
    </div>
  `
    )
    .join('');

  const buyAgainHtml =
    status === 'Delivered' && order.items && order.items[0]
      ? `<div class="mt-3 text-end">
           <a href="product-detail.html?id=${encodeURIComponent(order.items[0].productId)}" class="btn btn-outline-primary btn-sm">Buy Again</a>
         </div>`
      : '';

  return `
    <div class="card mb-3 border">
      <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center py-2 px-3">
        <div>
          <span class="fw-bold text-dark me-2">Order #${escapeHtml(order.id)}</span>
          <span class="text-muted small">&bull; ${escapeHtml(formatPlacedAgo(order.createdAt))}</span>
        </div>
        <span class="badge ${badgeClass} px-3 py-2">${escapeHtml(status)}</span>
      </div>
      <div class="card-body p-3">
        ${itemsHtml}
        <div class="border-top mt-2 pt-2 d-flex justify-content-between align-items-center small text-muted">
          <span>Payment: ${escapeHtml(String(order.paymentMethod || '').toUpperCase())}</span>
          <span class="fw-bold text-dark">Total: ${formatPrice(order.totals?.total || 0)}</span>
        </div>
        ${buyAgainHtml}
      </div>
    </div>
  `;
}

function initProfilePage() {
  const activeContainer = document.getElementById('active-orders');
  const historyContainer = document.getElementById('history-orders');
  if (!activeContainer || !historyContainer) return;

  const session = getSession();
  if (!session) return;

  const users = getUsers();
  const userRecord = users.find((u) => u.id === session.userId);

  const nameEl = document.getElementById('profile-name');
  const emailEl = document.getElementById('profile-email');
  const sinceEl = document.getElementById('profile-member-since');
  const totalOrdersEl = document.getElementById('profile-total-orders');
  const shippingEl = document.getElementById('profile-default-shipping');
  const activeTabBtn = document.getElementById('active-orders-tab');
  const historyTabBtn = document.getElementById('history-orders-tab');

  if (nameEl) nameEl.textContent = session.name;
  if (emailEl) emailEl.textContent = session.email;
  if (sinceEl) {
    const createdDate = userRecord?.createdAt ? new Date(userRecord.createdAt) : new Date();
    sinceEl.textContent = createdDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  // Show placed order success alert if redirected from checkout
  const params = new URLSearchParams(window.location.search);
  const placedOrderId = params.get('placed');
  const placedAlert = document.getElementById('order-placed-alert');
  if (placedOrderId && placedAlert) {
    placedAlert.textContent = `Order #${placedOrderId} placed successfully! Track your live status below.`;
    placedAlert.classList.remove('d-none');
  }

  function renderOrders() {
    const userOrders = getOrders().filter((o) => o.userId === session.userId);

    if (totalOrdersEl) {
      totalOrdersEl.textContent = `${userOrders.length} ${userOrders.length === 1 ? 'order' : 'orders'}`;
    }

    if (shippingEl) {
      const latestAddr = userOrders[0]?.shippingAddress;
      shippingEl.textContent = latestAddr ? `${latestAddr.city}, ${latestAddr.state}` : 'Not set yet';
    }

    const activeOrders = [];
    const historyOrders = [];

    for (const order of userOrders) {
      const status = computeSimulatedStatus(order.createdAt);
      if (status === 'Delivered') {
        historyOrders.push({ order, status });
      } else {
        activeOrders.push({ order, status });
      }
    }

    if (activeTabBtn) activeTabBtn.textContent = `Active Orders (${activeOrders.length})`;
    if (historyTabBtn) historyTabBtn.textContent = `Order History (${historyOrders.length})`;

    activeContainer.innerHTML =
      activeOrders.length > 0
        ? activeOrders.map(({ order, status }) => renderOrderCard(order, status)).join('')
        : '<p class="text-muted text-center py-4 mb-0">No active orders right now. <a href="products.html">Start shopping</a>.</p>';

    historyContainer.innerHTML =
      historyOrders.length > 0
        ? historyOrders.map(({ order, status }) => renderOrderCard(order, status)).join('')
        : '<p class="text-muted text-center py-4 mb-0">No delivered orders yet.</p>';
  }

  renderOrders();
  setInterval(renderOrders, 5000);
}

initProfilePage();
