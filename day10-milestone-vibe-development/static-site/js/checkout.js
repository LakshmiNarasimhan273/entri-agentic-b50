// Shopsmart — Checkout Module (Cart & Buy-Now Flows, Mock Card Validation, Order Creation)
import {
  STORAGE_KEYS,
  getSession,
  getCart,
  saveCart,
  fetchCatalog,
  formatPrice,
  escapeHtml,
} from './app.js';
import { calculateTotals, getSavedPromo, setSavedPromo } from './cart.js';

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

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function isFutureExpiry(mmYy) {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec((mmYy || '').trim());
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

function setFieldValidity(input, isValid) {
  if (!input) return;
  input.classList.toggle('is-invalid', !isValid);
  input.classList.toggle('is-valid', isValid);
}

async function initCheckoutPage() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  const session = getSession();
  if (!session) return;

  const params = new URLSearchParams(window.location.search);
  const source = params.get('source');

  if (source !== 'cart' && source !== 'buy') {
    window.location.replace('cart.html');
    return;
  }

  let catalog = [];
  try {
    catalog = await fetchCatalog();
  } catch (err) {
    console.error(err);
    window.location.replace('cart.html');
    return;
  }

  const productMap = new Map(catalog.map((p) => [p.id, p]));
  let checkoutItems = [];

  if (source === 'buy') {
    const id = params.get('id');
    const qty = parseInt(params.get('qty') || '1', 10);
    const product = productMap.get(id);
    if (!product || product.stock <= 0 || Number.isNaN(qty) || qty < 1) {
      window.location.replace('cart.html');
      return;
    }
    const clampedQty = Math.min(qty, Math.min(product.stock, 10));
    checkoutItems = [
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        qty: clampedQty,
        imageUrl: product.imageUrl,
      },
    ];
  } else {
    const rawCart = getCart();
    checkoutItems = rawCart
      .map((entry) => {
        const product = productMap.get(entry.productId);
        if (!product || product.stock <= 0) return null;
        const clampedQty = Math.max(1, Math.min(Math.min(product.stock, 10), Number(entry.qty) || 1));
        return {
          productId: product.id,
          title: product.title,
          price: product.price,
          qty: clampedQty,
          imageUrl: product.imageUrl,
        };
      })
      .filter(Boolean);

    if (checkoutItems.length === 0) {
      window.location.replace('cart.html');
      return;
    }
  }

  const promoCode = source === 'cart' ? getSavedPromo() : '';
  const totals = calculateTotals(checkoutItems, promoCode);

  // Render Order Summary
  const summaryList = document.getElementById('checkout-summary-items');
  const subtotalEl = document.getElementById('checkout-subtotal');
  const discountRow = document.getElementById('checkout-discount-row');
  const discountEl = document.getElementById('checkout-discount');
  const shippingEl = document.getElementById('checkout-shipping');
  const taxEl = document.getElementById('checkout-tax');
  const totalEl = document.getElementById('checkout-total');
  const placeOrderBtn = document.getElementById('btnPlaceOrder');

  if (summaryList) {
    summaryList.innerHTML = checkoutItems
      .map(
        (item) => `
      <li class="d-flex justify-content-between mb-2">
        <span>${escapeHtml(item.title)} &times; ${item.qty}</span>
        <span class="fw-semibold">${formatPrice(item.price * item.qty)}</span>
      </li>
    `
      )
      .join('');
  }

  if (subtotalEl) subtotalEl.textContent = formatPrice(totals.subtotal);
  if (discountRow && discountEl) {
    discountRow.classList.toggle('d-none', !totals.promoApplied);
    discountEl.textContent = `-${formatPrice(totals.discount)}`;
  }
  if (shippingEl) {
    if (totals.shipping === 0) {
      shippingEl.className = 'text-success fw-semibold';
      shippingEl.textContent = 'FREE';
    } else {
      shippingEl.className = 'fw-semibold text-dark';
      shippingEl.textContent = formatPrice(totals.shipping);
    }
  }
  if (taxEl) taxEl.textContent = formatPrice(totals.tax);
  if (totalEl) totalEl.textContent = formatPrice(totals.total);
  if (placeOrderBtn) placeOrderBtn.textContent = `Place Order (${formatPrice(totals.total)})`;

  // Payment method toggle
  const cardFields = document.getElementById('cardFields');
  const cardNumberInput = document.getElementById('cardNumber');
  const cardExpiryInput = document.getElementById('cardExpiry');
  const cardCvvInput = document.getElementById('cardCvv');
  const paymentRadios = form.querySelectorAll('input[name="paymentMethod"]');

  function syncCardVisibility() {
    const selected = form.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';
    const isCard = selected === 'card';
    if (cardFields) cardFields.classList.toggle('d-none', !isCard);
    [cardNumberInput, cardExpiryInput, cardCvvInput].forEach((input) => {
      if (!input) return;
      input.required = isCard;
      if (!isCard) {
        input.classList.remove('is-invalid', 'is-valid');
      }
    });
  }

  paymentRadios.forEach((radio) => radio.addEventListener('change', syncCardVisibility));
  syncCardVisibility();

  function showCheckoutError(message) {
    let alertBox = document.getElementById('checkoutErrorAlert');
    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.id = 'checkoutErrorAlert';
      alertBox.className = 'alert alert-danger mb-3';
      alertBox.setAttribute('role', 'alert');
      form.prepend(alertBox);
    }
    alertBox.textContent = message;
    alertBox.classList.remove('d-none');
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearCheckoutError() {
    const alertBox = document.getElementById('checkoutErrorAlert');
    if (alertBox) alertBox.classList.add('d-none');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearCheckoutError();

    const firstNameInput = document.getElementById('shippingFirstName');
    const lastNameInput = document.getElementById('shippingLastName');
    const addressInput = document.getElementById('shippingAddress');
    const cityInput = document.getElementById('shippingCity');
    const stateInput = document.getElementById('shippingState');
    const zipInput = document.getElementById('shippingZip');

    const firstName = (firstNameInput?.value || '').trim();
    const lastName = (lastNameInput?.value || '').trim();
    const address = (addressInput?.value || '').trim();
    const city = (cityInput?.value || '').trim();
    const state = (stateInput?.value || '').trim();
    const zip = (zipInput?.value || '').trim();

    const validFirst = firstName.length >= 1;
    const validLast = lastName.length >= 1;
    const validAddress = address.length >= 4;
    const validCity = city.length >= 2;
    const validState = state.length >= 1;
    // Indian standard 6-digit PIN code (cannot start with 0)
    const validZip = /^[1-9]\d{5}$/.test(zip);

    setFieldValidity(firstNameInput, validFirst);
    setFieldValidity(lastNameInput, validLast);
    setFieldValidity(addressInput, validAddress);
    setFieldValidity(cityInput, validCity);
    setFieldValidity(stateInput, validState);
    setFieldValidity(zipInput, validZip);

    let allValid = validFirst && validLast && validAddress && validCity && validState && validZip;

    const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';

    if (paymentMethod === 'card') {
      const digits = (cardNumberInput?.value || '').replace(/\s+/g, '');
      const expiry = (cardExpiryInput?.value || '').trim();
      const cvv = (cardCvvInput?.value || '').trim();

      const validNumber = /^\d{16}$/.test(digits);
      const validExpiry = isFutureExpiry(expiry);
      const validCvv = /^\d{3}$/.test(cvv);

      setFieldValidity(cardNumberInput, validNumber);
      setFieldValidity(cardExpiryInput, validExpiry);
      setFieldValidity(cardCvvInput, validCvv);

      if (!validNumber || !validExpiry || !validCvv) {
        allValid = false;
      }

      if (allValid && digits === '4000000000000002') {
        setFieldValidity(cardNumberInput, false);
        showCheckoutError('Card declined (4000 0000 0000 0002). Please use a valid card or choose another payment method.');
        return;
      }
    }

    if (!allValid) {
      showCheckoutError('Please complete all required shipping and payment fields.');
      return;
    }

    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      userId: session.userId,
      items: checkoutItems,
      shippingAddress: { firstName, lastName, address, city, state, zip },
      paymentMethod,
      totals,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);

    if (source === 'cart') {
      saveCart([]);
      setSavedPromo('');
    }

    window.location.href = `profile.html?placed=${encodeURIComponent(order.id)}`;
  });
}

initCheckoutPage();
