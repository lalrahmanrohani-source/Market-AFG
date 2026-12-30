// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/pwa.js
   PWA: سرویس ورکر فعالول · د manifest او Apple آیکونونو لینکونه
   د «اپ نصب کړه» بینر (Android / کمپیوټر) · د iPhone لارښوونه
   د «نوې نسخه» بار · آفلاین / آنلاین پیغامونه
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Constants ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const KEY_DISMISS   = 'marketafg_pwa_dismiss';
  const KEY_INSTALLED = 'marketafg_pwa_installed';
  const DISMISS_DAYS  = 14;      // له «وروسته» څخه څو ورځې وروسته بیا وښودل شي
  const SHOW_DELAY    = 7000;    // بینر څو ثانیې وروسته راځي
  const ua = navigator.userAgent || '';
  const isIOS    = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|opios|android/i.test(ua);
  const standalone = () => (global.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  /* ---------- 2. Texts: [پښتو, دری, English] ---------- */
  const LI = { ps: 0, fa: 1, en: 2 };
  const TX = {
    title:     ['Market AFG اپ نصب کړه', 'اپ Market AFG را نصب کنید', 'Install the Market AFG app'],
    text:      ['له هوم‌سکرین څخه سمدستي خلاصېږي – بې انټرنیټه هم ساتل شوي اعلانونه ګوره', 'از صفحه اصلی فوراً باز می‌شود – بدون انترنت هم اعلانات ذخیره‌شده را ببینید', 'Opens instantly from your home screen – even shows saved ads offline'],
    install:   ['نصب کړه', 'نصب', 'Install'],
    later:     ['وروسته', 'بعداً', 'Later'],
    iosText:   ['په Safari کې لاندې د شریکولو تڼۍ', 'در Safari دکمه اشتراک‌گذاری', 'In Safari, tap the Share button'],
    iosText2:  ['ووهه، بیا «Add to Home Screen» انتخاب کړه.', 'را بزنید، سپس «Add to Home Screen» را انتخاب کنید.', 'then choose "Add to Home Screen".'],
    gotIt:     ['پوه شوم', 'فهمیدم', 'Got it'],
    footer:    ['اپ نصب کړه', 'نصب اپ', 'Install app'],
    installed: ['اپ نصب شو ✓ له هوم‌سکرین څخه یې خلاص کړه', 'اپ نصب شد ✓ از صفحه اصلی بازش کنید', 'App installed ✓ Open it from your home screen'],
    offline:   ['انټرنیټ نشته – ساتل شوي اعلانونه ښودل کېږي', 'انترنت قطع است – اعلانات ذخیره‌شده نمایش داده می‌شود', "You're offline – showing saved ads"],
    online:    ['انټرنیټ بېرته راغی ✓', 'انترنت وصل شد ✓', 'Back online ✓'],
    update:    ['د سایټ نوې نسخه چمتو ده', 'نسخه جدید سایت آماده است', 'A new version of the site is ready'],
    refresh:   ['تازه کړه', 'به‌روزرسانی', 'Refresh']
  };
  const tx = (k) => { const r = TX[k], l = (global.I18N && I18N.lang) || 'ps'; return r ? (r[LI[l]] || r[0]) : k; };

  /* ---------- 3. Head tags (manifest · Apple) ---------- */
  function head(tag, attrs) {
    const el = document.createElement(tag);
    Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    document.head.appendChild(el);
  }
  if (!$('link[rel="manifest"]'))         head('link', { rel: 'manifest', href: 'manifest.json' });
  if (!$('link[rel="apple-touch-icon"]')) head('link', { rel: 'apple-touch-icon', href: 'apple-touch-icon.png' });
  head('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  head('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  head('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'default' });
  head('meta', { name: 'apple-mobile-web-app-title', content: 'Market AFG' });

  /* ---------- 4. Styles ---------- */
  const css = document.createElement('style');
  css.textContent =
    '.pwa-banner{position:fixed;left:14px;right:14px;bottom:14px;z-index:1500;max-width:540px;margin:0 auto;background:var(--surface);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow-lg);padding:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;transform:translateY(150%);transition:transform .45s var(--ease)}' +
    '.pwa-banner.show{transform:none}' +
    '.pwa-banner img{width:50px;height:50px;border-radius:14px;flex-shrink:0}' +
    '.pwa-banner-text{flex:1;min-width:160px}' +
    '.pwa-banner-text b{display:block;font-size:.95rem;margin-bottom:2px}' +
    '.pwa-banner-text span{display:block;font-size:.8rem;color:var(--text-2);line-height:1.55}' +
    '.pwa-banner-text i{color:var(--primary)}' +
    '.pwa-banner-actions{display:flex;gap:8px;margin-inline-start:auto}' +
    '.pwa-banner .btn{padding:9px 16px;font-size:.85rem;border-radius:10px}' +
    '.pwa-close{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:var(--text-3);background:var(--surface-2);flex-shrink:0}' +
    '.pwa-close:hover{background:var(--border);color:var(--text)}' +
    'body.pwa-banner-open .back-top{bottom:120px}body.pwa-banner-open .toast{bottom:130px}' +
    '.pwa-update{position:fixed;top:12px;left:50%;transform:translate(-50%,-150%);z-index:4500;background:#0b4f49;color:#fff;border-radius:999px;padding:8px 12px;display:flex;align-items:center;gap:10px;box-shadow:var(--shadow-lg);font-size:.88rem;font-weight:600;white-space:nowrap;max-width:calc(100vw - 24px);transition:transform .45s var(--ease)}' +
    '.pwa-update.show{transform:translate(-50%,0)}' +
    '.pwa-update .btn{padding:7px 14px;font-size:.82rem}' +
    '.pwa-update .pwa-close{background:rgba(255,255,255,.15);color:#fff;width:28px;height:28px}' +
    '@media (display-mode: standalone){.back-top{bottom:calc(28px + env(safe-area-inset-bottom))}.footer-bottom{padding-bottom:calc(20px + env(safe-area-inset-bottom))}}' +
    '@media (max-width:480px){.pwa-banner{padding:12px}.pwa-banner-actions{width:100%;margin:0}.pwa-banner-actions .btn{flex:1}}';
  document.head.appendChild(css);

  /* ---------- 5. Toast · storage ---------- */
  let toastTimer;
  function toast(msg, type, ms) {
    const tt = $('#toast');
    if (!tt) return;
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-wifi' : 'fa-circle-info';
    tt.className = 'toast' + (type ? ' ' + type : '');
    tt.innerHTML = '<i class="fa-solid ' + icon + '"></i><span></span>';
    tt.querySelector('span').textContent = msg;
    void tt.offsetWidth;
    tt.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => tt.classList.remove('show'), ms || 3200);
  }
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const del = (k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } };
  const dismissed = () => { const t = Number(get(KEY_DISMISS) || 0); return t > 0 && (Date.now() - t) < DISMISS_DAYS * 864e5; };

  /* ---------- 6. Install banner ---------- */
  let deferred = null, banner = null, mode = null;   // mode: 'android' (د نصب پوښتنه) | 'ios' (لارښوونه)
  function renderBanner() {
    if (!banner) return;
    const ios = mode === 'ios';
    $('.pwa-banner-text b', banner).textContent = tx('title');
    const span = $('.pwa-banner-text span', banner);
    if (ios) span.innerHTML = tx('iosText') + ' <i class="fa-solid fa-arrow-up-from-bracket"></i> ' + tx('iosText2');
    else span.textContent = tx('text');
    const bI = $('[data-pwa="install"]', banner), bL = $('[data-pwa="later"]', banner);
    bI.innerHTML = ios ? '<i class="fa-solid fa-check"></i> ' + tx('gotIt') : '<i class="fa-solid fa-download"></i> ' + tx('install');
    bL.textContent = tx('later');
    bL.hidden = ios;
  }
  function showBanner(m) {
    if (banner || standalone() || get(KEY_INSTALLED)) return;
    mode = m;
    banner = document.createElement('div');
    banner.className = 'pwa-banner';
    banner.innerHTML =
      '<img src="icon-192.png" alt="">' +
      '<div class="pwa-banner-text"><b></b><span></span></div>' +
      '<div class="pwa-banner-actions">' +
        '<button type="button" class="btn btn-primary" data-pwa="install"></button>' +
        '<button type="button" class="btn btn-ghost" data-pwa="later"></button>' +
      '</div>' +
      '<button type="button" class="pwa-close" data-pwa="close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>';
    document.body.appendChild(banner);
    renderBanner();
    document.body.classList.add('pwa-banner-open');
    requestAnimationFrame(() => requestAnimationFrame(() => banner.classList.add('show')));
  }
  function hideBanner(remember) {
    if (!banner) return;
    const b = banner; banner = null;
    b.classList.remove('show');
    document.body.classList.remove('pwa-banner-open');
    setTimeout(() => b.remove(), 500);
    if (remember) set(KEY_DISMISS, String(Date.now()));
  }
  async function install() {
    if (mode === 'ios' || !deferred) { hideBanner(true); return; }
    const p = deferred; deferred = null;
    hideBanner(false);
    try {
      p.prompt();                                              // د Chrome خپله د نصب کړکۍ
      const r = await p.userChoice;
      if (!r || r.outcome !== 'accepted') set(KEY_DISMISS, String(Date.now()));
    } catch (e) { /* ignore */ }
    footerLink(false);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.pwa-banner [data-pwa]');
    if (!b) return;
    if (b.dataset.pwa === 'install') install(); else hideBanner(true);
  });
  window.addEventListener('beforeinstallprompt', (e) => {      // Chrome: اپ د نصب وړ دی
    e.preventDefault();
    if (standalone()) return;
    deferred = e;
    del(KEY_INSTALLED);
    footerLink(true);
    if (!dismissed()) setTimeout(() => showBanner('android'), SHOW_DELAY);
  });
  window.addEventListener('appinstalled', () => {
    set(KEY_INSTALLED, '1');
    deferred = null;
    hideBanner(false);
    footerLink(false);
    toast(tx('installed'), 'success', 5000);
  });
  if (isIOS && isSafari && !standalone()) {                    // iPhone/iPad: د نصب پوښتنه نشته → لارښوونه
    footerLink(true);
    if (!dismissed()) setTimeout(() => showBanner('ios'), SHOW_DELAY + 3000);
  }

  /* ---------- 7. Footer link («اپ نصب کړه») ---------- */
  function footerLink(show) {
    let a = $('#pwaFooterInstall');
    if (!show || standalone() || get(KEY_INSTALLED)) { if (a) a.parentNode.remove(); return; }
    if (!a) {
      const h4 = $('.footer-col h4[data-i18n="footer.links"]');
      const ul = h4 && h4.parentNode.querySelector('ul');
      if (!ul) return;
      const li = document.createElement('li');
      a = document.createElement('a'); a.href = '#'; a.id = 'pwaFooterInstall';
      li.appendChild(a); ul.appendChild(li);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (deferred) { mode = 'android'; install(); }
        else if (isIOS) showBanner('ios');
      });
    }
    a.innerHTML = '<i class="fa-solid fa-download"></i> ' + tx('footer');
  }

  /* ---------- 8. «نوې نسخه» بار ---------- */
  let bar = null;
  function barText() { if (bar) { $('span', bar).textContent = tx('update'); $('.btn', bar).textContent = tx('refresh'); } }
  function showUpdateBar() {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'pwa-update';
    bar.innerHTML = '<i class="fa-solid fa-rotate"></i><span></span><button type="button" class="btn btn-light btn-sm"></button><button type="button" class="pwa-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>';
    document.body.appendChild(bar);
    barText();
    $('.btn', bar).onclick = () => location.reload();
    $('.pwa-close', bar).onclick = () => { bar.remove(); bar = null; };
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add('show')));
  }

  /* ---------- 9. Service worker ---------- */
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    const start = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
          document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
        })
        .catch((e) => console.warn('[pwa] service worker:', e));
    };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) showUpdateBar(); });
  }

  /* ---------- 10. Online / offline ---------- */
  window.addEventListener('offline', () => { document.body.classList.add('is-offline'); toast(tx('offline'), 'error', 5000); });
  window.addEventListener('online',  () => { document.body.classList.remove('is-offline'); toast(tx('online'), 'success', 3000); });
  if (navigator.onLine === false) { document.body.classList.add('is-offline'); setTimeout(() => toast(tx('offline'), 'error', 5000), 1500); }

  /* ---------- 11. Language · export ---------- */
  document.addEventListener('langchange', () => { renderBanner(); barText(); if ($('#pwaFooterInstall')) footerLink(true); });
  global.PWA = {
    install: () => { if (deferred) { mode = 'android'; install(); } else if (isIOS) showBanner('ios'); },
    get installable() { return !!deferred; }
  };

})(window);
