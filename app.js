/* ==========================================================================
   AURVEL (aurvel.art) — Interactive Storefront Engine
   US & EU Multi-Currency (USD / EUR / GBP), Filtering, Search, PDP Variants,
   Cart Drawer, Promo Codes (AURVEL10), Wishlist & Express Checkout
   ========================================================================== */

const state = {
  currency: localStorage.getItem('aurvel_currency') || 'USD',
  category: 'all',
  water: 'all',
  priceRange: 'all',
  sort: 'featured',
  search: '',
  cart: JSON.parse(localStorage.getItem('aurvel_cart_v2') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('aurvel_wish_v2') || '[]'),
  promoCode: localStorage.getItem('aurvel_promo') || '',
  activePdpId: null,
  activeVariantIdx: 0,
  activeAddonIds: [],
  activeCustomNote: ''
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function getCurrency() {
  return STORE_CONFIG.currencies[state.currency] || STORE_CONFIG.currencies.USD;
}

function fmtPrice(usdAmount) {
  const cur = getCurrency();
  const converted = Number(usdAmount) * cur.rate;
  return `${cur.symbol}${converted.toFixed(2)}`;
}

function fmtWhole(usdAmount) {
  const cur = getCurrency();
  return `${cur.symbol}${Math.round(Number(usdAmount) * cur.rate)}`;
}

function persist() {
  localStorage.setItem('aurvel_currency', state.currency);
  localStorage.setItem('aurvel_cart_v2', JSON.stringify(state.cart));
  localStorage.setItem('aurvel_wish_v2', JSON.stringify(state.wishlist));
  localStorage.setItem('aurvel_promo', state.promoCode);
}

let toastTimer;
function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function syncCurrencyUI() {
  $('#currencySelect').value = state.currency;
  $('#utilThreshold').textContent = fmtWhole(STORE_CONFIG.freeShippingThresholdUSD);
  renderCustomBuildTiers();
  renderProducts();
  renderRigs();
  renderCart();
  renderWishlist();
  if (state.activePdpId && $('#pdpModal').classList.contains('open')) {
    renderPdp(state.activePdpId, state.activeVariantIdx);
  }
}

function renderCustomBuildTiers() {
  const sel = $('#cbTier');
  if (!sel || typeof CUSTOM_BUILD_TIERS === 'undefined') return;
  const prev = sel.value;
  sel.innerHTML = CUSTOM_BUILD_TIERS.map((tier) => {
    const baseName = tier.label.replace(/\s*\(\$\d+\)/, '');
    return `<option value="${tier.id}">${baseName} — ${fmtPrice(tier.price)}</option>`;
  }).join('');
  if (prev) sel.value = prev;
  updateCustomSubmitLabel();
}

function updateCustomSubmitLabel() {
  const sel = $('#cbTier');
  const btn = $('#cbSubmitBtn');
  if (!sel || !btn || typeof CUSTOM_BUILD_TIERS === 'undefined') return;
  const tier = CUSTOM_BUILD_TIERS.find((t) => t.id === sel.value) || CUSTOM_BUILD_TIERS[0];
  btn.textContent = `Add Custom Build to Bag — ${fmtPrice(tier.price)}`;
}

// Filtering & Sorting
function getFilteredProducts() {
  let list = PRODUCTS.filter((p) => {
    if (state.category !== 'all' && p.category !== state.category) return false;
    if (state.water !== 'all') {
      if (state.water === 'saltwater' && p.water === 'freshwater') return false;
      if (state.water === 'freshwater' && p.water === 'saltwater') return false;
    }
    if (state.priceRange === '90-200' && (p.price < 90 || p.price > 200)) return false;
    if (state.priceRange === '200-300' && (p.price < 200 || p.price > 300)) return false;
    if (state.priceRange === '300-550' && (p.price < 300 || p.price > 550)) return false;

    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      const hay = `${p.name} ${p.series} ${p.tagline} ${p.category} ${p.sku}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);

  return list;
}

function renderCategoryTabs() {
  const wrap = $('#categoryTabs');
  wrap.innerHTML = CATEGORIES.map((c) => {
    const active = state.category === c.id ? 'active' : '';
    return `<button class="pill-btn ${active}" type="button" data-cat="${c.id}">${c.label}</button>`;
  }).join('');

  wrap.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderCategoryTabs();
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = $('#productGrid');
  const filtered = getFilteredProducts();
  $('#catalogCount').textContent = `Showing ${filtered.length} of ${PRODUCTS.length} items`;

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching gear found</h3>
        <p>Try widening your price bracket or clearing active filters.</p>
        <button class="btn btn-navy" type="button" id="emptyResetBtn">Reset Filters</button>
      </div>
    `;
    $('#emptyResetBtn').addEventListener('click', resetFilters);
    return;
  }

  grid.innerHTML = filtered.map((p) => {
    const wished = state.wishlist.includes(p.id);
    const isSale = Boolean(p.compareAt);
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="card-stage" data-open-pdp="${p.id}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" class="${p.whiteBg ? 'img-white-bg' : ''}" />
          ${p.badge ? `<span class="card-badge ${isSale ? 'sale' : ''}">${p.badge}</span>` : ''}
          <button class="card-wish-btn ${wished ? 'active' : ''}" type="button" data-toggle-wish="${p.id}" aria-label="Save item">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </button>
        </div>
        <div class="card-body">
          <div class="card-brand">AURVEL · ${p.series}</div>
          <h3 class="card-title" data-open-pdp="${p.id}">${p.name}</h3>
          <p class="card-tagline">${p.tagline}</p>
          <div class="card-footer">
            <div class="price-block">
              <span class="price-current">${fmtPrice(p.price)}</span>
              ${p.compareAt ? `<span class="price-compare">${fmtPrice(p.compareAt)}</span>` : ''}
            </div>
            <button class="card-add-btn" type="button" data-quick-add="${p.id}">Add to Bag</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-open-pdp]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-toggle-wish]')) return;
      openPdp(el.dataset.openPdp);
    });
  });

  grid.querySelectorAll('[data-toggle-wish]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWishlist(btn.dataset.toggleWish);
    });
  });

  grid.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRODUCTS.find((item) => item.id === btn.dataset.quickAdd);
      if (p) {
        addToCart(p.id, 0, 1, []);
        openDrawer('cartDrawer');
      }
    });
  });
}

function renderRigs() {
  const wrap = $('#rigsGrid');
  wrap.innerHTML = CURATED_RIGS.map((rig) => {
    const items = rig.productIds.map((id) => PRODUCTS.find((p) => p.id === id));
    const regularSum = items.reduce((s, p) => s + p.price, 0);
    const bundlePrice = regularSum - rig.bundleDiscount;

    return `
      <div class="rig-card">
        <div class="rig-head">
          <div>
            <h3 class="rig-title">${rig.title}</h3>
            <p class="rig-sub">${rig.subtitle}</p>
          </div>
          <span class="rig-save-tag">Save ${fmtWhole(rig.bundleDiscount)}</span>
        </div>
        <div class="rig-items">
          <div class="rig-item" data-open-pdp="${items[0].id}">
            <img src="${items[0].image}" alt="${items[0].name}" class="${items[0].whiteBg ? 'img-white-bg' : ''}" />
            <div>
              <div class="rig-item-name">${items[0].name}</div>
              <div class="rig-item-price">${fmtPrice(items[0].price)}</div>
            </div>
          </div>
          <div class="rig-plus" aria-hidden="true">+</div>
          <div class="rig-item" data-open-pdp="${items[1].id}">
            <img src="${items[1].image}" alt="${items[1].name}" class="${items[1].whiteBg ? 'img-white-bg' : ''}" />
            <div>
              <div class="rig-item-name">${items[1].name}</div>
              <div class="rig-item-price">${fmtPrice(items[1].price)}</div>
            </div>
          </div>
        </div>
        <div class="rig-footer">
          <div class="price-block">
            <span class="price-current" style="font-size:1.28rem;">${fmtPrice(bundlePrice)}</span>
            <span class="price-compare">${fmtPrice(regularSum)}</span>
          </div>
          <button class="btn btn-navy" type="button" data-add-rig="${rig.id}">Add Complete Kit</button>
        </div>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('[data-open-pdp]').forEach((el) => {
    el.addEventListener('click', () => openPdp(el.dataset.openPdp));
  });

  wrap.querySelectorAll('[data-add-rig]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rig = CURATED_RIGS.find((r) => r.id === btn.dataset.addRig);
      if (!rig) return;
      rig.productIds.forEach((id) => addToCart(id, 0, 1));
      showToast(`Added complete kit: ${rig.title}`);
      openDrawer('cartDrawer');
    });
  });
}

// Product Detail Modal
function openPdp(productId) {
  state.activePdpId = productId;
  state.activeVariantIdx = 0;
  state.activeAddonIds = [];
  state.activeCustomNote = '';
  renderPdp(productId, 0);
  openModal('pdpModal');
}

function renderPdp(productId, variantIdx) {
  const p = PRODUCTS.find((item) => item.id === productId);
  if (!p) return;
  const variant = p.variants[variantIdx] || p.variants[0];
  const selectedAddons = RIGGING_ADDONS.filter((a) => state.activeAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
  const unitPrice = p.price + (variant ? variant.priceDelta : 0) + addonsTotal;

  $('#pdpHeaderBrand').textContent = `AURVEL · ${p.series} · ${p.sku}`;
  $('#pdpContent').innerHTML = `
    <div class="pdp-grid">
      <div class="pdp-image-box">
        <img src="${p.image}" alt="${p.name}" class="${p.whiteBg ? 'img-white-bg' : ''}" />
      </div>
      <div>
        <div class="pdp-sku-row">
          <span>SKU: ${p.sku}</span>
          <span class="stock-pill">In Stock · Ships US &amp; EU</span>
        </div>
        <h2 id="pdpTitle" class="pdp-title">${p.name}</h2>
        <div class="pdp-rating">
          <span style="color:var(--accent);">★</span>
          <span>${p.rating.toFixed(1)}</span>
          <span style="color:var(--ink-muted);">(${p.reviews} verified reviews)</span>
        </div>
        <div class="pdp-price-row">
          <span class="pdp-price">${fmtPrice(unitPrice)}</span>
          ${p.compareAt ? `<span class="price-compare" style="font-size:1rem;">${fmtPrice(p.compareAt + (variant ? variant.priceDelta : 0) + addonsTotal)}</span>` : ''}
        </div>
        <p class="pdp-desc">${p.desc}</p>

        <div class="variant-section">
          <span class="variant-label">1. Select Size / Specification</span>
          <div class="variant-options">
            ${p.variants.map((v, i) => `
              <button type="button" class="variant-btn ${i === variantIdx ? 'active' : ''}" data-var-idx="${i}">
                ${v.label}${v.priceDelta > 0 ? ` (+${fmtWhole(v.priceDelta)})` : v.priceDelta < 0 ? ` (-${fmtWhole(Math.abs(v.priceDelta))})` : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="variant-section">
          <span class="variant-label">2. Optional Rigging &amp; Accessory Add-Ons</span>
          <div class="addons-list">
            ${RIGGING_ADDONS.map((a) => {
              const checked = state.activeAddonIds.includes(a.id);
              return `
                <label class="addon-row ${checked ? 'active' : ''}">
                  <span class="addon-row-left">
                    <input type="checkbox" data-addon-id="${a.id}" ${checked ? 'checked' : ''} />
                    <span>${a.label}</span>
                  </span>
                  <span class="mono" style="color:var(--ink-secondary);font-size:0.8rem;">+${fmtWhole(a.price)}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <div class="variant-section">
          <span class="variant-label">3. Custom Request / Rigging Notes (Optional)</span>
          <textarea id="pdpCustomNote" class="custom-note-input" placeholder="Optional: custom rod length, left/right retrieve, braided line lb, or special request...">${state.activeCustomNote}</textarea>
        </div>

        <div class="pdp-actions">
          <button id="pdpAddBtn" class="btn btn-navy" type="button">Add to Bag — ${fmtPrice(unitPrice)}</button>
          <button id="pdpBuyBtn" class="btn btn-primary" type="button">Buy Now</button>
        </div>

        <div>
          <span class="variant-label">Technical Specifications</span>
          <table class="specs-table">
            ${p.specs.map((s) => `
              <tr>
                <th>${s.key}</th>
                <td>${s.val}</td>
              </tr>
            `).join('')}
          </table>
        </div>

        <div class="inbox-list">
          <span class="variant-label">What's in the Box</span>
          <ul>
            ${p.inBox.map((line) => `<li>${line}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  `;

  $('#pdpContent').querySelectorAll('[data-var-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeVariantIdx = Number(btn.dataset.varIdx);
      renderPdp(productId, state.activeVariantIdx);
    });
  });

  $('#pdpContent').querySelectorAll('[data-addon-id]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.addonId;
      if (cb.checked) {
        if (!state.activeAddonIds.includes(id)) state.activeAddonIds.push(id);
      } else {
        state.activeAddonIds = state.activeAddonIds.filter((x) => x !== id);
      }
      renderPdp(productId, state.activeVariantIdx);
    });
  });

  const noteEl = $('#pdpCustomNote');
  if (noteEl) {
    noteEl.addEventListener('input', () => {
      state.activeCustomNote = noteEl.value;
    });
  }

  $('#pdpAddBtn').addEventListener('click', () => {
    addToCart(p.id, state.activeVariantIdx, 1, [...state.activeAddonIds], state.activeCustomNote.trim());
    closeAllOverlays();
    openDrawer('cartDrawer');
  });

  $('#pdpBuyBtn').addEventListener('click', () => {
    addToCart(p.id, state.activeVariantIdx, 1, [...state.activeAddonIds], state.activeCustomNote.trim());
    closeAllOverlays();
    openCheckout();
  });
}

// Cart Management
function addToCart(productId, variantIdx = 0, qty = 1, addonIds = [], customNote = '') {
  const p = PRODUCTS.find((item) => item.id === productId);
  if (!p) return;
  const variant = p.variants[variantIdx] || p.variants[0];
  const addons = RIGGING_ADDONS.filter((a) => addonIds.includes(a.id));
  const addonsTotal = addons.reduce((s, a) => s + a.price, 0);
  const addonSummary = addons.length ? ` + ${addons.map((a) => a.label.split(' ')[0] + ' ' + (a.label.split(' ')[1] || '')).join(', ')}` : '';
  const noteSuffix = customNote ? ` · Note: ${customNote.slice(0, 60)}` : '';
  const sortedIds = [...addonIds].sort().join(',');
  const key = `${productId}__${variant.label}__${sortedIds}__${customNote.slice(0, 40)}`;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      key,
      productId,
      customTitle: null,
      customImage: null,
      variantLabel: `${variant.label}${addonSummary}${noteSuffix}`,
      unitPrice: p.price + variant.priceDelta + addonsTotal,
      qty
    });
  }
  persist();
  renderCart();
}

function addCustomBuildToCart(type, water, tier, notes) {
  const cleanNotes = (notes || '').trim();
  const key = `custom__${tier.id}__${type}__${water}__${cleanNotes.slice(0, 40)}`;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key,
      productId: null,
      customTitle: `AURVEL Custom Build — ${type}`,
      customImage: 'assets/editorial-deck.jpg',
      variantLabel: `${water}${cleanNotes ? ` · Spec: ${cleanNotes.slice(0, 70)}` : ' · Standard Custom Spec'}`,
      unitPrice: tier.price,
      qty: 1
    });
  }
  persist();
  renderCart();
}

function updateCartQty(key, delta) {
  const item = state.cart.find((c) => c.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((c) => c.key !== key);
  }
  persist();
  renderCart();
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const promo = STORE_CONFIG.promoCodes[state.promoCode];
  const discount = promo ? subtotal * promo.discountRate : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= STORE_CONFIG.freeShippingThresholdUSD ? 0 : STORE_CONFIG.standardShippingUSD;
  const total = afterDiscount + shipping;
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  return { subtotal, discount, shipping, total, count, promo };
}

function renderCart() {
  const totals = getCartTotals();
  $('#cartBadge').textContent = totals.count;
  $('#cartDrawerTitle').textContent = `Your Bag (${totals.count})`;

  const pct = Math.min(100, (totals.subtotal / STORE_CONFIG.freeShippingThresholdUSD) * 100);
  const rem = Math.max(0, STORE_CONFIG.freeShippingThresholdUSD - totals.subtotal);
  $('#shippingBar').innerHTML = `
    <div>${totals.subtotal >= STORE_CONFIG.freeShippingThresholdUSD ? `<strong style="color:var(--kelp);">Unlocked: Free US &amp; EU Express Shipping</strong>` : `Add ${fmtPrice(rem)} more for Free US &amp; EU Express Shipping`}</div>
    <div class="shipping-track"><div class="shipping-fill" style="width:${pct}%;"></div></div>
  `;

  if (!state.cart.length) {
    $('#cartBody').innerHTML = `
      <div style="text-align:center;padding:56px 16px;">
        <h3 style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:8px;">Your bag is empty</h3>
        <p style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:20px;">Explore field-tested reels, carbon rods, and sonar units.</p>
        <button id="cartShopBtn" class="btn btn-navy" type="button">Shop Collection</button>
      </div>
    `;
    $('#cartShopBtn').addEventListener('click', closeAllOverlays);
    $('#cartFooter').innerHTML = '';
    return;
  }

  $('#cartBody').innerHTML = state.cart.map((item) => {
    const p = item.productId ? PRODUCTS.find((x) => x.id === item.productId) : null;
    const itemName = p ? p.name : item.customTitle;
    const itemImg = p ? p.image : (item.customImage || 'assets/editorial-deck.jpg');
    const whiteBgClass = p && p.whiteBg ? 'img-white-bg' : '';
    if (!itemName) return '';
    return `
      <div class="cart-item">
        <img src="${itemImg}" alt="${itemName}" class="${whiteBgClass}" />
        <div>
          <div class="cart-item-title">${itemName}</div>
          <div class="cart-item-variant">${item.variantLabel}</div>
          <div class="cart-item-row">
            <div class="qty-stepper">
              <button class="qty-btn" type="button" data-qty-dec="${item.key}">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" type="button" data-qty-inc="${item.key}">+</button>
            </div>
            <span class="mono" style="font-weight:600;font-size:0.92rem;">${fmtPrice(item.unitPrice * item.qty)}</span>
          </div>
          <div style="margin-top:6px;">
            <button class="remove-link" type="button" data-qty-rem="${item.key}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  $('#cartBody').querySelectorAll('[data-qty-dec]').forEach((b) => b.addEventListener('click', () => updateCartQty(b.dataset.qtyDec, -1)));
  $('#cartBody').querySelectorAll('[data-qty-inc]').forEach((b) => b.addEventListener('click', () => updateCartQty(b.dataset.qtyInc, 1)));
  $('#cartBody').querySelectorAll('[data-qty-rem]').forEach((b) => b.addEventListener('click', () => updateCartQty(b.dataset.qtyRem, -999)));

  $('#cartFooter').innerHTML = `
    <div class="promo-row">
      <input id="promoInput" class="promo-input" type="text" value="${state.promoCode}" placeholder="Promo code (try AURVEL10)" />
      <button id="applyPromoBtn" class="btn btn-outline-dark" style="min-height:40px;padding:0 16px;" type="button">Apply</button>
    </div>
    <div class="summary-line">
      <span>Subtotal</span>
      <span class="mono">${fmtPrice(totals.subtotal)}</span>
    </div>
    ${totals.discount > 0 ? `
      <div class="summary-line" style="color:var(--kelp);">
        <span>Discount (${state.promoCode})</span>
        <span class="mono">-${fmtPrice(totals.discount)}</span>
      </div>
    ` : ''}
    <div class="summary-line">
      <span>Shipping</span>
      <span class="mono">${totals.shipping === 0 ? 'FREE' : fmtPrice(totals.shipping)}</span>
    </div>
    <div class="summary-line total">
      <span>Total (${state.currency})</span>
      <span class="mono">${fmtPrice(totals.total)}</span>
    </div>
    <button id="proceedCheckoutBtn" class="btn btn-primary" style="width:100%;" type="button">Proceed to Checkout</button>
  `;

  $('#applyPromoBtn').addEventListener('click', () => {
    const code = $('#promoInput').value.trim().toUpperCase();
    if (!code) {
      state.promoCode = '';
      persist();
      renderCart();
      return;
    }
    if (STORE_CONFIG.promoCodes[code]) {
      state.promoCode = code;
      persist();
      renderCart();
      showToast(`Promo code ${code} applied`);
    } else {
      showToast('Invalid code. Try AURVEL10 or WELCOME15');
    }
  });

  $('#proceedCheckoutBtn').addEventListener('click', () => {
    closeAllOverlays();
    openCheckout();
  });
}

// Wishlist Management
function toggleWishlist(productId) {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
  } else {
    state.wishlist.push(productId);
  }
  persist();
  renderProducts();
  renderWishlist();
}

function renderWishlist() {
  const badge = $('#wishBadge');
  badge.textContent = state.wishlist.length;
  badge.style.display = state.wishlist.length ? 'inline-flex' : 'none';

  const body = $('#wishBody');
  if (!state.wishlist.length) {
    body.innerHTML = `<p style="text-align:center;padding:48px 16px;color:var(--ink-secondary);font-size:0.92rem;">No saved items yet. Tap the heart on any product to save it for later.</p>`;
    return;
  }

  body.innerHTML = state.wishlist.map((id) => {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}" class="${p.whiteBg ? 'img-white-bg' : ''}" style="cursor:pointer;" data-wish-pdp="${p.id}" />
        <div>
          <div class="cart-item-title" style="cursor:pointer;" data-wish-pdp="${p.id}">${p.name}</div>
          <div class="mono" style="font-size:0.9rem;font-weight:600;margin:6px 0 10px;">${fmtPrice(p.price)}</div>
          <div class="cart-item-row">
            <button class="card-add-btn" style="height:34px;padding:0 12px;font-size:0.8rem;" type="button" data-wish-add="${p.id}">Add to Bag</button>
            <button class="remove-link" type="button" data-wish-del="${p.id}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  body.querySelectorAll('[data-wish-pdp]').forEach((el) => el.addEventListener('click', () => {
    closeAllOverlays();
    openPdp(el.dataset.wishPdp);
  }));
  body.querySelectorAll('[data-wish-add]').forEach((b) => b.addEventListener('click', () => {
    addToCart(b.dataset.wishAdd, 0, 1);
    closeAllOverlays();
    openDrawer('cartDrawer');
  }));
  body.querySelectorAll('[data-wish-del]').forEach((b) => b.addEventListener('click', () => toggleWishlist(b.dataset.wishDel)));
}

// Order Request & Official PayPal Invoice Checkout
function openCheckout() {
  const totals = getCartTotals();
  if (!state.cart.length) {
    openDrawer('cartDrawer');
    return;
  }

  const billingEmail = STORE_CONFIG.invoiceEmail || STORE_CONFIG.email;
  const paypalLinkHtml = STORE_CONFIG.paypalMeUrl
    ? `<a href="${STORE_CONFIG.paypalMeUrl}/${(totals.total * getCurrency().rate).toFixed(2)}${state.currency}" target="_blank" rel="noopener" class="btn btn-navy" style="width:100%;margin-top:10px;">Pay Directly via Official PayPal</a>`
    : '';

  $('#checkoutContent').innerHTML = `
    <div class="checkout-notice" style="background:var(--bg-surface);border-color:var(--border-hairline);color:var(--ink-secondary);">
      <strong>Official PayPal Invoice Checkout</strong> — Submit your shipping details below and our billing team will email an official PayPal payment invoice from <strong>${billingEmail}</strong> within 24 hours.
    </div>
    <form id="checkoutForm" class="checkout-grid">
      <div>
        <h3 class="form-section-title">Shipping Address (US &amp; Europe)</h3>
        <div class="form-grid">
          <div class="form-field">
            <label>Full Name</label>
            <input type="text" required placeholder="Alex Morgan" />
          </div>
          <div class="form-field">
            <label>Email (for Invoice &amp; Tracking)</label>
            <input type="email" required placeholder="you@domain.com" />
          </div>
          <div class="form-field full">
            <label>Country / Region</label>
            <select>
              <option>United States</option>
              <option>United Kingdom</option>
              <option>Germany</option>
              <option>France</option>
              <option>Netherlands</option>
              <option>Sweden</option>
              <option>Canada</option>
            </select>
          </div>
          <div class="form-field full">
            <label>Street Address</label>
            <input type="text" required placeholder="Street address, apartment or suite" />
          </div>
          <div class="form-field">
            <label>City</label>
            <input type="text" required placeholder="City / State" />
          </div>
          <div class="form-field">
            <label>Postal / ZIP Code</label>
            <input type="text" required placeholder="Postal / ZIP Code" />
          </div>
          <div class="form-field full">
            <label>Preferred Payment Method</label>
            <select>
              <option>Official PayPal Invoice (PayPal Balance / Visa / Mastercard)</option>
              <option>Bank Wire / SEPA Transfer (EU Orders)</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <div class="checkout-summary-card">
          <h3 class="form-section-title">Order Summary</h3>
          <div style="display:grid;gap:12px;margin-bottom:18px;">
            ${state.cart.map((item) => {
              const p = item.productId ? PRODUCTS.find((x) => x.id === item.productId) : null;
              const name = p ? p.name : item.customTitle;
              return `
                <div style="display:flex;justify-content:space-between;gap:12px;font-size:0.86rem;">
                  <span>${name} <span class="mono" style="color:var(--ink-muted);">×${item.qty}</span></span>
                  <span class="mono">${fmtPrice(item.unitPrice * item.qty)}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="summary-line">
            <span>Subtotal</span>
            <span class="mono">${fmtPrice(totals.subtotal)}</span>
          </div>
          ${totals.discount > 0 ? `
            <div class="summary-line" style="color:var(--kelp);">
              <span>Discount (${state.promoCode})</span>
              <span class="mono">-${fmtPrice(totals.discount)}</span>
            </div>
          ` : ''}
          <div class="summary-line">
            <span>Shipping</span>
            <span class="mono">${totals.shipping === 0 ? 'FREE' : fmtPrice(totals.shipping)}</span>
          </div>
          <div class="summary-line total">
            <span>Total (${state.currency})</span>
            <span class="mono">${fmtPrice(totals.total)}</span>
          </div>
          <button class="btn btn-primary" style="width:100%;" type="submit">Request Official PayPal Invoice — ${fmtPrice(totals.total)}</button>
          ${paypalLinkHtml}
        </div>
      </div>
    </form>
  `;

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const orderNum = `AUR-${Math.floor(100000 + Math.random() * 900000)}`;
    const paidAmount = fmtPrice(totals.total);
    state.cart = [];
    state.promoCode = '';
    persist();
    renderCart();

    $('#checkoutContent').innerHTML = `
      <div class="order-success-box">
        <div class="success-check" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </div>
        <h3 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:8px;">Invoice Request Received</h3>
        <p class="mono" style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:14px;">Reference #${orderNum} · ${paidAmount} (${state.currency})</p>
        <p style="font-size:0.94rem;color:var(--ink-secondary);margin-bottom:26px;">Thank you for ordering from <strong>aurvel.art</strong>. We will send your official PayPal payment invoice from <strong>${billingEmail}</strong> within 24 hours.</p>
        <button id="orderDoneBtn" class="btn btn-navy" type="button">Continue Shopping</button>
      </div>
    `;
    $('#orderDoneBtn').addEventListener('click', closeAllOverlays);
  });

  openModal('checkoutModal');
}

// Overlay & Drawer Controls
function openDrawer(id) {
  closeAllOverlays();
  $('#overlay').classList.add('open');
  $(`#${id}`).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openModal(id) {
  closeAllOverlays();
  $('#overlay').classList.add('open');
  $(`#${id}`).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAllOverlays() {
  $('#overlay').classList.remove('open');
  $$('.drawer, .modal').forEach((el) => el.classList.remove('open'));
  document.body.style.overflow = '';
}

function resetFilters() {
  state.category = 'all';
  state.water = 'all';
  state.priceRange = 'all';
  state.sort = 'featured';
  state.search = '';

  $('#waterSelect').value = 'all';
  $('#priceSelect').value = 'all';
  $('#sortSelect').value = 'featured';
  $('#searchInput').value = '';

  renderCategoryTabs();
  renderProducts();
}

function init() {
  $('#currencySelect').addEventListener('change', (e) => {
    state.currency = e.target.value;
    persist();
    syncCurrencyUI();
    showToast(`Currency updated to ${state.currency}`);
  });

  $('#searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  $('#waterSelect').addEventListener('change', (e) => {
    state.water = e.target.value;
    renderProducts();
  });

  $('#priceSelect').addEventListener('change', (e) => {
    state.priceRange = e.target.value;
    renderProducts();
  });

  $('#sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  $('#resetFiltersBtn').addEventListener('click', resetFilters);

  $$('[data-nav-cat], [data-footer-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      const cat = link.dataset.navCat || link.dataset.footerCat;
      if (!cat) return;
      state.category = cat;
      renderCategoryTabs();
      renderProducts();
      if (link.tagName === 'BUTTON') {
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  $('#shopSaltwaterBtn').addEventListener('click', () => {
    state.water = 'saltwater';
    $('#waterSelect').value = 'saltwater';
    renderProducts();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  $('#openCartBtn').addEventListener('click', () => openDrawer('cartDrawer'));
  $('#closeCartBtn').addEventListener('click', closeAllOverlays);
  $('#openWishBtn').addEventListener('click', () => openDrawer('wishDrawer'));
  $('#closeWishBtn').addEventListener('click', closeAllOverlays);
  $('#closePdpBtn').addEventListener('click', closeAllOverlays);
  $('#closeCheckoutBtn').addEventListener('click', closeAllOverlays);
  $('#overlay').addEventListener('click', closeAllOverlays);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  $('#newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    $('#newsletterEmail').value = '';
    showToast('Welcome to Aurvel! Use code AURVEL10 at checkout for 10% off.');
  });

  const cbTierEl = $('#cbTier');
  if (cbTierEl) {
    cbTierEl.addEventListener('change', updateCustomSubmitLabel);
  }
  const cbFormEl = $('#customBuildForm');
  if (cbFormEl) {
    cbFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = $('#cbType').value;
      const water = $('#cbWater').value;
      const tier = CUSTOM_BUILD_TIERS.find((t) => t.id === $('#cbTier').value) || CUSTOM_BUILD_TIERS[0];
      const notes = $('#cbNotes').value;
      addCustomBuildToCart(type, water, tier, notes);
      $('#cbNotes').value = '';
      openDrawer('cartDrawer');
    });
  }

  renderCategoryTabs();
  syncCurrencyUI();
}

document.addEventListener('DOMContentLoaded', init);
