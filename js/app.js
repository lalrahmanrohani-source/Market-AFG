/* =========================================================
   Market AFG — js/app.js      (برخه ۱ له ۳)
   اصلي منطق: کټګورۍ · لټون · فلټر · کارتونه · بشپړ اعلان
   ګالري + زوم · واټساپ / زنګ / شیر · ژبې · انیمیشنونه
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Shortcuts & constants ---------- */
  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const t  = (key, vars) => I18N.t(key, vars);
  const SITE = DATA.SITE;
  const USD_RATE = SITE.usdRate || 70;   // د ترتیب/فلټر لپاره اټکلي نرخ (۱ ډالر ≈ ۷۰ افغانۍ)
  const DAY = 86400000;
  const MAX_ZOOM = 5;

  const el = {
    preloader: $('#preloader'), header: $('#header'), nav: $('#nav'), menuToggle: $('#menuToggle'),
    searchForm: $('#searchForm'), searchInput: $('#searchInput'),
    loginBtn: $('#loginBtn'), postAdBtn: $('#postAdBtn'),
    statAds: $('#statAds'), statCats: $('#statCats'),
    catsGrid: $('#categoriesGrid'), footerCats: $('#footerCats'),
    fCat: $('#filterCategory'), fCity: $('#filterCity'), fMin: $('#filterMin'), fMax: $('#filterMax'),
    fSort: $('#filterSort'), fDelivery: $('#filterDelivery'), resetBtn: $('#resetFilters'),
    resultsCount: $('#resultsCount'), chips: $('#activeChips'),
    adsGrid: $('#adsGrid'), empty: $('#emptyState'), emptyReset: $('#emptyReset'),
    loadMoreBtn: $('#loadMoreBtn'), loadMoreWrap: $('.load-more-wrap'),
    adModal: $('#adModal'), adDetail: $('#adDetail'),
    lightbox: $('#lightbox'), lbStage: $('#lbStage'), lbImage: $('#lbImage'), lbCounter: $('#lbCounter'),
    lbClose: $('#lbClose'), lbPrev: $('#lbPrev'), lbNext: $('#lbNext'),
    authModal: $('#authModal'), loginForm: $('#loginForm'), registerForm: $('#registerForm'),
    toast: $('#toast'), backTop: $('#backTop'), year: $('#year')
  };

  /* ---------- 2. State ---------- */
  const state = {
    filters: { q: '', cat: '', city: '', min: '', max: '', sort: 'newest', delivery: false },
    page: 1,
    list: [],
    detailAd: null,
    detailIndex: 0,
    lb: { open: false, images: [], index: 0, scale: 1, tx: 0, ty: 0 }
  };
  const lb = state.lb;

  /* ---------- 3. Utilities ---------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const debounce = (fn, ms) => { let id; return function () { clearTimeout(id); id = setTimeout(fn, ms); }; };
  const isRTL    = () => I18N.dir === 'rtl';
  const pick     = (o) => I18N.pick(o);
  const allLangs = (o) => (o && typeof o === 'object') ? Object.values(o).join(' ') : (o || '');
  const catName  = (id) => pick((DATA.catById(id)  || {}).name) || id || '';
  const cityName = (id) => pick((DATA.cityById(id) || {}).name) || id || '';

  // د لټون لپاره متن یو شان کول: کوچني توري، ي/ی، ك/ک، شرقي شمېرې → لاتینې
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u0640\u064B-\u0652]/g, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا')
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/\s+/g, ' ').trim();
  }

  const digitsOnly  = (p) => String(p || '').replace(/\D/g, '');
  const sellerPhone = (ad) => (ad.seller && ad.seller.phone) || SITE.phone;
  const sellerWA    = (ad) => (ad.seller && (ad.seller.whatsapp || ad.seller.phone)) || SITE.whatsapp;
  const baseUrl     = () => location.origin + location.pathname;
  const adUrl       = (ad) => baseUrl() + '?lang=' + I18N.lang + '#ad-' + ad.id;
  const telLink     = (ad) => 'tel:' + sellerPhone(ad).replace(/[^\d+]/g, '');
  function waLink(ad) {
    const msg = t('wa.msg', { title: pick(ad.title) }) + '\n' + adUrl(ad);
    return 'https://wa.me/' + digitsOnly(sellerWA(ad)) + '?text=' + encodeURIComponent(msg);
  }

  const priceAFN = (ad) => ad.price == null ? null : (ad.currency === 'USD' ? ad.price * USD_RATE : ad.price);
  function fmtPrice(ad) {
    if (ad.price == null) return t('ad.negotiable');
    if (ad.price === 0)   return t('ad.free');
    let s = I18N.num(ad.price) + ' ' + t('cur.' + (ad.currency || SITE.currency));
    if (ad.per) s += ' / ' + t(ad.per);
    return s;
  }
  function specValue(v, unit) {
    let s;
    if (v && typeof v === 'object') s = pick(v);
    else if (typeof v === 'number') s = I18N.num(v);
    else if (typeof v === 'string' && v.indexOf('spec.') === 0) s = t(v);
    else s = /^\d+$/.test(String(v)) ? I18N.digits(v) : String(v == null ? '' : v);
    return unit ? s + ' ' + t(unit) : s;
  }
  const isNew  = (ad) => !ad.sold && (Date.now() - new Date(ad.createdAt).getTime()) < SITE.newDays * DAY;
  const images = (ad) => (ad.images && ad.images.length ? ad.images : [DATA.PLACEHOLDER]).slice(0, SITE.maxImages);

  /* ---------- 4. Toast ---------- */
  let toastTimer;
  function toast(msg, type) {
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';
    el.toast.className = 'toast' + (type ? ' ' + type : '');
    el.toast.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + esc(msg) + '</span>';
    void el.toast.offsetWidth;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2800);
  }

  /* ---------- 5. Modals & scroll lock ---------- */
  let locks = 0;
  function lockScroll()   { locks++; document.body.classList.add('no-scroll'); }
  function unlockScroll() { locks = Math.max(0, locks - 1); if (!locks) document.body.classList.remove('no-scroll'); }
  function openModal(m) {
    if (m.classList.contains('open')) return;
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); lockScroll();
  }
  function closeModal(m) {
    if (!m.classList.contains('open')) return;
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); unlockScroll();
  }

  /* ---------- 6. Hero stats (count-up) ---------- */
  function countUp(node, to) {
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      node.textContent = I18N.digits(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function renderStats(animate) {
    const ads = DATA.ADS.filter((a) => !a.sold).length, cats = DATA.CATEGORIES.length;
    if (animate) { countUp(el.statAds, ads); countUp(el.statCats, cats); }
    else { el.statAds.textContent = I18N.digits(ads); el.statCats.textContent = I18N.digits(cats); }
    $$('.hero-stats strong:not([id])').forEach((n) => {
      if (!n.dataset.n) n.dataset.n = n.textContent.replace(/\D/g, '') || '0';
      n.textContent = I18N.digits(n.dataset.n);
    });
  }

  /* ---------- 7. Categories · footer · selects ---------- */
  const countIn = (catId) => DATA.ADS.filter((a) => a.cat === catId && !a.sold).length;
  function renderCategories() {
    el.catsGrid.innerHTML = DATA.CATEGORIES.map((c, i) =>
      '<button type="button" class="category-card reveal' + (state.filters.cat === c.id ? ' active' : '') + '"' +
      ' data-cat="' + c.id + '" style="--c:' + c.color + ';--c-soft:' + c.color + '1f;animation-delay:' + (i * 50) + 'ms">' +
        '<span class="cat-icon"><i class="fa-solid ' + c.icon + '"></i></span>' +
        '<h3>' + esc(pick(c.name)) + '</h3>' +
        '<span class="cat-count">' + esc(t('cats.count', { n: I18N.digits(countIn(c.id)) })) + '</span>' +
      '</button>').join('');
    observeReveal(el.catsGrid);
  }
  function renderFooterCats() {
    el.footerCats.innerHTML = DATA.CATEGORIES.slice(0, 6).map((c) =>
      '<li><a href="#ads" data-cat="' + c.id + '">' + esc(pick(c.name)) + '</a></li>').join('');
  }
  function fillSelect(select, items, value) {
    const first = select.options[0];
    select.innerHTML = '';
    select.appendChild(first);
    items.forEach((it) => {
      const o = document.createElement('option');
      o.value = it.id; o.textContent = pick(it.name);
      select.appendChild(o);
    });
    select.value = value || '';
  }
  function renderSelects() {
    fillSelect(el.fCat,  DATA.CATEGORIES, state.filters.cat);
    fillSelect(el.fCity, DATA.PROVINCES,  state.filters.city);
    el.fSort.value = state.filters.sort;
  }

  /* ---------- 8. Reveal on scroll ---------- */
  const revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('visible'); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }) : null;
  function observeReveal(root) {
    $$('.reveal:not(.visible)', root || document).forEach((n) => revealIO ? revealIO.observe(n) : n.classList.add('visible'));
  }

  /* ---------- 9. Filtering & sorting ---------- */
  function matches(ad, f, q) {
    if (f.cat  && ad.cat  !== f.cat)  return false;
    if (f.city && ad.city !== f.city) return false;
    if (f.delivery && !ad.delivery)   return false;
    const p = priceAFN(ad);
    if (f.min !== '' && (p == null || p < Number(f.min))) return false;
    if (f.max !== '' && (p == null || p > Number(f.max))) return false;
    if (q) {
      const hay = norm([
        allLangs(ad.title), allLangs(ad.desc), catName(ad.cat), cityName(ad.city), ad.id,
        (ad.specs || []).map((s) => specValue(s[1])).join(' ')
      ].join(' '));
      if (!q.split(' ').every((w) => hay.indexOf(w) !== -1)) return false;
    }
    return true;
  }
  const sorters = {
    newest:    (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(b.createdAt) - new Date(a.createdAt),
    cheap:     (a, b) => (priceAFN(a) == null) - (priceAFN(b) == null) || priceAFN(a) - priceAFN(b),
    expensive: (a, b) => (priceAFN(a) == null) - (priceAFN(b) == null) || priceAFN(b) - priceAFN(a)
  };
  function applyFilters(resetPage) {
    const f = state.filters, q = norm(f.q);
    state.list = DATA.ADS
      .filter((ad) => matches(ad, f, q))
      .sort((a, b) => (a.sold ? 1 : 0) - (b.sold ? 1 : 0) || (sorters[f.sort] || sorters.newest)(a, b));
    if (resetPage) state.page = 1;
    renderAds(false);
    renderChips();
    $$('.category-card', el.catsGrid).forEach((c) => c.classList.toggle('active', c.dataset.cat === f.cat));
  }

  /* ---------- 10. Chips & results count ---------- */
  function chip(key, label, value) {
    return '<span class="chip">' + esc(label) + (value ? ': ' + esc(value) : '') +
      '<button type="button" data-chip="' + key + '" aria-label="' + esc(t('common.close')) + '"><i class="fa-solid fa-xmark"></i></button></span>';
  }
  function renderChips() {
    const f = state.filters, out = [];
    if (f.q)    out.push(chip('q',    t('chip.search'),   f.q));
    if (f.cat)  out.push(chip('cat',  t('chip.category'), catName(f.cat)));
    if (f.city) out.push(chip('city', t('chip.city'),     cityName(f.city)));
    if (f.min !== '' || f.max !== '') {
      const parts = [];
      if (f.min !== '') parts.push(t('chip.from') + ' ' + I18N.num(f.min));
      if (f.max !== '') parts.push(t('chip.to')   + ' ' + I18N.num(f.max));
      out.push(chip('price', t('chip.price'), parts.join(' ')));
    }
    if (f.delivery) out.push(chip('delivery', t('chip.delivery')));
    el.chips.innerHTML = out.join('');
    const n = state.list.length;
    el.resultsCount.innerHTML = n === 1 ? esc(t('ads.resultsOne')) : t('ads.results', { n: '<b>' + I18N.digits(n) + '</b>' });
  }
  /* =========================================================
     Market AFG — js/app.js      (برخه ۲ له ۳)
     د اعلاناتو کارتونه · نور اعلانونه · بشپړ اعلان (ګالري)
     شریکول · واټساپ / زنګ · د کارتونو او ګالرۍ پېښې
     ========================================================= */

  /* ---------- 11. Ad cards & grid ---------- */
  function cardHTML(ad, i) {
    const imgs  = images(ad);
    const cat   = DATA.catById(ad.cat) || { icon: 'fa-tag', color: '#64748b' };
    const title = pick(ad.title);
    const specs = (ad.specs || []).slice(0, 3)
      .map((s) => '<li>' + esc(specValue(s[1], s[2])) + '</li>').join('');
    const delay = (((i || 0) % SITE.adsPerPage) * 40) + 'ms';
    return (
      '<article class="ad-card reveal' + (ad.sold ? ' sold' : '') + '" data-id="' + ad.id + '"' +
      ' role="button" tabindex="0" aria-label="' + esc(title) + '" style="animation-delay:' + delay + '">' +
        '<div class="ad-img">' +
          '<img src="' + esc(imgs[0]) + '" alt="' + esc(title) + '" loading="lazy" onerror="this.onerror=null;this.src=DATA.PLACEHOLDER">' +
          '<span class="ad-badge cat"><i class="fa-solid ' + cat.icon + '" style="color:' + cat.color + '"></i> ' + esc(catName(ad.cat)) + '</span>' +
          (isNew(ad) ? '<span class="ad-badge new"><i class="fa-solid fa-bolt"></i> ' + esc(t('ad.new')) + '</span>' : '') +
          (imgs.length > 1 ? '<span class="ad-badge photos"><i class="fa-regular fa-images"></i> ' + I18N.digits(imgs.length) + '</span>' : '') +
          (ad.delivery ? '<span class="ad-badge delivery"><i class="fa-solid fa-truck-fast"></i> ' + esc(t('ad.delivery')) + '</span>' : '') +
          (ad.sold ? '<span class="ad-badge sold">' + esc(t('ad.sold')) + '</span>' : '') +
        '</div>' +
        '<div class="ad-body">' +
          '<div class="ad-price">' + esc(fmtPrice(ad)) +
            (ad.negotiable && ad.price ? '<small>' + esc(t('ad.negotiable')) + '</small>' : '') +
          '</div>' +
          '<h3 class="ad-title">' + esc(title) + '</h3>' +
          '<div class="ad-meta">' +
            '<span><i class="fa-solid fa-location-dot"></i>' + esc(cityName(ad.city)) + '</span>' +
            '<span><i class="fa-regular fa-clock"></i>' + esc(I18N.timeAgo(ad.createdAt)) + '</span>' +
          '</div>' +
          (specs ? '<ul class="ad-specs">' + specs + '</ul>' : '') +
          '<div class="ad-actions">' +
            '<a class="action-btn wa" href="' + esc(waLink(ad)) + '" target="_blank" rel="noopener" title="' + esc(t('ad.whatsapp')) + '"><i class="fa-brands fa-whatsapp"></i></a>' +
            '<a class="action-btn call" href="' + esc(telLink(ad)) + '" title="' + esc(t('ad.call')) + '"><i class="fa-solid fa-phone"></i></a>' +
            '<button type="button" class="action-btn share" data-share="' + ad.id + '" title="' + esc(t('ad.share')) + '"><i class="fa-solid fa-share-nodes"></i></button>' +
            '<button type="button" class="btn btn-primary btn-sm details">' + esc(t('ad.details')) +
              ' <i class="fa-solid ' + (isRTL() ? 'fa-arrow-left' : 'fa-arrow-right') + '"></i></button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderSkeleton(n) {
    el.adsGrid.innerHTML = new Array(n || 6).fill('<div class="skeleton"></div>').join('');
    el.empty.hidden = true;
    el.loadMoreWrap.hidden = true;
  }

  function renderAds(append) {
    const per   = SITE.adsPerPage;
    const total = state.list.length;
    const end   = Math.min(total, state.page * per);
    if (append) {
      const start = (state.page - 1) * per;
      el.adsGrid.insertAdjacentHTML('beforeend',
        state.list.slice(start, end).map((ad, k) => cardHTML(ad, k)).join(''));
    } else {
      el.adsGrid.innerHTML = state.list.slice(0, end).map((ad, k) => cardHTML(ad, k)).join('');
    }
    observeReveal(el.adsGrid);

    el.empty.hidden = total > 0;
    el.loadMoreWrap.hidden = total === 0;
    const more = end < total;
    el.loadMoreBtn.disabled = !more;
    el.loadMoreBtn.innerHTML = more
      ? '<i class="fa-solid fa-angles-down"></i> <span data-i18n="ads.loadMore">' + esc(t('ads.loadMore')) + '</span>'
      : '<i class="fa-solid fa-circle-check"></i> <span data-i18n="ads.allShown">' + esc(t('ads.allShown')) + '</span>';
  }

  function loadMore() {
    if (el.loadMoreBtn.disabled) return;
    state.page += 1;
    renderAds(true);
  }

  /* ---------- 12. Ad detail modal ---------- */
  function preload(src) { if (src) { const im = new Image(); im.src = src; } }

  function openAd(id) {
    const ad = DATA.adById(id);
    if (!ad) return;
    state.detailAd = ad;
    state.detailIndex = 0;
    ad.views = (ad.views || 0) + 1;
    renderDetail();
    openModal(el.adModal);
    const dialog = $('.modal-dialog', el.adModal);
    if (dialog) dialog.scrollTop = 0;
    if (location.hash !== '#ad-' + ad.id) history.replaceState(null, '', '#ad-' + ad.id);
    document.title = pick(ad.title) + ' | ' + SITE.name;
  }

  function closeAd() {
    if (!el.adModal.classList.contains('open')) return;
    closeModal(el.adModal);
    state.detailAd = null;
    if (location.hash.indexOf('#ad-') === 0) history.replaceState(null, '', location.pathname + location.search);
    document.title = t('meta.title');
  }

  function renderDetail() {
    const ad = state.detailAd;
    if (!ad) return;
    const imgs  = images(ad), i = state.detailIndex, n = imgs.length;
    const cat   = DATA.catById(ad.cat) || { icon: 'fa-tag', color: '#64748b' };
    const title = pick(ad.title), desc = pick(ad.desc);
    const seller = ad.seller || {};
    const sellerName = seller.name || SITE.name;
    const specs = (ad.specs || []).map((s) =>
      '<div class="spec-item"><span class="spec-label">' + esc(t('spec.' + s[0])) + '</span>' +
      '<span class="spec-value">' + esc(specValue(s[1], s[2])) + '</span></div>').join('');

    el.adDetail.innerHTML =
      '<div class="detail-gallery">' +
        '<div class="detail-main" id="detailMain" title="' + esc(t('detail.fullscreen')) + '">' +
          '<img id="detailImg" src="' + esc(imgs[i]) + '" alt="' + esc(title) + '" onerror="this.onerror=null;this.src=DATA.PLACEHOLDER">' +
          (n > 1 ?
            '<button type="button" class="detail-nav prev" data-dir="-1" aria-label="' + esc(t('common.prev')) + '"><i class="fa-solid fa-chevron-right"></i></button>' +
            '<button type="button" class="detail-nav next" data-dir="1" aria-label="' + esc(t('common.next')) + '"><i class="fa-solid fa-chevron-left"></i></button>' +
            '<span class="detail-count" id="detailCount">' + I18N.digits(i + 1) + ' / ' + I18N.digits(n) + '</span>'
          : '') +
          '<button type="button" class="detail-expand" id="detailExpand" aria-label="' + esc(t('detail.fullscreen')) + '"><i class="fa-solid fa-expand"></i></button>' +
          (ad.sold ? '<span class="ad-badge sold">' + esc(t('ad.sold')) + '</span>' : '') +
        '</div>' +
        (n > 1 ? '<div class="detail-thumbs" id="detailThumbs">' +
          imgs.map((src, k) => '<img src="' + esc(src) + '" data-index="' + k + '"' + (k === i ? ' class="active"' : '') +
            ' alt="" loading="lazy" onerror="this.onerror=null;this.src=DATA.PLACEHOLDER">').join('') +
        '</div>' : '') +
      '</div>' +

      '<div class="detail-info">' +
        '<span class="detail-cat"><i class="fa-solid ' + cat.icon + '"></i> ' + esc(catName(ad.cat)) + '</span>' +
        '<h2 class="detail-title">' + esc(title) + '</h2>' +
        '<div class="detail-price">' + esc(fmtPrice(ad)) +
          (ad.negotiable && ad.price ? '<small>' + esc(t('ad.negotiable')) + '</small>' : '') +
        '</div>' +
        '<div class="detail-meta">' +
          '<span><i class="fa-solid fa-location-dot"></i>' + esc(cityName(ad.city)) + '</span>' +
          '<span><i class="fa-regular fa-clock"></i>' + esc(t('detail.posted') + ' ' + I18N.timeAgo(ad.createdAt)) + '</span>' +
          '<span><i class="fa-regular fa-eye"></i>' + esc(t('detail.views', { n: I18N.num(ad.views || 0) })) + '</span>' +
          '<span><i class="fa-solid fa-hashtag"></i>' + esc(t('detail.adId')) + ' <b class="num">' + I18N.digits(ad.id) + '</b></span>' +
        '</div>' +
        '<div class="detail-delivery ' + (ad.delivery ? 'yes' : 'no') + '">' +
          '<i class="fa-solid ' + (ad.delivery ? 'fa-truck-fast' : 'fa-store') + '"></i>' +
          esc(ad.delivery ? t('detail.deliveryYes') : t('detail.deliveryNo')) +
        '</div>' +
        (specs ? '<div><h4 class="detail-section-title"><i class="fa-solid fa-list-check"></i>' + esc(t('detail.specs')) + '</h4>' +
          '<div class="detail-specs">' + specs + '</div></div>' : '') +
        (desc ? '<div class="detail-desc"><h4 class="detail-section-title"><i class="fa-solid ' +
          (isRTL() ? 'fa-align-right' : 'fa-align-left') + '"></i>' + esc(t('detail.desc')) + '</h4>' +
          '<p>' + esc(desc) + '</p></div>' : '') +
        '<div class="detail-seller">' +
          '<span class="seller-avatar">' + esc(sellerName.trim().charAt(0).toUpperCase()) + '</span>' +
          '<div><strong>' + esc(sellerName) +
            (seller.verified ? ' <i class="fa-solid fa-circle-check" style="color:var(--primary)" title="' + esc(t('seller.verified')) + '"></i>' : '') +
          '</strong><span>' + esc(seller.type === 'shop' ? t('seller.shop') : t('seller.private')) + '</span></div>' +
        '</div>' +
        '<div class="detail-actions">' +
          '<a class="btn btn-wa" href="' + esc(waLink(ad)) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> ' + esc(t('detail.whatsapp')) + '</a>' +
          '<a class="btn btn-call" href="' + esc(telLink(ad)) + '"><i class="fa-solid fa-phone"></i> ' + esc(t('detail.call')) + '</a>' +
          '<button type="button" class="btn btn-share" data-share="' + ad.id + '"><i class="fa-solid fa-share-nodes"></i> ' + esc(t('detail.share')) + '</button>' +
          (ad.link ? '<a class="action-btn link" href="' + esc(ad.link) + '" target="_blank" rel="noopener" title="' + esc(t('ad.link')) + '"><i class="fa-solid fa-link"></i></a>' : '') +
        '</div>' +
      '</div>';

    if (n > 1) preload(imgs[(i + 1) % n]);
  }

  function setDetailImage(index) {
    const ad = state.detailAd;
    if (!ad) return;
    const imgs = images(ad), n = imgs.length;
    if (n < 2) return;
    state.detailIndex = ((index % n) + n) % n;
    const i = state.detailIndex;
    const img = $('#detailImg', el.adDetail);
    if (img) {
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      img.src = imgs[i];
    }
    const count = $('#detailCount', el.adDetail);
    if (count) count.textContent = I18N.digits(i + 1) + ' / ' + I18N.digits(n);
    $$('#detailThumbs img', el.adDetail).forEach((th, k) => {
      th.classList.toggle('active', k === i);
      if (k === i && th.scrollIntoView) th.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    preload(imgs[(i + 1) % n]);
    preload(imgs[(i - 1 + n) % n]);
  }

  /* ---------- 13. Share & contact ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  function shareAd(ad) {
    if (!ad) return;
    const url  = adUrl(ad);
    const text = t('share.text', { title: pick(ad.title) });
    const copy = () => copyText(url)
      .then(() => toast(t('share.copied'), 'success'))
      .catch(() => toast(t('share.failed'), 'error'));
    if (navigator.share) {
      navigator.share({ title: text, text: text, url: url })
        .catch((err) => { if (!err || err.name !== 'AbortError') copy(); });
    } else {
      copy();
    }
  }

  // که د واټساپ/زنګ شمېره نه وي، لینک مه خلاصوه او پیغام ورکړه
  function guardPhone(e, link) {
    const href = link.getAttribute('href') || '';
    if (!/\d{6,}/.test(href)) { e.preventDefault(); toast(t('toast.noPhone'), 'error'); }
  }

  /* ---------- 14. Card & gallery events ---------- */
  el.adsGrid.addEventListener('click', (e) => {
    const share = e.target.closest('[data-share]');
    if (share) { e.preventDefault(); shareAd(DATA.adById(share.dataset.share)); return; }
    const link = e.target.closest('a.action-btn');
    if (link) { guardPhone(e, link); return; }          // واټساپ/زنګ: اعلان مه خلاصوه
    const card = e.target.closest('.ad-card');
    if (card) openAd(card.dataset.id);
  });
  el.adsGrid.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ad-card')) {
      e.preventDefault(); openAd(e.target.dataset.id);
    }
  });

  el.adDetail.addEventListener('click', (e) => {
    const ad = state.detailAd;
    if (!ad) return;
    const nav = e.target.closest('.detail-nav');
    if (nav) { setDetailImage(state.detailIndex + Number(nav.dataset.dir)); return; }
    const thumb = e.target.closest('#detailThumbs img');
    if (thumb) { setDetailImage(Number(thumb.dataset.index)); return; }
    const share = e.target.closest('[data-share]');
    if (share) { shareAd(ad); return; }
    const link = e.target.closest('a.btn-wa, a.btn-call');
    if (link) { guardPhone(e, link); return; }
    if (e.target.closest('#detailMain')) openLightbox(images(ad), state.detailIndex);
  });

  // په مبایل کې د ګوتې په ښویولو (swipe) عکس بدلول
  let swipeStartX = null;
  el.adDetail.addEventListener('touchstart', (e) => {
    swipeStartX = e.target.closest('#detailMain') ? e.touches[0].clientX : null;
  }, { passive: true });
  el.adDetail.addEventListener('touchend', (e) => {
    if (swipeStartX == null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(dx) < 45) return;
    const forward = isRTL() ? dx > 0 : dx < 0;
    setDetailImage(state.detailIndex + (forward ? 1 : -1));
  }, { passive: true });

  el.loadMoreBtn.addEventListener('click', loadMore);

    /* =========================================================
     Market AFG — js/app.js      (برخه ۳ له ۳ — وروستۍ)
     لایټ‌باکس (بشپړ عکس + زوم + ډریګ + پنچ) · د ننوتلو فورم
     لټون / فلټر / کټګورۍ · مینو · د ژبې بدلون · پیل (init)
     ========================================================= */

  /* ---------- 15. Lightbox: full image · zoom · drag · pinch ---------- */
  const pointers = new Map();
  let drag = null, pinch = null, suppressTap = false, lastTap = 0;

  function lbApply() {
    el.lbImage.style.transform = 'translate(' + lb.tx + 'px,' + lb.ty + 'px) scale(' + lb.scale + ')';
    const zoomed = lb.scale > 1.01;
    el.lbStage.classList.toggle('zoomed', zoomed);
    el.lightbox.classList.toggle('zoomed', zoomed);
  }
  function lbClamp() {
    const r = el.lbStage.getBoundingClientRect();
    const maxX = Math.max(0, (el.lbImage.offsetWidth  * lb.scale - r.width)  / 2);
    const maxY = Math.max(0, (el.lbImage.offsetHeight * lb.scale - r.height) / 2);
    lb.tx = Math.min(maxX, Math.max(-maxX, lb.tx));
    lb.ty = Math.min(maxY, Math.max(-maxY, lb.ty));
  }
  function lbZoomTo(scale, cx, cy) {              // زوم د ټاکلي ټکي (موږک / ګوتې) شاوخوا
    scale = Math.min(MAX_ZOOM, Math.max(1, scale));
    const r  = el.lbStage.getBoundingClientRect();
    const px = (cx == null ? r.width  / 2 : cx - r.left) - r.width  / 2;
    const py = (cy == null ? r.height / 2 : cy - r.top)  - r.height / 2;
    const k  = scale / lb.scale;
    lb.tx = px - (px - lb.tx) * k;
    lb.ty = py - (py - lb.ty) * k;
    lb.scale = scale;
    if (scale === 1) { lb.tx = 0; lb.ty = 0; }
    lbClamp();
    lbApply();
  }
  function lbShow(index) {
    const n = lb.images.length;
    if (!n) return;
    lb.index = ((index % n) + n) % n;
    lb.scale = 1; lb.tx = 0; lb.ty = 0; lbApply();
    el.lbImage.style.animation = 'none'; void el.lbImage.offsetWidth; el.lbImage.style.animation = '';
    delete el.lbImage.dataset.fallback;
    el.lbImage.src = lb.images[lb.index];
    el.lbCounter.textContent = I18N.digits(lb.index + 1) + ' / ' + I18N.digits(n);
    el.lbCounter.hidden = el.lbPrev.hidden = el.lbNext.hidden = n < 2;
    preload(lb.images[(lb.index + 1) % n]);
    preload(lb.images[(lb.index - 1 + n) % n]);
    if (state.detailAd && state.detailIndex !== lb.index) setDetailImage(lb.index);
  }
  function openLightbox(imgs, index) {
    lb.images = (imgs && imgs.length) ? imgs : [DATA.PLACEHOLDER];
    lb.open = true;
    el.lightbox.classList.add('open');
    el.lightbox.setAttribute('aria-hidden', 'false');
    lockScroll();
    lbShow(index || 0);
  }
  function closeLightbox() {
    if (!lb.open) return;
    lb.open = false;
    el.lightbox.classList.remove('open', 'zoomed');
    el.lightbox.setAttribute('aria-hidden', 'true');
    el.lbStage.classList.remove('zoomed', 'dragging');
    lb.scale = 1; lb.tx = 0; lb.ty = 0; el.lbImage.style.transform = '';
    pointers.clear(); drag = null; pinch = null;
    unlockScroll();
  }
  function handleTap(e, onImage) {
    const now = Date.now();
    if (now - lastTap < 320) { lastTap = 0; return; }     // دوه ځلي کلیک = یو ځل حسابېږي
    lastTap = now;
    if (lb.scale > 1) lbZoomTo(1);                         // زوم شوی → بېرته عادي
    else if (onImage) lbZoomTo(2.5, e.clientX, e.clientY); // په عکس کلیک → زوم
    else closeLightbox();                                  // له عکس بهر کلیک → بندول
  }
  const pts       = () => Array.from(pointers.values());
  const pinchDist = () => { const p = pts(); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
  const pinchMid  = () => { const p = pts(); return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; };

  el.lbStage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') { if (e.button !== 0) return; pointers.clear(); }
    e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { el.lbStage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (pointers.size === 1) {
      drag = { x: e.clientX, y: e.clientY, tx: lb.tx, ty: lb.ty, moved: false, onImage: e.target === el.lbImage };
      pinch = null;
      if (lb.scale > 1) el.lbStage.classList.add('dragging');
    } else if (pointers.size === 2) {                      // دوه ګوتې = پنچ زوم
      pinch = { dist: pinchDist(), scale: lb.scale };
      drag = null; suppressTap = true;
      el.lbStage.classList.add('dragging');
    }
  });
  el.lbStage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size >= 2) {
      const m = pinchMid();
      lbZoomTo(pinch.scale * (pinchDist() / pinch.dist), m.x, m.y);
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
    if (lb.scale > 1) { lb.tx = drag.tx + dx; lb.ty = drag.ty + dy; lbClamp(); lbApply(); }
  });
  function lbPointerEnd(e, cancelled) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 1) {                             // یوه ګوته پاتې ده → ډریګ ته دوام
      const p = pts()[0];
      drag = { x: p.x, y: p.y, tx: lb.tx, ty: lb.ty, moved: true, onImage: true };
      return;
    }
    el.lbStage.classList.remove('dragging');
    if (drag && !cancelled) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && !suppressTap) handleTap(e, drag.onImage);
      else if (drag.moved && lb.scale <= 1.01 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        lbShow(lb.index + ((isRTL() ? dx > 0 : dx < 0) ? 1 : -1));  // سوایپ → بل / مخکینی عکس
      }
    }
    drag = null; suppressTap = false;
  }
  el.lbStage.addEventListener('pointerup',     (e) => lbPointerEnd(e, false));
  el.lbStage.addEventListener('pointercancel', (e) => lbPointerEnd(e, true));
  el.lbStage.addEventListener('wheel', (e) => {            // د موږک څرخ = زوم
    e.preventDefault();
    lbZoomTo(lb.scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY);
  }, { passive: false });
  el.lbStage.addEventListener('gesturestart', (e) => e.preventDefault());
  el.lbImage.addEventListener('dragstart', (e) => e.preventDefault());
  el.lbImage.addEventListener('error', () => {
    if (el.lbImage.dataset.fallback) return;
    el.lbImage.dataset.fallback = '1';
    el.lbImage.src = DATA.PLACEHOLDER;
  });
  el.lbClose.addEventListener('click', closeLightbox);
  el.lbPrev.addEventListener('click', () => lbShow(lb.index - 1));
  el.lbNext.addEventListener('click', () => lbShow(lb.index + 1));

  /* ---------- 16. Login / register modal ---------- */
  function showAuthTab(name) {
    $$('.auth-tab', el.authModal).forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    el.loginForm.hidden    = name !== 'login';
    el.registerForm.hidden = name !== 'register';
  }
  function openAuth(tab) { showAuthTab(tab || 'login'); openModal(el.authModal); }

  $$('.auth-tab', el.authModal).forEach((b) => b.addEventListener('click', () => showAuthTab(b.dataset.tab)));
  el.loginBtn.addEventListener('click', () => openAuth('login'));
  el.postAdBtn.addEventListener('click', () => toast(t('toast.comingSoon')));
  [el.loginForm, el.registerForm].forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();                                  // د حساب سیسټم په راتلونکي قدم کې (ډیټابیس) نښلول کېږي
      const btn = $('button[type="submit"]', form);
      btn.classList.add('loading');
      setTimeout(() => { btn.classList.remove('loading'); toast(t('toast.authSoon')); }, 700);
    });
  });

  /* ---------- 17. Modals: close buttons · backdrop · keyboard ---------- */
  $$('.modal').forEach((m) => m.addEventListener('click', (e) => {
    if (!e.target.closest('[data-close]')) return;
    if (m === el.adModal) closeAd(); else closeModal(m);
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lb.open) closeLightbox();
      else if (el.adModal.classList.contains('open')) closeAd();
      else if (el.authModal.classList.contains('open')) closeModal(el.authModal);
      else closeMenu();
      return;
    }
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const dir = isRTL() ? -1 : 1;                          // ArrowRight: په RTL کې مخکینی، په LTR کې بل
    if (lb.open) {
      if (e.key === 'ArrowRight') lbShow(lb.index + dir);
      else if (e.key === 'ArrowLeft') lbShow(lb.index - dir);
      else if (e.key === '+' || e.key === '=') lbZoomTo(lb.scale * 1.25);
      else if (e.key === '-') lbZoomTo(lb.scale / 1.25);
      else if (e.key === '0') lbZoomTo(1);
    } else if (state.detailAd && el.adModal.classList.contains('open')) {
      if (e.key === 'ArrowRight') setDetailImage(state.detailIndex + dir);
      else if (e.key === 'ArrowLeft') setDetailImage(state.detailIndex - dir);
    }
  });

  /* ---------- 18. Search · filters · categories ---------- */
  function syncInputs() {
    const f = state.filters;
    el.searchInput.value = f.q;
    el.fCat.value = f.cat;   el.fCity.value = f.city;
    el.fMin.value = f.min;   el.fMax.value  = f.max;
    el.fSort.value = f.sort; el.fDelivery.checked = f.delivery;
  }
  function resetFilters() {
    state.filters = { q: '', cat: '', city: '', min: '', max: '', sort: 'newest', delivery: false };
    syncInputs();
    applyFilters(true);
  }
  function scrollToAds() {
    const sec = $('#ads');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function selectCategory(catId, toggle) {
    const f = state.filters;
    f.cat = (toggle && f.cat === catId) ? '' : catId;      // بیا کلیک = فلټر لرې کول
    el.fCat.value = f.cat;
    applyFilters(true);
  }
  const liveSearch = debounce(() => {
    const v = el.searchInput.value.trim();
    if (v !== state.filters.q) { state.filters.q = v; applyFilters(true); }
  }, 320);
  const priceChanged = debounce(() => {
    const min = el.fMin.value.trim(), max = el.fMax.value.trim();
    state.filters.min = (min === '' || isNaN(min)) ? '' : min;
    state.filters.max = (max === '' || isNaN(max)) ? '' : max;
    applyFilters(true);
  }, 400);

  el.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.filters.q = el.searchInput.value.trim();
    applyFilters(true);
    scrollToAds();
    el.searchInput.blur();                                 // په مبایل کې کیبورډ پټول
  });
  el.searchInput.addEventListener('input', liveSearch);
  el.searchInput.addEventListener('search', liveSearch);
  el.fCat.addEventListener('change',      () => { state.filters.cat      = el.fCat.value;        applyFilters(true); });
  el.fCity.addEventListener('change',     () => { state.filters.city     = el.fCity.value;       applyFilters(true); });
  el.fSort.addEventListener('change',     () => { state.filters.sort     = el.fSort.value;       applyFilters(true); });
  el.fDelivery.addEventListener('change', () => { state.filters.delivery = el.fDelivery.checked; applyFilters(true); });
  el.fMin.addEventListener('input', priceChanged);
  el.fMax.addEventListener('input', priceChanged);
  el.resetBtn.addEventListener('click', resetFilters);
  el.emptyReset.addEventListener('click', () => { resetFilters(); scrollToAds(); });
  el.chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chip]');
    if (!b) return;
    const f = state.filters, k = b.dataset.chip;
    if (k === 'q') f.q = '';
    else if (k === 'cat') f.cat = '';
    else if (k === 'city') f.city = '';
    else if (k === 'price') { f.min = ''; f.max = ''; }
    else if (k === 'delivery') f.delivery = false;
    syncInputs();
    applyFilters(true);
  });
  el.catsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.category-card');
    if (card) { selectCategory(card.dataset.cat, true); scrollToAds(); }
  });
  el.footerCats.addEventListener('click', (e) => {
    const a = e.target.closest('[data-cat]');
    if (a) selectCategory(a.dataset.cat, false);
  });

  /* ---------- 19. Header: scroll · mobile menu · back to top ---------- */
  const SECTIONS = ['home', 'categories', 'ads', 'about', 'contact'];
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    el.header.classList.toggle('scrolled', y > 10);
    el.backTop.classList.toggle('show', y > 500);
    const offset = el.header.offsetHeight + 40;
    let current = SECTIONS[0];
    SECTIONS.forEach((id) => {
      const s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top - offset <= 0) current = id;
    });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) current = 'contact';
    $$('.nav-link', el.nav).forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    ticking = false;
  }
  function openMenu()  { el.nav.classList.add('open');    el.menuToggle.classList.add('active');    document.body.classList.add('menu-open');    el.menuToggle.setAttribute('aria-expanded', 'true');  }
  function closeMenu() { el.nav.classList.remove('open'); el.menuToggle.classList.remove('active'); document.body.classList.remove('menu-open'); el.menuToggle.setAttribute('aria-expanded', 'false'); }

  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', debounce(() => { onScroll(); if (window.innerWidth > 992) closeMenu(); }, 150));
  el.menuToggle.addEventListener('click', (e) => { e.stopPropagation(); if (el.nav.classList.contains('open')) closeMenu(); else openMenu(); });
  el.nav.addEventListener('click', (e) => { if (e.target.closest('.nav-link')) closeMenu(); });
  document.addEventListener('click', (e) => { if (el.nav.classList.contains('open') && !el.nav.contains(e.target)) closeMenu(); });
  el.backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 20. Language change (پښتو / دری / English) ---------- */
  document.addEventListener('langchange', (e) => {
    el.year.textContent = I18N.digits(new Date().getFullYear());
    renderStats(false);
    renderCategories();
    renderFooterCats();
    renderSelects();
    applyFilters(false);
    if (state.detailAd) {
      renderDetail();
      document.title = pick(state.detailAd.title) + ' | ' + SITE.name;
    }
    if (lb.open && lb.images.length > 1) {
      el.lbCounter.textContent = I18N.digits(lb.index + 1) + ' / ' + I18N.digits(lb.images.length);
    }
    toast(t('toast.langChanged', { lang: e.detail.name }), 'success');
  });

  /* ---------- 21. Direct links (#ad-1001) ---------- */
  function handleHash() {
    const m = location.hash.match(/^#ad-(\d+)$/);
    if (m) { if (!state.detailAd || String(state.detailAd.id) !== m[1]) openAd(m[1]); }
    else if (state.detailAd) closeAd();
  }
  window.addEventListener('hashchange', handleHash);

  /* ---------- 22. Preloader & init ---------- */
  let statsDone = false;
  function hidePreloader() {
    if (!statsDone) { statsDone = true; renderStats(true); }   // د شمېرو انیمیشن
    if (!el.preloader) return;
    el.preloader.classList.add('hide');
    setTimeout(() => { if (el.preloader.parentNode) el.preloader.parentNode.removeChild(el.preloader); }, 600);
  }
  function init() {
    el.year.textContent = I18N.digits(new Date().getFullYear());
    el.lbImage.draggable = false;
    renderStats(false);
    renderCategories();
    renderFooterCats();
    renderSelects();
    syncInputs();
    applyFilters(true);
    $$('.section-head, .about-features li').forEach((n) => n.classList.add('reveal'));
    observeReveal();
    onScroll();
    handleHash();
    setTimeout(hidePreloader, 500);
    window.addEventListener('load', () => setTimeout(hidePreloader, 150));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();

  
