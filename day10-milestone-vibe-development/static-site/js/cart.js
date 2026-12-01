// Shopsmart — Cart Module (Quantities, Promo SAVE10, Totals Calculation, Empty State)
import {
  STORAGE_KEYS,
  getCart,
  saveCart,
  fetchCatalog,
  formatPrice,
  escapeHtml,
} from './app.js';

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getSavedPromo() {
  return (localStorage.getItem(STORAGE_KEYS.PROMO) || '').trim().toUpperCase();
}

export function setSavedPromo(code) {
  const normalized = (code || '').trim().toUpperCase();
  if (normalized) {
    localStorage.setItem(STORAGE_KEYS.PROMO, normalized);
  } else {
    localStorage.removeItem(STORAGE_KEYS.PROMO);
  }
}

export function calculateTotals(resolvedItems, promoCode = '') {
  const subtotal = round2(
    resolvedItems.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0)
  );
  const itemCount = resolvedItems.reduce((sum, item) => sum + Number(item.qty), 0);
  const promoApplied = (promoCode || '').trim().toUpperCase() === 'SAVE10';
  const discount = promoApplied ? round2(subtotal * 0.1) : 0;
  // Indian standard: Free shipping on orders >= ₹999, otherwise ₹99; 18% GST
  const shipping = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const tax = round2(subtotal * 0.18);
  const total = round2(subtotal - discount + shipping + tax);

  return {
    subtotal,
    discount,
    shipping,
    tax,
    total,
    promoApplied,
    itemCount,
  };
}

async function initCartPage() {
  const itemsBody = document.getElementById('cart-items-body');
  if (!itemsBody) return;

  const emptySection = document.getElementById('empty-cart');
  const activeWrapper = document.getElementById('cart-active-wrapper');
  const cartHeading = document.getElementById('cart-heading');
  const promoForm = document.getElementById('promoForm');
  const promoInput = document.getElementById('promoCode');
  const promoFeedback = document.getElementById('promoFeedback');

  const subtotalLabel = document.getElementById('summary-subtotal-label');
  const subtotalVal = document.getElementById('summary-subtotal');
  const discountRow = document.getElementById('summary-discount-row');
  const discountVal = document.getElementById('summary-discount');
  const shippingVal = document.getElementById('summary-shipping');
  const taxVal = document.getElementById('summary-tax');
  const totalVal = document.getElementById('summary-total');

  let catalog = [];
  try {
    catalog = await fetchCatalog();
  } catch (err) {
    console.error(err);
    return;
  }

  const productMap = new Map(catalog.map((p) => [p.id, p]));

  function setEmptyState(isEmpty) {
    if (emptySection) {
      emptySection.style.display = isEmpty ? 'block' : 'none';
    }
    if (activeWrapper) {
      activeWrapper.style.display = isEmpty ? 'none' : 'block';
    }
  }

  function renderCart() {
    const rawCart = getCart();
    const resolvedItems = [];

    for (const entry of rawCart) {
      const product = productMap.get(entry.productId);
      if (!product || product.stock <= 0) continue;
      const maxQty = Math.min(product.stock, 10);
      const qty = Math.max(1, Math.min(maxQty, Number(entry.qty) || 1));
      resolvedItems.push({
        productId: product.id,
        title: product.title,
        category: product.category,
        price: product.price,
        stock: product.stock,
        maxQty,
        imageUrl: product.imageUrl,
        qty,
      });
    }

    const promo = getSavedPromo();
    const totals = calculateTotals(resolvedItems, promo);

    if (cartHeading) {
      const label = totals.itemCount === 1 ? 'item' : 'items';
      cartHeading.textContent = `Shopping Cart (${totals.itemCount} ${label})`;
    }

    if (resolvedItems.length === 0) {
      setEmptyState(true);
      itemsBody.innerHTML = '';
      return;
    }

    setEmptyState(false);

    itemsBody.innerHTML = resolvedItems
      .map(
        (item) => `
      <tr data-product-id="${escapeHtml(item.productId)}">
        <td class="ps-4 py-3">
          <div class="d-flex align-items-center gap-3">
            <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" class="rounded" width="60" height="45">
            <div>
              <h2 class="fs-6 fw-bold mb-1">
                <a href="product-detail.html?id=${encodeURIComponent(item.productId)}" class="text-dark text-decoration-none">${escapeHtml(item.title)}</a>
              </h2>
              <span class="text-muted small">${escapeHtml(item.category)} &bull; In stock (${item.stock})</span>
              <div class="mt-1">
                <button type="button" class="btn btn-link text-danger p-0 small text-decoration-none js-cart-remove" aria-label="Remove ${escapeHtml(item.title)}">Remove</button>
              </div>
            </div>
          </div>
        </td>
        <td class="fw-semibold text-dark">${formatPrice(item.price)}</td>
        <td>
          <div class="input-group input-group-sm quantity-control">
            <button class="btn btn-outline-secondary js-cart-dec" type="button" aria-label="Decrease quantity">-</button>
            <input type="number" class="form-control text-center js-cart-qty" value="${item.qty}" min="1" max="${item.maxQty}" aria-label="Quantity for ${escapeHtml(item.title)}">
            <button class="btn btn-outline-secondary js-cart-inc" type="button" aria-label="Increase quantity">+</button>
          </div>
        </td>
        <td class="text-end pe-4 fw-bold text-dark">${formatPrice(item.price * item.qty)}</td>
      </tr>
    `
      )
      .join('');

    if (subtotalLabel) {
      const itemText = totals.itemCount === 1 ? 'item' : 'items';
      subtotalLabel.textContent = `Subtotal (${totals.itemCount} ${itemText})`;
    }
    if (subtotalVal) subtotalVal.textContent = formatPrice(totals.subtotal);

    if (discountRow && discountVal) {
      discountRow.classList.toggle('d-none', !totals.promoApplied);
      discountVal.textContent = `-${formatPrice(totals.discount)}`;
    }

    if (shippingVal) {
      if (totals.shipping === 0) {
        shippingVal.className = 'text-success fw-semibold';
        shippingVal.textContent = 'FREE (₹0.00)';
      } else {
        shippingVal.className = 'fw-semibold text-dark';
        shippingVal.textContent = formatPrice(totals.shipping);
      }
    }

    if (taxVal) taxVal.textContent = formatPrice(totals.tax);
    if (totalVal) totalVal.textContent = formatPrice(totals.total);

    if (promoInput && promo && !promoInput.value) {
      promoInput.value = promo;
    }
    if (promoFeedback) {
      if (totals.promoApplied) {
        promoFeedback.className = 'form-text small text-success mt-1';
        promoFeedback.textContent = 'Code SAVE10 applied: 10% discount!';
      } else {
        promoFeedback.className = 'form-text small text-muted mt-1';
        promoFeedback.textContent = 'Enter SAVE10 for 10% off.';
      }
    }
  }

  function updateItemQty(productId, nextQty) {
    const product = productMap.get(productId);
    if (!product) return;
    const maxQty = Math.min(product.stock, 10);
    const clamped = Math.max(1, Math.min(maxQty, nextQty));
    const cart = getCart();
    const target = cart.find((i) => i.productId === productId);
    if (target) {
      target.qty = clamped;
      saveCart(cart);
      renderCart();
    }
  }

  function removeItem(productId) {
    const nextCart = getCart().filter((i) => i.productId !== productId);
    saveCart(nextCart);
    renderCart();
  }

  itemsBody.addEventListener('click', (event) => {
    const row = event.target.closest('tr[data-product-id]');
    if (!row) return;
    const productId = row.dataset.productId;
    const qtyInput = row.querySelector('.js-cart-qty');
    const currentQty = parseInt(qtyInput?.value || '1', 10) || 1;

    if (event.target.closest('.js-cart-inc')) {
      updateItemQty(productId, currentQty + 1);
    } else if (event.target.closest('.js-cart-dec')) {
      if (currentQty > 1) {
        updateItemQty(productId, currentQty - 1);
      }
    } else if (event.target.closest('.js-cart-remove')) {
      removeItem(productId);
    }
  });

  itemsBody.addEventListener('change', (event) => {
    const input = event.target.closest('.js-cart-qty');
    if (!input) return;
    const row = input.closest('tr[data-product-id]');
    if (!row) return;
    const parsed = parseInt(input.value, 10);
    updateItemQty(row.dataset.productId, Number.isNaN(parsed) ? 1 : parsed);
  });

  if (promoForm) {
    promoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = (promoInput?.value || '').trim().toUpperCase();
      if (code === 'SAVE10') {
        setSavedPromo('SAVE10');
        renderCart();
      } else if (code === '') {
        setSavedPromo('');
        renderCart();
      } else {
        setSavedPromo('');
        renderCart();
        if (promoFeedback) {
          promoFeedback.className = 'form-text small text-danger mt-1';
          promoFeedback.textContent = 'Invalid promo code. Try SAVE10.';
        }
      }
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.CART || event.key === STORAGE_KEYS.PROMO) {
      renderCart();
    }
  });

  renderCart();
}

initCartPage();
