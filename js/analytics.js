// CHECK LINE: <b>&amp;&lt; */ /* ok
const GA_ID = 'G-RZDL191WSG';
/* =========================================================
   Market AFG — js/analytics.js  (Google Analytics 4)
   څه شمېري: لیدونکي · هېواد / ښار · وسیله · له کومه راغلي
   کوم اعلانونه خلاول شوي · واټساپ / زنګ / شیر کلیکونه · لټون
   ژبه · د اعلان لېږل · ننوتل / نوی حساب · د اپ نصب
   نه شمېري: ادمین (کله چې ننوتلی وي) · وسیله چې ?noga=1 سره خلاصه شوې
   نوم، ایمیل او شمېره هیڅکله ګوګل ته نه لېږل کېږي
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Guards & opt-out ---------- */
  const ID  = String(typeof GA_ID === 'string' ? GA_ID : '').trim().toUpperCase();
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const del = (k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } };
  const qs  = new URLSearchParams(location.search);
  if (qs.get('noga') === '1') set('marketafg_noga', '1');    // ?noga=1 = دا وسیله مه شمېره · ?noga=0 = بیا شمېره
  if (qs.get('noga') === '0') del('marketafg_noga');
  if (!/^G-[A-Z0-9]{6,}$/.test(ID)) { console.warn('[analytics] Measurement ID نه دی سم لیکل شوی – js/analytics.js کرښه ۲'); return; }
  if (get('marketafg_noga') === '1' || navigator.webdriver || !/^https?:$/.test(location.protocol)) return;

  /* ---------- 2. Helpers ---------- */
  const lang   = () => (global.I18N && I18N.lang) || 'ps';
  const pick   = (o) => (global.I18N ? I18N.pick(o) : ((o && (o.ps || o.fa || o.en)) || ''));
  const D      = () => (typeof DATA !== 'undefined' ? DATA : null);
  const adBy   = (id) => { const d = D(); return (d && d.adById) ? d.adById(id) : null; };
  const catOf  = (ad) => { const d = D(); const c = d && d.catById  && d.catById(ad.cat);   return c ? pick(c.name) : (ad.cat  || ''); };
  const cityOf = (ad) => { const d = D(); const c = d && d.cityById && d.cityById(ad.city); return c ? pick(c.name) : (ad.city || ''); };
  const cut    = (s, n) => String(s == null ? '' : s).trim().slice(0, n || 100);
  const base   = () => location.origin + location.pathname;
  const adHash = () => { const m = location.hash.match(/^#ad-(\d+)$/); return m ? m[1] : ''; };
  const standalone = () => (global.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const dbReady = () => ((global.DB && DB.ready) ? DB.ready : Promise.resolve());

  /* ---------- 3. gtag ---------- */
  global.dataLayer = global.dataLayer || [];
  function gtag() { global.dataLayer.push(arguments); }
  const ev = (name, params) => gtag('event', name, params || {});
  function adParams(id) {
    const ad = adBy(id);
    return { ad_id: String(id || ''), ad_title: ad ? cut(pick(ad.title)) : '', ad_category: ad ? catOf(ad) : '', ad_city: ad ? cityOf(ad) : '' };
  }

  /* ---------- 4. Ad views (هر اعلان په هر لوډ کې یو ځل – د ډیټابیس له شمېرنې سره سم) ---------- */
  const seen = {};
  function adView(id) {
    id = String(id || '').replace(/\D/g, '');
    if (!id || seen[id]) return;
    seen[id] = true;
    dbReady().then(() => setTimeout(() => {
      const p = adParams(id);
      const title = p.ad_title || ('Ad #' + id);
      ev('page_view', Object.assign({ page_title: title + ' | Market AFG', page_location: base() + '#ad-' + id }, p));
      ev('ad_view', p);
    }, 400));
  }
  const adFromHash = () => { const id = adHash(); if (id) adView(id); };

  /* ---------- 5. Clicks · forms · language · install ---------- */
  let pendingAuth = '', lastSearch = '', searchTimer;
  function search(v, now) {
    v = cut(v, 80);
    clearTimeout(searchTimer);
    const send = () => { if (v.length >= 2 && v !== lastSearch) { lastSearch = v; ev('view_search_results', { search_term: v }); } };
    if (now) send(); else searchTimer = setTimeout(send, 1500);
  }
  function hook() {
    window.addEventListener('hashchange', adFromHash);
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const card = t.closest('.ad-card');
      const id = (card && card.dataset.id) || adHash();
      let el;
      if (t.closest('a.action-btn.wa, a.btn-wa'))              { ev('whatsapp_click', adParams(id)); return; }
      if (t.closest('a.action-btn.call, a.btn-call'))          { ev('call_click', adParams(id)); return; }
      if (t.closest('.contact-list a[href^="https://wa.me"]')) { ev('whatsapp_click', { ad_id: 'footer' }); return; }
      if (t.closest('.contact-list a[href^="tel:"]'))          { ev('call_click', { ad_id: 'footer' }); return; }
      if ((el = t.closest('[data-share]')))   { ev('share', { method: 'link', content_type: 'ad', item_id: String(el.getAttribute('data-share') || '') }); return; }
      if ((el = t.closest('.category-card'))) { const h = el.querySelector('h3'); ev('select_category', { category: cut(h ? h.textContent : el.dataset.cat, 60), category_id: el.dataset.cat || '' }); return; }
      if (t.closest('#postAdBtn')) { ev('post_ad_click'); return; }
      if (card && card.dataset.id) adView(card.dataset.id);
    }, true);
    document.addEventListener('submit', (e) => {
      const fid = (e.target && e.target.id) || '';
      if (fid === 'searchForm')        search((document.getElementById('searchInput') || {}).value, true);
      else if (fid === 'postForm')     ev('post_ad_submit');
      else if (fid === 'registerForm') pendingAuth = 'sign_up';
      else if (fid === 'loginForm')    pendingAuth = 'login';
    }, true);
    document.addEventListener('input', (e) => { if (e.target && e.target.id === 'searchInput') search(e.target.value, false); });
    document.addEventListener('authchange', (e) => {
      if (e.detail && e.detail.user && pendingAuth) { ev(pendingAuth, { method: 'email' }); pendingAuth = ''; }
    });
    document.addEventListener('langchange', (e) => {
      gtag('set', 'user_properties', { site_language: lang() });
      ev('language_change', { language: (e.detail && e.detail.lang) || lang() });
    });
    window.addEventListener('appinstalled', () => ev('app_install'));
  }

  /* ---------- 6. Start (ادمین نه شمېرل کېږي) ---------- */
  let started = false;
  function start() {
    if (started || (global.AUTH && AUTH.isAdmin)) return;
    started = true;
    gtag('js', new Date());
    gtag('set', 'user_properties', { site_language: lang(), app_mode: standalone() ? 'app' : 'browser' });
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
    hook();
    adFromHash();
  }
  const authReady = (global.AUTH && AUTH.ready) ? AUTH.ready : Promise.resolve();
  Promise.race([authReady, new Promise((r) => setTimeout(r, 4000))]).then(start, start);

  global.GA = { event: ev };
})(window);
