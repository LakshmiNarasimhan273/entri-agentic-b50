// Shopsmart — Products Module (Home Grids, Catalog Search/Filter/Sort, Product Detail)
import { fetchCatalog, addToCart, formatPrice, escapeHtml, showToast } from './app.js';

function getCategoryBadgeClass(category) {
  switch (category) {
    case 'Electronics':
      return 'bg-primary-subtle text-primary';
    case 'Fashion':
      return 'bg-danger-subtle text-danger';
    case 'Home':
      return 'bg-success-subtle text-success';
    case 'Accessories':
      return 'bg-warning text-dark';
    default:
      return 'bg-secondary-subtle text-secondary';
  }
}

function createProductCardHtml(product, { showNewBadge = false, imgHeight = 180 } = {}) {
  const outOfStock = product.stock <= 0;
  const badgeHtml = outOfStock
    ? '<span class="badge bg-secondary">Out of Stock</span>'
    : showNewBadge && product.isNew
      ? '<span class="badge bg-info text-dark">New Arrival</span>'
      : `<span class="badge ${getCategoryBadgeClass(product.category)}">${escapeHtml(product.category)}</span>`;

  const actionBtn = outOfStock
    ? '<button type="button" class="btn btn-secondary btn-sm" disabled aria-disabled="true">Out of Stock</button>'
    : `<button type="button" class="btn btn-primary btn-sm js-add-to-cart" data-product-id="${escapeHtml(product.id)}">Add to Cart</button>`;

  return `
    <div class="col-12 col-sm-6 ${imgHeight === 200 ? 'col-lg-3' : 'col-md-4'}">
      <div class="card h-100 product-card ${outOfStock ? 'opacity-75' : ''}">
        <img src="${escapeHtml(product.imageUrl)}" class="card-img-top" alt="${escapeHtml(product.title)}" height="${imgHeight}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-2">
            ${badgeHtml}
            <span class="small text-warning fw-bold">★ ${Number(product.rating).toFixed(1)}</span>
          </div>
          <h3 class="h6 fw-bold card-title mb-1">${escapeHtml(product.title)}</h3>
          <p class="text-muted small flex-grow-1">${escapeHtml(product.description)}</p>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <span class="fs-5 fw-bold ${outOfStock ? 'text-muted' : 'text-dark'}">${formatPrice(product.price)}</span>
          </div>
          <div class="d-grid gap-2 mt-3">
            <a href="product-detail.html?id=${encodeURIComponent(product.id)}" class="btn ${outOfStock ? 'btn-outline-secondary' : 'btn-outline-primary'} btn-sm">View Details</a>
            ${actionBtn}
          </div>
        </div>
      </div>
    </div>
  `;
}

function attachAddToCartHandlers(container, products) {
  container.addEventListener('click', (event) => {
    const btn = event.target.closest('.js-add-to-cart');
    if (!btn) return;
    const productId = btn.dataset.productId;
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const result = addToCart(product.id, 1, product.stock);
    if (result.ok) {
      showToast(`Added "${product.title}" to cart.`);
    } else {
      showToast(result.reason || 'Unable to add item.', 'danger');
    }
  });
}

async function initHomePage() {
  const featuredGrid = document.getElementById('featured-products-grid');
  const newArrivalsGrid = document.getElementById('new-arrivals-grid');
  if (!featuredGrid && !newArrivalsGrid) return;

  try {
    const products = await fetchCatalog();

    if (featuredGrid) {
      const featured = products.filter((p) => p.featured).slice(0, 4);
      featuredGrid.innerHTML = featured.map((p) => createProductCardHtml(p, { imgHeight: 200 })).join('');
      attachAddToCartHandlers(featuredGrid, products);
    }

    if (newArrivalsGrid) {
      const arrivals = products.filter((p) => p.isNew).slice(0, 4);
      newArrivalsGrid.innerHTML = arrivals
        .map((p) => createProductCardHtml(p, { showNewBadge: true, imgHeight: 200 }))
        .join('');
      attachAddToCartHandlers(newArrivalsGrid, products);
    }
  } catch (err) {
    console.error(err);
  }
}

function debounce(fn, delayMs = 250) {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delayMs);
  };
}

async function initCatalogPage() {
  const grid = document.getElementById('catalog-products-grid');
  if (!grid) return;

  const countLabel = document.getElementById('catalog-count');
  const searchDesktop = document.getElementById('searchDesktop');
  const searchMobile = document.getElementById('searchMobile');
  const sortDesktop = document.getElementById('sortDesktop');
  const sortMobile = document.getElementById('sortMobile');

  const desktopCats = [
    { el: document.getElementById('catElec'), value: 'Electronics' },
    { el: document.getElementById('catFash'), value: 'Fashion' },
    { el: document.getElementById('catHome'), value: 'Home' },
    { el: document.getElementById('catAcc'), value: 'Accessories' },
  ];
  const catAllDesktop = document.getElementById('catAll');

  const mobileCats = [
    { el: document.getElementById('catElecM'), value: 'Electronics' },
    { el: document.getElementById('catFashM'), value: 'Fashion' },
    { el: document.getElementById('catHomeM'), value: 'Home' },
    { el: document.getElementById('catAccM'), value: 'Accessories' },
  ];
  const catAllMobile = document.getElementById('catAllM');

  const state = {
    search: '',
    categories: new Set(),
    sort: 'default',
  };

  let products = [];
  try {
    products = await fetchCatalog();
  } catch (err) {
    grid.innerHTML = '<div class="col-12"><div class="alert alert-danger">Failed to load catalog. Please refresh.</div></div>';
    console.error(err);
    return;
  }

  function render() {
    const query = state.search.trim().toLowerCase();
    let filtered = products.filter((p) => {
      const matchesCategory = state.categories.size === 0 || state.categories.has(p.category);
      const matchesSearch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    if (state.sort === 'price_asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price_desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else if (state.sort === 'rating') {
      filtered = [...filtered].sort((a, b) => b.rating - a.rating);
    }

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${products.length} products`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="card p-5 text-center border shadow-sm">
            <h2 class="h5 fw-bold text-dark mb-2">No products found</h2>
            <p class="text-muted small mb-3">Try adjusting your search keywords or clearing category filters.</p>
            <div>
              <button type="button" class="btn btn-outline-primary btn-sm" id="clearCatalogFiltersBtn">Reset Filters</button>
            </div>
          </div>
        </div>
      `;
      const clearBtn = document.getElementById('clearCatalogFiltersBtn');
      if (clearBtn) clearBtn.addEventListener('click', resetFilters);
      return;
    }

    grid.innerHTML = filtered.map((p) => createProductCardHtml(p, { showNewBadge: true })).join('');
  }

  function syncFilterInputs() {
    if (searchDesktop && searchDesktop.value !== state.search) searchDesktop.value = state.search;
    if (searchMobile && searchMobile.value !== state.search) searchMobile.value = state.search;
    if (sortDesktop) sortDesktop.value = state.sort;
    if (sortMobile) sortMobile.value = state.sort;

    const allChecked = state.categories.size === 0;
    if (catAllDesktop) catAllDesktop.checked = allChecked;
    if (catAllMobile) catAllMobile.checked = allChecked;

    desktopCats.forEach(({ el, value }) => {
      if (el) el.checked = state.categories.has(value);
    });
    mobileCats.forEach(({ el, value }) => {
      if (el) el.checked = state.categories.has(value);
    });
  }

  function resetFilters() {
    state.search = '';
    state.categories.clear();
    state.sort = 'default';
    syncFilterInputs();
    render();
  }

  const debouncedSearch = debounce((value) => {
    state.search = value;
    syncFilterInputs();
    render();
  }, 250);

  [searchDesktop, searchMobile].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', (e) => debouncedSearch(e.target.value));
  });

  [sortDesktop, sortMobile].forEach((select) => {
    if (!select) return;
    select.addEventListener('change', (e) => {
      state.sort = e.target.value;
      syncFilterInputs();
      render();
    });
  });

  [catAllDesktop, catAllMobile].forEach((allBox) => {
    if (!allBox) return;
    allBox.addEventListener('change', () => {
      state.categories.clear();
      syncFilterInputs();
      render();
    });
  });

  [...desktopCats, ...mobileCats].forEach(({ el, value }) => {
    if (!el) return;
    el.addEventListener('change', () => {
      if (el.checked) {
        state.categories.add(value);
      } else {
        state.categories.delete(value);
      }
      syncFilterInputs();
      render();
    });
  });

  document.querySelectorAll('#catalogFilterDesktopForm, #catalogFilterMobileForm').forEach((form) => {
    form.addEventListener('reset', (e) => {
      e.preventDefault();
      resetFilters();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
  });

  attachAddToCartHandlers(grid, products);
  render();
}

async function initProductDetailPage() {
  const wrapper = document.getElementById('product-detail-wrapper');
  const notFoundEl = document.getElementById('product-not-found');
  if (!wrapper) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  let products = [];
  try {
    products = await fetchCatalog();
  } catch (err) {
    console.error(err);
    return;
  }

  const product = products.find((p) => p.id === productId);
  if (!product) {
    wrapper.classList.add('d-none');
    if (notFoundEl) notFoundEl.classList.remove('d-none');
    return;
  }

  document.title = `${product.title} - Shopsmart`;

  const breadcrumbCat = document.getElementById('detail-breadcrumb-category');
  const breadcrumbTitle = document.getElementById('detail-breadcrumb-title');
  const mainImage = document.getElementById('mainImage');
  const categoryBadge = document.getElementById('detail-category');
  const titleEl = document.getElementById('detail-title');
  const ratingEl = document.getElementById('detail-rating');
  const stockBadge = document.getElementById('detail-stock');
  const priceEl = document.getElementById('detail-price');
  const descEl = document.getElementById('detail-description');
  const specsBody = document.getElementById('detail-specs-body');
  const qtyInput = document.getElementById('quantitySelect');
  const decBtn = document.getElementById('qty-decrease');
  const incBtn = document.getElementById('qty-increase');
  const addCartBtn = document.getElementById('detail-add-to-cart');
  const buyNowBtn = document.getElementById('detail-buy-now');

  if (breadcrumbCat) breadcrumbCat.textContent = product.category;
  if (breadcrumbTitle) breadcrumbTitle.textContent = product.title;
  if (mainImage) {
    mainImage.src = product.imageUrl;
    mainImage.alt = product.title;
  }
  if (categoryBadge) {
    categoryBadge.className = `badge ${getCategoryBadgeClass(product.category)} mb-2`;
    categoryBadge.textContent = product.category;
  }
  if (titleEl) titleEl.textContent = product.title;
  if (ratingEl) ratingEl.textContent = Number(product.rating).toFixed(1);
  if (priceEl) priceEl.textContent = formatPrice(product.price);
  if (descEl) descEl.textContent = product.description;

  const outOfStock = product.stock <= 0;
  const maxQty = Math.min(product.stock, 10);

  if (stockBadge) {
    if (outOfStock) {
      stockBadge.className = 'badge bg-secondary ms-2';
      stockBadge.textContent = 'Out of Stock';
    } else {
      stockBadge.className = 'badge bg-success-subtle text-success ms-2';
      stockBadge.textContent = `In Stock (${product.stock} available)`;
    }
  }

  if (specsBody && product.specs) {
    specsBody.innerHTML = Object.entries(product.specs)
      .map(
        ([k, v]) => `
        <tr>
          <th scope="row" class="w-35 bg-light">${escapeHtml(k)}</th>
          <td>${escapeHtml(v)}</td>
        </tr>
      `
      )
      .join('');
  }

  // Thumbnails: first thumbnail uses product image; clicking any swaps main image
  const thumbnails = document.querySelectorAll('.gallery-thumbnail');
  if (thumbnails.length > 0) {
    thumbnails[0].src = product.imageUrl;
    thumbnails[0].alt = `${product.title} View 1`;
    thumbnails.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        thumbnails.forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
        if (mainImage) mainImage.src = thumb.src;
      });
    });
  }

  function getQty() {
    const val = parseInt(qtyInput?.value || '1', 10);
    if (Number.isNaN(val) || val < 1) return 1;
    return Math.min(maxQty || 1, val);
  }

  function setQty(next) {
    if (!qtyInput) return;
    const clamped = Math.max(1, Math.min(maxQty || 1, next));
    qtyInput.value = String(clamped);
  }

  if (outOfStock) {
    if (qtyInput) qtyInput.disabled = true;
    if (decBtn) decBtn.disabled = true;
    if (incBtn) incBtn.disabled = true;
    if (addCartBtn) {
      addCartBtn.disabled = true;
      addCartBtn.textContent = 'Out of Stock';
    }
    if (buyNowBtn) {
      buyNowBtn.classList.add('disabled');
      buyNowBtn.setAttribute('aria-disabled', 'true');
      buyNowBtn.href = '#';
    }
  } else {
    if (qtyInput) qtyInput.max = String(maxQty);
    if (decBtn) decBtn.addEventListener('click', () => setQty(getQty() - 1));
    if (incBtn) incBtn.addEventListener('click', () => setQty(getQty() + 1));
    if (qtyInput) qtyInput.addEventListener('change', () => setQty(getQty()));

    if (addCartBtn) {
      addCartBtn.addEventListener('click', () => {
        const qty = getQty();
        const result = addToCart(product.id, qty, product.stock);
        if (result.ok) {
          showToast(`Added ${qty} × "${product.title}" to cart.`);
        }
      });
    }

    if (buyNowBtn) {
      buyNowBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const qty = getQty();
        window.location.href = `checkout.html?source=buy&id=${encodeURIComponent(product.id)}&qty=${qty}`;
      });
    }
  }
}

initHomePage();
initCatalogPage();
initProductDetailPage();
