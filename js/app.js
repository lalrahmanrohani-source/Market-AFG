/* =========================================================
   Market AFG — js/app.js
   د سایټ اصلي منطق: ژبې · کټګورۍ · لټون · فلټر · کارتونه
   · بشپړ اعلان · عکسونه · زوم · زنګ/واټساپ/شیر · ورته اعلانونه
   ---------------------------------------------------------
   اړین: js/data.js باید مخکې له دې فایل څخه load شي.
   دا فایل خپل ترجمې لري، نو له بل i18n فایل پرته هم کار کوي.
   ========================================================= */
(function () {
  'use strict';

  const D = window.DATA;
  if (!D) {
    console.error('[Market AFG] data.js نه دی load شوی. لومړی هغه ولیکه.');
    return;
  }

  const SITE = D.SITE;
  const PAGE_SIZE = SITE.adsPerPage || 12;
  const LANG_KEY = 'marketafg_lang';

  /* ---------- ۱. ذخیره (localStorage) ---------- */
  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  /* ---------- ۲. حالت (state) ---------- */
  const savedLang = getLS(LANG_KEY);
  const state = {
    lang: ['ps', 'fa', 'en'].includes(savedLang) ? savedLang : 'ps',
    cat: 'all',
    city: 'all',
    q: '',
    sort: 'new',
    page: 1,
    openedId: null,   // کوم اعلان چې اوس خلاص دی (د لیدلو شمېرنې لپاره)
    gi: 0,            // د عکس شاخص
    zoom: false
  };

  /* ---------- ۳. ترجمې ---------- */
  const L = {
    'site.tag':       { ps: 'د افغانستان بازار', fa: 'بازار افغانستان', en: 'Afghanistan Marketplace' },
    'search.ph':      { ps: 'د اعلان لټون...', fa: 'جستجوی آگهی...', en: 'Search listings...' },
    'filter.all_cat': { ps: 'ټول', fa: 'همه', en: 'All' },
    'filter.all_city':{ ps: 'ټول ولایتونه', fa: 'همه ولایات', en: 'All provinces' },
    'sort.new':       { ps: 'نوي تر ټولو', fa: 'جدیدترین', en: 'Newest' },
    'sort.pa':        { ps: 'ارزانه تر ټولو', fa: 'ارزان‌ترین', en: 'Price: low to high' },
    'sort.pd':        { ps: 'ګران تر ټولو', fa: 'گران‌ترین', en: 'Price: high to low' },
    'sort.views':     { ps: 'ډېر لیدل شوي', fa: 'پربازدیدترین', en: 'Most viewed' },
    'count':          { ps: '{n} اعلانونه', fa: '{n} آگهی', en: '{n} listings' },
    'empty':          { ps: 'هیڅ اعلان ونه موندل شو', fa: 'آگهی‌ای یافت نشد', en: 'No listings found' },
    'more':           { ps: 'نور اعلانونه', fa: 'آگهی‌های بیشتر', en: 'Load more' },
    'back':           { ps: 'بېرته', fa: 'بازگشت', en: 'Back' },
    'call':           { ps: 'زنګ ووهئ', fa: 'تماس', en: 'Call' },
    'wa':             { ps: 'واټساپ', fa: 'واتساپ', en: 'WhatsApp' },
    'share':          { ps: 'شیر', fa: 'اشتراک', en: 'Share' },
    'copied':         { ps: 'لینک کاپي شو', fa: 'لینک کپی شد', en: 'Link copied' },
    'views':          { ps: 'ځله لیدل شوی', fa: 'بازدید', en: 'Views' },
    'specs':          { ps: 'مشخصات', fa: 'مشخصات', en: 'Specifications' },
    'desc':           { ps: 'تفصیلات', fa: 'توضیحات', en: 'Description' },
    'seller':         { ps: 'پلورونکی', fa: 'فروشنده', en: 'Seller' },
    'seller.private': { ps: 'شخصي', fa: 'شخصی', en: 'Private' },
    'seller.shop':    { ps: 'پلورنځی', fa: 'فروشگاه', en: 'Shop' },
    'verified':       { ps: 'تایید شوی', fa: 'تأیید شده', en: 'Verified' },
    'similar':        { ps: 'ورته اعلانونه', fa: 'آگهی‌های مشابه', en: 'Similar listings' },
    'notfound':       { ps: 'اعلان ونه موندل شو', fa: 'آگهی یافت نشد', en: 'Listing not found' },
    'sold.notice':    { ps: 'دا اعلان خرڅ شوی دی.', fa: 'این آگهی فروخته شده است.', en: 'This listing has been sold.' },
    'badge.new':      { ps: 'نوی', fa: 'جدید', en: 'New' },
    'badge.featured': { ps: 'ځانګړی', fa: 'ویژه', en: 'Featured' },
    'badge.sold':     { ps: 'خرڅ شوی', fa: 'فروخته شد', en: 'Sold' },
    'badge.delivery': { ps: 'ډیلیوري شته', fa: 'ارسال دارد', en: 'Delivery' },
    'badge.nego':     { ps: 'د خبرو وړ', fa: 'توافقی', en: 'Negotiable' },
    'price.nego':     { ps: 'د خبرو وړ', fa: 'توافقی', en: 'Negotiable' },
    'price.free':     { ps: 'وړیا', fa: 'رایگان', en: 'Free' },
    'cur.afn':        { ps: 'افغانۍ', fa: 'افغانی', en: 'AFN' },
    'wa.msg':         { ps: 'سلام، د دې اعلان په اړه پوښتنه لرم:', fa: 'سلام، درباره این آگهی سوال دارم:', en: 'Hello, I am interested in this listing:' },
    'ago.min':        { ps: '{n} دقیقې مخکې', fa: '{n} دقیقه پیش', en: '{n}m ago' },
    'ago.hour':       { ps: '{n} ساعته مخکې', fa: '{n} ساعت پیش', en: '{n}h ago' },
    'ago.day':        { ps: '{n} ورځې مخکې', fa: '{n} روز پیش', en: '{n}d ago' },
    'unit.km':        { ps: 'کیلومتر', fa: 'کیلومتر', en: 'km' },
    'unit.m2':        { ps: 'متر مربع', fa: 'متر مربع', en: 'm²' },
    'unit.gb':        { ps: 'GB', fa: 'GB', en: 'GB' },
    'unit.years':     { ps: 'کاله', fa: 'سال', en: 'years' },
    'unit.jerib':     { ps: 'جریب', fa: 'جریب', en: 'jerib' },
    'unit.month':     { ps: 'میاشت', fa: 'ماه', en: 'month' },
    'spec.brand':       { ps: 'برانډ', fa: 'برند', en: 'Brand' },
    'spec.model':       { ps: 'ماډل', fa: 'مدل', en: 'Model' },
    'spec.year':        { ps: 'کال', fa: 'سال', en: 'Year' },
    'spec.mileage':     { ps: 'واټن', fa: 'کارکرد', en: 'Mileage' },
    'spec.fuel':        { ps: 'تیل', fa: 'سوخت', en: 'Fuel' },
    'spec.transmission':{ ps: 'ګیربکس', fa: 'گیربکس', en: 'Transmission' },
    'spec.color':       { ps: 'رنګ', fa: 'رنگ', en: 'Color' },
    'spec.condition':   { ps: 'حالت', fa: 'وضعیت', en: 'Condition' },
    'spec.rooms':       { ps: 'خونې', fa: 'اتاق', en: 'Rooms' },
    'spec.area':        { ps: 'مساحت', fa: 'مساحت', en: 'Area' },
    'spec.floor':       { ps: 'پوړ', fa: 'طبقه', en: 'Floor' },
    'spec.type':        { ps: 'ډول', fa: 'نوع', en: 'Type' },
    'spec.storage':     { ps: 'ذخیره', fa: 'حافظه', en: 'Storage' },
    'spec.ram':         { ps: 'رام', fa: 'رم', en: 'RAM' },
    'spec.warranty':    { ps: 'ګرنټي', fa: 'گارانتی', en: 'Warranty' },
    'spec.material':    { ps: 'جنس', fa: 'جنس', en: 'Material' },
    'spec.quantity':    { ps: 'شمېر', fa: 'تعداد', en: 'Quantity' },
    'spec.size':        { ps: 'اندازه', fa: 'سایز', en: 'Size' },
    'spec.age':         { ps: 'عمر', fa: 'سن', en: 'Age' },
    'spec.experience':  { ps: 'تجربه', fa: 'تجربه', en: 'Experience' },
    'spec.petrol':      { ps: 'بنزین', fa: 'بنزین', en: 'Petrol' },
    'spec.auto':        { ps: 'اتوماتیک', fa: 'اتوماتیک', en: 'Automatic' },
    'spec.used':        { ps: 'کارېدلی', fa: 'کارکرده', en: 'Used' },
    'spec.new':         { ps: 'نوی', fa: 'نو', en: 'New' },
    'spec.likeNew':     { ps: 'لکه نوی', fa: 'در حد نو', en: 'Like new' },
    'spec.yes':         { ps: 'هو', fa: 'بله', en: 'Yes' },
    'spec.no':          { ps: 'نه', fa: 'خیر', en: 'No' },
    'spec.fullTime':    { ps: 'بشپړ وخت', fa: 'تمام وقت', en: 'Full-time' }
  };

  const t = (k) => {
    const e = L[k];
    if (!e) return k;
    return e[state.lang] || e.en;
  };
  // د ژبني شي (ps/fa/en) متن
  const tr = (o) => {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[state.lang] || o.en || o.ps || '';
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isRTL = () => state.lang !== 'en';
  // شمېرې: ps/fa ته فارسي شمېرې
  const digits = (s) => state.lang === 'en'
    ? String(s)
    : String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const fmtNum = (n) => digits(Number(n).toLocaleString('en-US'));
  const $ = (sel) => document.querySelector(sel);

  /* ---------- ۴. مرستندویه ---------- */
  function money(ad) {
    if (ad.price === null || ad.price === undefined) return t('price.nego');
    if (ad.price === 0) return t('price.free');
    let s = ad.currency === 'USD'
      ? '$' + fmtNum(ad.price)
      : fmtNum(ad.price) + ' ' + t('cur.afn');
    if (ad.per) s += ' / ' + t(ad.per);
    return s;
  }

  function ago(iso) {
    const diff = Math.max(0, Date.now() - new Date(iso).getTime());
    const min = Math.floor(diff / 60000);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);
    if (min < 60) return t('ago.min').replace('{n}', digits(Math.max(1, min)));
    if (hr < 24) return t('ago.hour').replace('{n}', digits(hr));
    if (day < 30) return t('ago.day').replace('{n}', digits(day));
    return digits(new Date(iso).toLocaleDateString('en-GB'));
  }

  function isNew(ad) {
    const days = (Date.now() - new Date(ad.createdAt).getTime()) / 86400000;
    return days <= SITE.newDays;
  }

  function specVal(v) {
    if (v && typeof v === 'object') return esc(tr(v));
    if (typeof v === 'string' && v.indexOf('spec.') === 0) return esc(t(v));
    return esc(digits(v));
  }

  // د لټون لپاره نورمال کول (عربي/فارسي توري یو شان)
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
      .replace(/ې/g, 'ی').replace(/ۍ/g, 'ی');
  }

  function matches(ad) {
    if (state.cat !== 'all' && ad.cat !== state.cat) return false;
    if (state.city !== 'all' && ad.city !== state.city) return false;
    if (state.q) {
      const city = D.cityById(ad.city);
      const hay = norm(
        Object.values(ad.title || {}).join(' ') + ' ' +
        (city ? Object.values(city.name).join(' ') : '')
      );
      if (hay.indexOf(norm(state.q)) === -1) return false;
    }
    return true;
  }

  function sorted(list) {
    const arr = list.slice();
    const cmp = {
      new: (a, b) => ((b.featured ? 1 : 0) - (a.featured ? 1 : 0)) ||
                     (new Date(b.createdAt) - new Date(a.createdAt)),
      pa: (a, b) => {
        const x = a.price == null ? Infinity : a.price;
        const y = b.price == null ? Infinity : b.price;
        return x === y ? 0 : (x < y ? -1 : 1);
      },
      pd: (a, b) => (b.price == null ? -1 : b.price) - (a.price == null ? -1 : a.price),
      views: (a, b) => (b.views || 0) - (a.views || 0)
    };
    const fn = cmp[state.sort] || cmp.new;
    // خرڅ شوي اعلانونه تل وروسته
    arr.sort((a, b) => (Number(a.sold) - Number(b.sold)) || fn(a, b));
    return arr;
  }

  function contactInfo(ad) {
    const s = ad.seller || {};
    const tel = (s.phone || SITE.phone).replace(/\s+/g, '');
    const wa = (s.whatsapp || SITE.whatsapp).replace(/\D/g, '');
    return { tel: tel, wa: wa };
  }

  function adLink(ad) {
    return location.href.split('#')[0] + '#/ad/' + ad.id;
  }

  /* ---------- ۵. HTML برخې ---------- */
  function header() {
    const names = { ps: 'پښتو', fa: 'دری', en: 'EN' };
    const langs = ['ps', 'fa', 'en'].map((l) =>
      `<button class="lang ${state.lang === l ? 'on' : ''}" data-lang="${l}">${names[l]}</button>`
    ).join('');
    return `<header class="top"><div class="wrap">
      <a class="brand" href="#/"><i class="fa-solid fa-store"></i> ${esc(SITE.name)}</a>
      <div class="langs">${langs}</div>
    </div></header>`;
  }

  function badgesHTML(ad) {
    return `<div class="badges">${
      ad.featured ? `<span class="b b-feat">${t('badge.featured')}</span>` : ''}${
      (isNew(ad) && !ad.sold) ? `<span class="b b-new">${t('badge.new')}</span>` : ''}${
      ad.sold ? `<span class="b b-sold">${t('badge.sold')}</span>` : ''}${
      ad.delivery ? `<span class="b b-del">${t('badge.delivery')}</span>` : ''
    }</div>`;
  }

  function card(ad) {
    const cat = D.catById(ad.cat);
    const city = D.cityById(ad.city);
    const img = (ad.images && ad.images[0]) || D.PLACEHOLDER;
    return `<article class="card ${ad.sold ? 'is-sold' : ''}" data-open="${ad.id}" tabindex="0">
      <div class="thumb"><img src="${esc(img)}" alt="" loading="lazy">${badgesHTML(ad)}</div>
      <div class="cbody">
        ${cat ? `<span class="cat" style="color:${cat.color}">${esc(tr(cat.name))}</span>` : ''}
        <h3>${esc(tr(ad.title))}</h3>
        <div class="price">${esc(money(ad))}</div>
        <div class="meta">
          <span><i class="fa-solid fa-location-dot"></i> ${esc(city ? tr(city.name) : '')}</span>
          <span>${esc(ago(ad.createdAt))}</span>
        </div>
      </div>
    </article>`;
  }

  /* ---------- ۶. د لیست صفحه ---------- */
  function listView() {
    const city = D.PROVINCES.map((p) =>
      `<option value="${p.id}" ${state.city === p.id ? 'selected' : ''}>${esc(tr(p.name))}</option>`
    ).join('');
    const sort = ['new', 'pa', 'pd', 'views'].map((s) =>
      `<option value="${s}" ${state.sort === s ? 'selected' : ''}>${t('sort.' + s)}</option>`
    ).join('');
    return header() + `
    <main class="wrap">
      <section class="hero">
        <h1>${esc(SITE.name)}</h1>
        <p>${t('site.tag')}</p>
      </section>
      <div class="tools">
        <input type="search" data-filter="q" value="${esc(state.q)}" placeholder="${t('search.ph')}">
        <select data-filter="city"><option value="all">${t('filter.all_city')}</option>${city}</select>
        <select data-filter="sort">${sort}</select>
      </div>
      <div class="chips" id="chips"></div>
      <div id="results"></div>
    </main>`;
  }

  function renderChips() {
    const box = $('#chips');
    if (!box) return;
    const chip = (id, label, icon) =>
      `<button class="chip ${state.cat === id ? 'on' : ''}" data-cat="${id}">${
        icon ? `<i class="fa-solid ${icon}"></i> ` : ''}${esc(label)}</button>`;
    box.innerHTML = chip('all', t('filter.all_cat')) +
      D.CATEGORIES.map((c) => chip(c.id, tr(c.name), c.icon)).join('');
  }

  function renderResults() {
    const box = $('#results');
    if (!box) return;
    const all = sorted(D.ADS.filter(matches));
    const shown = all.slice(0, state.page * PAGE_SIZE);
    box.innerHTML = `
      <p class="count">${t('count').replace('{n}', digits(all.length))}</p>
      ${all.length
        ? `<div class="grid">${shown.map(card).join('')}</div>`
        : `<div class="empty"><i class="fa-regular fa-face-frown"></i><p>${t('empty')}</p></div>`}
      ${shown.length < all.length
        ? `<div class="more"><button class="btn" data-more>${t('more')}</button></div>`
        : ''}`;
  }

  /* ---------- ۷. د بشپړ اعلان صفحه ---------- */
  function adView(id) {
    const ad = D.adById(id);
    if (!ad) {
      return header() + `<main class="wrap">
        <button class="btn ghost" data-back>${t('back')}</button>
        <div class="empty"><i class="fa-regular fa-face-frown"></i><p>${t('notfound')}</p></div>
      </main>`;
    }

    const cat = D.catById(ad.cat);
    const city = D.cityById(ad.city);
    const imgs = ad.images && ad.images.length ? ad.images : [D.PLACEHOLDER];
    const gi = Math.min(state.gi, imgs.length - 1);
    const c = contactInfo(ad);
    const s = ad.seller || {};
    const waMsg = t('wa.msg') + ' ' + tr(ad.title) + ' — ' + adLink(ad);
    const waLink = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent(waMsg);
    const similar = sorted(D.ADS.filter((x) => x.id !== ad.id && x.cat === ad.cat && !x.sold)).slice(0, 4);

    const specs = (ad.specs || []).map(([k, v, u]) =>
      `<tr><th>${esc(t('spec.' + k))}</th><td>${specVal(v)}${u ? ' ' + esc(t(u)) : ''}</td></tr>`
    ).join('');

    return header() + `
    <main class="wrap">
      <button class="btn ghost" data-back><i class="fa-solid fa-arrow-right"></i> ${t('back')}</button>
      <div class="detail">
        <div class="gallery">
          <div class="stage ${state.zoom ? 'zoom' : ''}">
            <img id="mainImg" src="${esc(imgs[gi])}" alt="" data-zoom>
            ${imgs.length > 1 ? `
              <button class="nav prev" data-step="-1"><i class="fa-solid fa-chevron-left"></i></button>
              <button class="nav next" data-step="1"><i class="fa-solid fa-chevron-right"></i></button>` : ''}
            <span class="cnt">${digits(gi + 1)}/${digits(imgs.length)}</span>
          </div>
          <div class="thumbs">${imgs.map((u, i) =>
            `<img src="${esc(u)}" alt="" data-thumb="${i}" class="${i === gi ? 'on' : ''}">`).join('')}
          </div>
        </div>

        <div class="info">
          <div class="badges static">${badgesHTML(ad).replace('<div class="badges">', '').slice(0, -6)}</div>
          <h1 class="dtitle">${esc(tr(ad.title))}</h1>
          <div class="dprice">${esc(money(ad))}</div>
          <div class="dmeta">
            ${cat ? `<span style="color:${cat.color}"><i class="fa-solid ${cat.icon}"></i> ${esc(tr(cat.name))}</span>` : ''}
            <span><i class="fa-solid fa-location-dot"></i> ${esc(city ? tr(city.name) : '')}</span>
            <span><i class="fa-regular fa-clock"></i> ${esc(ago(ad.createdAt))}</span>
            <span><i class="fa-regular fa-eye"></i> ${digits(ad.views || 0)} ${t('views')}</span>
          </div>
          ${ad.sold ? `<div class="notice">${t('sold.notice')}</div>` : ''}

          <div class="actions">
            <a class="btn call" href="tel:${esc(c.tel)}"><i class="fa-solid fa-phone"></i> ${t('call')}</a>
            <a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink)}"><i class="fa-brands fa-whatsapp"></i> ${t('wa')}</a>
            <button class="btn ghost" data-share><i class="fa-solid fa-share-nodes"></i> ${t('share')}</button>
          </div>

          <h2 class="sec">${t('specs')}</h2>
          <table class="specs"><tbody>${specs}</tbody></table>

          <h2 class="sec">${t('desc')}</h2>
          <p class="desc">${esc(tr(ad.desc))}</p>

          <h2 class="sec">${t('seller')}</h2>
          <div class="seller">
            <div class="av"><i class="fa-solid ${s.type === 'shop' ? 'fa-store' : 'fa-user'}"></i></div>
            <div>
              <strong>${esc(s.name || '')}</strong>
              ${s.verified ? `<span class="ver"><i class="fa-solid fa-circle-check"></i> ${t('verified')}</span>` : ''}
              <div class="muted">${t(s.type === 'shop' ? 'seller.shop' : 'seller.private')}</div>
            </div>
          </div>
        </div>
      </div>

      ${similar.length ? `
        <h2 class="sec similar">${t('similar')}</h2>
        <div class="grid">${similar.map(card).join('')}</div>` : ''}
    </main>`;
  }

  /* ---------- ۸. روټینګ او رندر ---------- */
  function parseRoute() {
    const m = location.hash.match(/^#\/ad\/(\d+)/);
    return m ? { route: 'ad', id: m[1] } : { route: 'list' };
  }

  function app() {
    let el = document.getElementById('app');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app';
      document.body.appendChild(el);
    }
    return el;
  }

  function render() {
    const r = parseRoute();
    const root = app();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';

    if (r.route === 'ad') {
      const ad = D.adById(r.id);
      if (ad && state.openedId !== ad.id) {
        ad.views = (ad.views || 0) + 1;   // یوځل د خلاصولو په وخت
        state.openedId = ad.id;
        state.gi = 0;
        state.zoom = false;
      }
      document.title = ad ? tr(ad.title) + ' | ' + SITE.name : SITE.name;
      root.innerHTML = adView(r.id);
    } else {
      state.openedId = null;
      document.title = SITE.name;
      root.innerHTML = listView();
      renderChips();
      renderResults();
    }
  }

  function setLang(l) {
    state.lang = l;
    setLS(LANG_KEY, l);
    render();
  }

  function step(d) {
    const ad = D.adById(state.openedId);
    if (!ad) return;
    const n = (ad.images && ad.images.length) || 1;
    state.gi = (state.gi + d + n) % n;
    state.zoom = false;
    render();
  }

  /* ---------- ۹. شیر کول او toast ---------- */
  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  async function shareAd(ad) {
    if (!ad) return;
    const url = adLink(ad);
    if (navigator.share) {
      try { await navigator.share({ title: tr(ad.title), url: url }); return; }
      catch (e) { return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t('copied'));
    } catch (e) {
      window.prompt(t('share'), url);
    }
  }

  /* ---------- ۱۰. پېښې (events) ---------- */
  let qTimer = null;

  document.addEventListener('click', (e) => {
    const el = e.target.closest(
      '[data-lang],[data-cat],[data-open],[data-more],[data-back],[data-thumb],[data-step],[data-zoom],[data-share]'
    );
    if (!el) return;

    if (el.hasAttribute('data-lang')) { setLang(el.dataset.lang); return; }

    if (el.hasAttribute('data-cat')) {
      state.cat = el.dataset.cat;
      state.page = 1;
      renderChips();
      renderResults();
      return;
    }

    if (el.hasAttribute('data-open')) {
      location.hash = '#/ad/' + el.dataset.open;
      return;
    }

    if (el.hasAttribute('data-more')) {
      state.page++;
      renderResults();
      return;
    }

    if (el.hasAttribute('data-back')) {
      location.hash = '#/';
      return;
    }

    if (el.hasAttribute('data-thumb')) {
      state.gi = Number(el.dataset.thumb);
      state.zoom = false;
      render();
      return;
    }

    if (el.hasAttribute('data-step')) {
      step(Number(el.dataset.step));
      return;
    }

    if (el.hasAttribute('data-zoom')) {
      state.zoom = !state.zoom;
      render();
      return;
    }

    if (el.hasAttribute('data-share')) {
      shareAd(D.adById(state.openedId));
    }
  });

  document.addEventListener('input', (e) => {
    const f = e.target.dataset && e.target.dataset.filter;
    if (!f) return;

    if (f === 'q') {
      const v = e.target.value;
      clearTimeout(qTimer);
      qTimer = setTimeout(() => {
        state.q = v.trim();
        state.page = 1;
        renderResults();
      }, 250);
    } else if (f === 'city') {
      state.city = e.target.value;
      state.page = 1;
      renderResults();
    } else if (f === 'sort') {
      state.sort = e.target.value;
      state.page = 1;
      renderResults();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.closest) return;
    const el = e.target.closest('[data-open]');
    if (el) location.hash = '#/ad/' + el.dataset.open;
  });

  // عکس خراب شو -> placeholder
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && img.src !== D.PLACEHOLDER && !img.dataset.fb) {
      img.dataset.fb = '1';
      img.src = D.PLACEHOLDER;
    }
  }, true);

  window.addEventListener('hashchange', () => {
    render();
    if (parseRoute().route === 'ad') window.scrollTo(0, 0);
  });

  /* ---------- ۱۱. سټایل (CSS) ---------- */
  const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:Tahoma,Arial,sans-serif;background:#f1f5f9;color:#0f172a;line-height:1.6}
a{color:inherit}
.wrap{max-width:1200px;margin:0 auto;padding:0 16px}
.top{background:#fff;border-bottom:1px solid #e2e8f0;position:sticky;top:0;z-index:20}
.top .wrap{display:flex;justify-content:space-between;align-items:center;height:60px}
.brand{font-weight:800;font-size:20px;color:#2563eb;text-decoration:none}
.langs{display:flex;gap:6px}
.lang{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit;font-size:13px}
.lang.on{background:#2563eb;color:#fff;border-color:#2563eb}
main.wrap{padding-top:20px;padding-bottom:40px}
.hero h1{margin:0;font-size:26px}
.hero p{margin:4px 0 16px;color:#64748b}
.tools{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px}
.tools input,.tools select{padding:10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;background:#fff;width:100%}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0}
.chip{white-space:nowrap;border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit;font-size:14px}
.chip.on{background:#0f172a;color:#fff;border-color:#0f172a}
.count{color:#64748b;margin:4px 0 12px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.card{background:#fff;border-radius:14px;overflow:hidden;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.08);transition:transform .15s}
.card:hover{transform:translateY(-3px)}
.thumb{position:relative;aspect-ratio:4/3;background:#e2e8f0}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.cbody{padding:10px 12px}
.cat{font-size:12px;font-weight:700}
.cbody h3{font-size:15px;margin:4px 0;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.price{font-weight:800;color:#0f766e;font-size:16px}
.meta{display:flex;justify-content:space-between;gap:8px;color:#64748b;font-size:12px;margin-top:6px}
.badges{position:absolute;top:8px;inset-inline-start:8px;display:flex;gap:4px;flex-wrap:wrap}
.badges.static{position:static;margin-bottom:6px}
.b{padding:3px 9px;border-radius:999px;font-size:12px;color:#fff;font-weight:700}
.b-feat{background:#f59e0b}.b-new{background:#16a34a}.b-sold{background:#dc2626}.b-del{background:#0ea5e9}
.is-sold .thumb img{filter:grayscale(.6);opacity:.8}
.empty{text-align:center;padding:50px 10px;color:#64748b;font-size:18px}
.empty i{font-size:40px;display:block;margin-bottom:10px}
.more{text-align:center;margin:20px 0}
.btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:10px;padding:10px 16px;background:#2563eb;color:#fff;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}
.btn.ghost{background:#fff;color:#0f172a;border:1px solid #cbd5e1}
.btn.wa{background:#16a34a}
.btn.call{background:#0f766e}
.detail{display:grid;grid-template-columns:1.1fr 1fr;gap:24px;background:#fff;border-radius:16px;padding:18px;margin-top:12px}
.stage{position:relative;background:#0f172a;border-radius:12px;overflow:hidden;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center}
.stage img#mainImg{max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in}
.stage.zoom{display:block;overflow:auto}
.stage.zoom img#mainImg{max-width:none;width:180%;height:auto;cursor:zoom-out}
.nav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(15,23,42,.6);color:#fff;border:0;width:38px;height:38px;border-radius:50%;cursor:pointer;z-index:2}
.nav.prev{inset-inline-start:8px}
.nav.next{inset-inline-end:8px}
.cnt{position:absolute;bottom:8px;inset-inline-end:8px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;padding:2px 8px;border-radius:8px}
.thumbs{display:flex;gap:6px;margin-top:8px;overflow-x:auto}
.thumbs img{width:64px;height:48px;object-fit:cover;border-radius:8px;cursor:pointer;opacity:.6;border:2px solid transparent;flex:none}
.thumbs img.on{opacity:1;border-color:#2563eb}
.dtitle{font-size:22px;margin:6px 0;line-height:1.5}
.dprice{font-size:26px;font-weight:800;color:#0f766e}
.dmeta{display:flex;flex-wrap:wrap;gap:12px;color:#64748b;font-size:14px;margin:8px 0}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.sec{font-size:17px;margin:20px 0 8px;border-bottom:2px solid #e2e8f0;padding-bottom:6px}
.specs{width:100%;border-collapse:collapse;font-size:14px}
.specs th,.specs td{padding:8px;border-bottom:1px solid #f1f5f9;text-align:start}
.specs th{color:#64748b;font-weight:600;width:40%}
.desc{white-space:pre-line;font-size:15px}
.seller{display:flex;gap:12px;align-items:center;border:1px solid #e2e8f0;border-radius:12px;padding:12px}
.av{width:44px;height:44px;border-radius:50%;background:#e0e7ff;display:flex;align-items:center;justify-content:center;color:#4f46e5;flex:none}
.ver{color:#16a34a;font-size:13px;margin-inline-start:6px}
.muted{color:#64748b;font-size:13px}
.notice{background:#fef2f2;color:#991b1b;padding:10px 12px;border-radius:10px;margin:10px 0;font-weight:700}
.similar{margin-top:24px}
#toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(80px);background:#0f172a;color:#fff;padding:10px 18px;border-radius:10px;transition:transform .25s;z-index:50}
#toast.show{transform:translateX(-50%) translateY(0)}
@media (max-width:760px){
  .detail{grid-template-columns:1fr}
  .tools{grid-template-columns:1fr}
  .dtitle{font-size:19px}
}`;

  /* ---------- ۱۲. پیل ---------- */
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  // د image error فالبک په capture کې دی، نو لومړی render
  render();

})();
