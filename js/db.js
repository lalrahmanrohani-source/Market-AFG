// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/db.js
   له ډیټابیس (Supabase) څخه معلومات راوړي:
   کټګورۍ · ولایتونه · تنظیمات (ستا شمېرې) · تایید شوي اعلانونه
   ---------------------------------------------------------
   څنګه کار کوي:
   1) index.html دا فایل د app.js پر ځای لوډوي
   2) دا فایل له ډیټابیس څخه معلومات راوړي او د data.js
      نمونه معلومات (DATA) پرې بدلوي
   3) بیا app.js پخپله لوډوي → سایټ له ریښتینو معلوماتو پیلېږي
   که ډیټابیس ځواب ورنه کړي → د data.js نمونه معلومات ښودل کېږي
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Connection (ستا پروژه) ---------- */
  const SUPABASE_URL = 'https://rshliqgbootvkiegrkqg.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_sWFPipNvpWMGjfaey5XOpw_6jAH9Nj5'; // عامه (publishable) کلیدي – په کوډ کې یې ساتل خوندي دي
  const TIMEOUT_MS   = 8000;   // له دې وروسته نمونه معلومات ښودل کېږي
  const ADS_LIMIT    = 500;

  const HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Accept': 'application/json'
  };

  /* ---------- 2. REST helpers ---------- */
  async function request(method, path, body) {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const opts = { method: method, headers: Object.assign({}, HEADERS), signal: ctrl.signal };
      if (body !== undefined) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
      }
      const res = await fetch(SUPABASE_URL + '/rest/v1/' + path, opts);
      if (!res.ok) throw new Error('HTTP ' + res.status + ' – ' + path.split('?')[0]);
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    } finally {
      clearTimeout(timer);
    }
  }
  const get    = (path) => request('GET', path);
  const rpc    = (fn, args) => request('POST', 'rpc/' + fn, args || {});
  const settle = (p) => p.then((v) => ({ ok: true, value: v }), (e) => ({ ok: false, error: e }));

  /* ---------- 3. Row → app object ---------- */
  const tri   = (r, base) => ({ ps: r[base + '_ps'] || '', fa: r[base + '_fa'] || '', en: r[base + '_en'] || '' });
  const isoMs = (s) => (s ? String(s).replace(/(\.\d{3})\d+/, '$1') : s);

  const mapCategory = (r) => ({ id: r.id, icon: r.icon || 'fa-tag', color: r.color || '#64748b', name: tri(r, 'name') });
  const mapProvince = (r) => ({ id: r.id, name: tri(r, 'name') });
  function mapAd(r) {
    return {
      id: r.id,
      cat: r.category_id,
      city: r.province_id,
      featured: !!r.featured,
      title: tri(r, 'title'),
      desc: tri(r, 'desc'),
      price: (r.price === null || r.price === undefined || r.price === '') ? null : Number(r.price),
      currency: r.currency || 'AFN',
      per: r.per || null,
      negotiable: !!r.negotiable,
      delivery: !!r.delivery,
      images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
      specs: Array.isArray(r.specs) ? r.specs : [],
      seller: {
        name: r.seller_name || '',
        type: r.seller_type === 'shop' ? 'shop' : 'private',
        verified: !!r.seller_verified,
        phone: r.seller_phone || '',
        whatsapp: r.seller_whatsapp || ''
      },
      createdAt: isoMs(r.created_at),
      views: Number(r.views) || 0,
      sold: r.status === 'sold',
      link: r.link || null,
      status: r.status,
      userId: r.user_id || null
    };
  }

  /* ---------- 4. Apply to DATA & page ---------- */
  const settings = {};
  const lang = () => (global.I18N && I18N.lang) || 'ps';

  function fmtPhone(p) {
    const s = String(p || '').trim();
    const m = s.match(/^(\+\d{1,3})(\d{3})(\d{3})(\d{3,4})$/);
    return m ? m[1] + ' ' + m[2] + ' ' + m[3] + ' ' + m[4] : s;
  }

  function applySettings(rows) {
    rows.forEach((r) => { settings[r.key] = (r.value == null) ? '' : String(r.value).trim(); });
    const S = DATA.SITE;
    if (settings.site_name) S.name     = settings.site_name;
    if (settings.whatsapp)  S.whatsapp = settings.whatsapp;
    if (settings.phone)     S.phone    = settings.phone;
    if (settings.email)     S.email    = settings.email;
    const rate = Number(settings.usd_rate);
    if (rate > 0) S.usdRate = rate;
    applyContacts();
  }

  function applyContacts() {
    const S = DATA.SITE;
    const list = document.querySelector('.contact-list');
    if (list) {
      const wa = list.querySelector('a[href^="https://wa.me"]');
      if (wa && S.whatsapp) { wa.href = 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, ''); wa.textContent = fmtPhone(S.whatsapp); }
      const tel = list.querySelector('a[href^="tel:"]');
      if (tel && S.phone) { tel.href = 'tel:' + String(S.phone).replace(/[^\d+]/g, ''); tel.textContent = fmtPhone(S.phone); }
      const mail = list.querySelector('a[href^="mailto:"]');
      if (mail && S.email) { mail.href = 'mailto:' + S.email; mail.textContent = S.email; }
      const addr = list.querySelector('[data-i18n="footer.address"], .db-address');
      const text = settings['address_' + lang()] || settings.address_ps || settings.address_en || '';
      if (addr && text) { addr.removeAttribute('data-i18n'); addr.classList.add('db-address'); addr.textContent = text; }
    }
    [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']].forEach((p) => {
      const a = document.querySelector('.socials a[aria-label="' + p[1] + '"]');
      if (!a || !(p[0] in settings)) return;
      if (settings[p[0]]) { a.href = settings[p[0]]; a.target = '_blank'; a.rel = 'noopener'; a.style.display = ''; }
      else { a.style.display = 'none'; }
    });
  }

  function applyCategories(rows) { if (rows.length) DATA.CATEGORIES = rows.map(mapCategory); }
  function applyProvinces(rows)  { if (rows.length) DATA.PROVINCES  = rows.map(mapProvince); }
  function applyAds(rows)        { DATA.ADS = rows.map(mapAd); }

  // د data.js لټونکي فنکشنونه زاړه (نمونه) لیستونه کاروي – نوي کوو یې
  DATA.catById  = (id) => DATA.CATEGORIES.find((c) => c.id === id) || null;
  DATA.cityById = (id) => DATA.PROVINCES.find((p) => p.id === id) || null;
  DATA.adById   = (id) => DATA.ADS.find((a) => String(a.id) === String(id)) || null;

  /* ---------- 5. Load everything ---------- */
  const state = { source: 'sample', error: null, loadedAt: null };

  function loadAll() {
    return Promise.all([
      get('categories?select=id,name_ps,name_fa,name_en,icon,color&active=eq.true&order=sort_order.asc'),
      get('provinces?select=id,name_ps,name_fa,name_en&order=sort_order.asc'),
      get('settings?select=key,value'),
      get('ads?select=*&status=in.(approved,sold)&order=featured.desc,created_at.desc&limit=' + ADS_LIMIT)
    ].map(settle)).then((r) => {
      const ok = (i) => r[i].ok && Array.isArray(r[i].value);
      if (ok(0)) applyCategories(r[0].value);
      if (ok(1)) applyProvinces(r[1].value);
      if (ok(2)) applySettings(r[2].value);
      if (ok(3)) { applyAds(r[3].value); state.source = 'db'; }
      else state.error = r[3].error || new Error('ads');
      r.forEach((x) => { if (!x.ok) console.warn('[Market AFG] DB:', x.error && x.error.message); });
      state.loadedAt = new Date();
      return state;
    });
  }

  /* ---------- 6. Views counter (fire & forget) ---------- */
  const counted = {};
  function countView(id) {
    id = Number(id);
    if (!id || counted[id] || state.source !== 'db') return;
    counted[id] = true;
    rpc('increment_views', { p_ad_id: id }).catch(() => {});
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('a.action-btn, [data-share]')) return;
    const card = e.target.closest('.ad-card');
    if (card) countView(card.dataset.id);
  }, true);
  function countFromHash() {
    const m = location.hash.match(/^#ad-(\d+)$/);
    if (m) countView(m[1]);
  }
  window.addEventListener('hashchange', countFromHash);

  /* ---------- 7. Skeleton · notice · app loader ---------- */
  function skeleton() {
    const g = document.getElementById('adsGrid');
    if (g && !g.children.length) g.innerHTML = new Array(6).fill('<div class="skeleton"></div>').join('');
  }
  function notice(msgs) {
    const tt = document.getElementById('toast');
    if (!tt) return;
    tt.className = 'toast error';
    tt.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i><span></span>';
    tt.querySelector('span').textContent = global.I18N ? I18N.pick(msgs) : msgs.ps;
    tt.classList.add('show');
    setTimeout(() => tt.classList.remove('show'), 5000);
  }
  let appRequested = false;
  function loadApp() {
    if (appRequested) return;
    appRequested = true;
    const s = document.createElement('script');
    s.src = 'js/app.js';
    s.async = false;
    s.onerror = () => console.error('[Market AFG] js/app.js failed to load');
    document.body.appendChild(s);
  }

  /* ---------- 8. Boot ---------- */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', skeleton);
  else skeleton();
  document.addEventListener('langchange', applyContacts);

  const ready = loadAll().catch((err) => { state.error = err; return state; });
  ready.then(() => {
    loadApp();
    countFromHash();
    if (state.source !== 'db') {
      setTimeout(() => notice({
        ps: 'له ډیټابیس سره اړیکه ونه شوه – نمونه معلومات ښودل کېږي',
        fa: 'اتصال به دیتابیس برقرار نشد – معلومات نمونه نمایش داده می‌شود',
        en: 'Could not connect to the database – showing sample data'
      }), 1500);
    }
  });
  setTimeout(loadApp, TIMEOUT_MS + 2000);   // بیمه: که هر څه ودرېږي، سایټ بیا هم پیلېږي

  /* ---------- 9. Export (د راتلونکو قدمونو لپاره: ننوتل، ادمین پینل) ---------- */
  global.DB = {
    url: SUPABASE_URL, key: SUPABASE_KEY,
    request: request, get: get, rpc: rpc,
    mapAd: mapAd, fmtPhone: fmtPhone,
    settings: settings, state: state, ready: ready
  };

})(window);
