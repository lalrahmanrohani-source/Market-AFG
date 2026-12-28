// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/auth.js      (برخه ۱ له ۲)
   د مشتري حساب: نوی حساب · ننوتل · وتل · د سیشن ساتل
   ---------------------------------------------------------
   په راتلونکو فایلونو کې کارول (ادمین پینل، د اعلان خپرول):
     AUTH.loggedIn · AUTH.user · AUTH.profile · AUTH.isAdmin
     AUTH.request('POST', 'ads', {...})  -> د ننوتلي کاروونکي په نوم
     document.addEventListener('authchange', fn)
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Connection ---------- */
  const URL_  = (global.DB && DB.url) || 'https://rshliqgbootvkiegrkqg.supabase.co';
  const KEY   = (global.DB && DB.key) || 'sb_publishable_sWFPipNvpWMGjfaey5XOpw_6jAH9Nj5';
  const STORE = 'marketafg_session';
  const AUTH_URL = URL_ + '/auth/v1/';
  const REST_URL = URL_ + '/rest/v1/';

  /* ---------- 2. Texts (پښتو / دری / English) ---------- */
  const TX = {
    logout:      { ps: 'وتل', fa: 'خروج', en: 'Log out' },
    adminPanel:  { ps: 'ادمین پینل', fa: 'پنل ادمین', en: 'Admin panel' },
    welcome:     { ps: 'ښه راغلاست، {name}!', fa: 'خوش آمدید، {name}!', en: 'Welcome, {name}!' },
    created:     { ps: 'حساب جوړ شو – ښه راغلاست!', fa: 'حساب ساخته شد – خوش آمدید!', en: 'Account created – welcome!' },
    loggedOut:   { ps: 'له حساب څخه ووتلې', fa: 'از حساب خارج شدید', en: 'You have been logged out' },
    checkEmail:  { ps: 'حساب جوړ شو. خپل ایمیل وګوره او د تایید لینک کلک کړه، بیا ننوځه.',
                   fa: 'حساب ساخته شد. ایمیل خود را بررسی کنید و لینک تأیید را کلیک کنید، سپس وارد شوید.',
                   en: 'Account created. Check your email, click the confirmation link, then log in.' },
    errName:     { ps: 'خپل بشپړ نوم ولیکه (لږ تر لږه ۳ توري)', fa: 'نام کامل خود را بنویسید (حداقل ۳ حرف)', en: 'Please enter your full name (at least 3 characters)' },
    errPhone:    { ps: 'د مبایل شمېره سمه نه ده (بېلګه: 0700123456)', fa: 'شماره موبایل درست نیست (مثال: 0700123456)', en: 'Invalid mobile number (example: 0700123456)' },
    errInvalid:  { ps: 'ایمیل یا پټنوم سم نه دی', fa: 'ایمیل یا رمز عبور درست نیست', en: 'Incorrect email or password' },
    errExists:   { ps: 'دا ایمیل مخکې راجستر شوی – «ننوتل» وکاروه', fa: 'این ایمیل قبلاً ثبت شده – «ورود» را استفاده کنید', en: 'This email is already registered – please log in' },
    errConfirm:  { ps: 'ایمیل لا تایید شوی نه دی – خپل ایمیل وګوره', fa: 'ایمیل هنوز تأیید نشده – ایمیل خود را بررسی کنید', en: 'Email not confirmed yet – please check your inbox' },
    errPassword: { ps: 'پټنوم باید لږ تر لږه ۶ توري وي', fa: 'رمز عبور باید حداقل ۶ حرف باشد', en: 'Password must be at least 6 characters' },
    errEmail:    { ps: 'ایمیل سم نه دی', fa: 'ایمیل درست نیست', en: 'Invalid email address' },
    errRate:     { ps: 'ډېرې هڅې وشوې – لږ وروسته بیا هڅه وکړه', fa: 'تلاش‌های زیاد – کمی بعد دوباره امتحان کنید', en: 'Too many attempts – please try again in a moment' },
    errNetwork:  { ps: 'د انټرنیټ ستونزه – بیا هڅه وکړه', fa: 'مشکل انترنت – دوباره امتحان کنید', en: 'Network problem – please try again' },
    errGeneric:  { ps: 'ستونزه رامنځته شوه: {msg}', fa: 'مشکلی پیش آمد: {msg}', en: 'Something went wrong: {msg}' }
  };
  function tx(key, vars) {
    let s = I18N.pick(TX[key]) || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  /* ---------- 3. Session (په براوزر کې ساتل کېږي) ---------- */
  let session = null;        // { access_token, refresh_token, expires_at, user }
  let profile = null;        // { name, phone, role }
  let refreshTimer = null;
  let refreshing = null;

  const nowSec    = () => Math.floor(Date.now() / 1000);
  const expiresIn = () => (session ? session.expires_at - nowSec() : -1);

  function loadSession() {
    session = null;
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (s && s.access_token && s.refresh_token) session = s;
    } catch (e) { session = null; }
    scheduleRefresh();
  }
  function saveSession(s) {
    session = s || null;
    try {
      if (s) localStorage.setItem(STORE, JSON.stringify(s));
      else localStorage.removeItem(STORE);
    } catch (e) { /* private mode */ }
    scheduleRefresh();
  }
  function fromResponse(d) {
    if (!d || !d.access_token) return null;
    return {
      access_token:  d.access_token,
      refresh_token: d.refresh_token,
      expires_at:    Number(d.expires_at) || (nowSec() + (Number(d.expires_in) || 3600)),
      user:          d.user || (session && session.user) || null
    };
  }
  function clearAll() { saveSession(null); profile = null; }

  /* ---------- 4. HTTP ---------- */
  async function http(url, method, body, token, extra) {
    const headers = Object.assign({
      'apikey': KEY,
      'Authorization': 'Bearer ' + (token || KEY),
      'Accept': 'application/json'
    }, extra || {});
    const opts = { method: method, headers: headers };
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    let res;
    try { res = await fetch(url, opts); }
    catch (e) { throw { code: 'network', message: e.message }; }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = { message: text }; }
    if (!res.ok) {
      const msg = (data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + res.status);
      throw { code: (data && (data.error_code || data.error || data.code)) || '', status: res.status, message: String(msg) };
    }
    return data;
  }
  const authPost = (path, body, token) => http(AUTH_URL + path, 'POST', body, token);

  /* ---------- 5. Refresh · token · profile ---------- */
  function refreshSession() {
    if (!session || !session.refresh_token) return Promise.resolve(null);
    if (refreshing) return refreshing;
    refreshing = authPost('token?grant_type=refresh_token', { refresh_token: session.refresh_token })
      .then((d) => { saveSession(fromResponse(d)); return session; })
      .catch((e) => { if (e.code !== 'network') clearAll(); return null; })
      .finally(() => { refreshing = null; });
    return refreshing;
  }
  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    if (!session) return;
    const ms = Math.max(5000, (expiresIn() - 60) * 1000);
    refreshTimer = setTimeout(refreshSession, Math.min(ms, 2147483000));
  }
  async function token() {                                   // تل یو ژوندی ټوکن ورکوي
    if (!session) return null;
    if (expiresIn() < 60) await refreshSession();
    return session ? session.access_token : null;
  }
  async function loadProfile() {
    profile = null;
    if (!session || !session.user) return null;
    const tk = await token();
    if (!session) return null;
    try {
      const rows = await http(REST_URL + 'profiles?select=name,phone,role&id=eq.' + session.user.id, 'GET', undefined, tk);
      profile = (rows && rows[0]) || null;
    } catch (e) { profile = null; }
    if (!profile) {
      const m = session.user.user_metadata || {};
      profile = { name: m.name || '', phone: m.phone || '', role: 'user' };
    }
    return profile;
  }

  /* ---------- 6. نوی حساب · ننوتل · وتل ---------- */
  function normPhone(p) {
    let d = String(p || '')
      .replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
      .replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
      .replace(/\D/g, '');
    if (d.indexOf('0093') === 0) d = d.slice(4);
    else if (d.indexOf('93') === 0 && d.length === 11) d = d.slice(2);
    else if (d.indexOf('0') === 0 && d.length === 10) d = d.slice(1);
    if (/^7\d{8}$/.test(d)) return '+93' + d;                       // افغاني شمېره
    return (d.length >= 10 && d.length <= 15) ? '+' + d : null;     // نړیواله شمېره
  }
  const emit = () => document.dispatchEvent(new CustomEvent('authchange', {
    detail: { user: session ? session.user : null, profile: profile }
  }));

  async function signUp(name, email, password, phone) {
    name = String(name || '').trim();
    const ph = normPhone(phone);
    if (name.length < 3) throw { code: 'name' };
    if (!ph) throw { code: 'phone' };
    if (String(password || '').length < 6) throw { code: 'weak_password' };
    const d = await authPost('signup', {
      email: String(email || '').trim().toLowerCase(),
      password: password,
      data: { name: name, phone: ph }
    });
    if (d && d.access_token) {                               // سمدستي ننوتل (ایمیل تایید بند دی)
      saveSession(fromResponse(d));
      await loadProfile();
      emit();
      return { session: true };
    }
    if (d && d.id && Array.isArray(d.identities) && d.identities.length === 0) throw { code: 'user_already_exists' };
    return { session: false };                               // ایمیل تایید ته اړتیا ده
  }
  async function signIn(email, password) {
    const d = await authPost('token?grant_type=password', {
      email: String(email || '').trim().toLowerCase(),
      password: password
    });
    saveSession(fromResponse(d));
    await loadProfile();
    emit();
    return session;
  }
  async function signOut() {
    const tk = session && session.access_token;
    clearAll();
    emit();
    if (tk) authPost('logout', undefined, tk).catch(() => {});
  }

  function errorText(e) {
    const c = String((e && e.code) || ''), m = String((e && e.message) || '').toLowerCase(), st = e && e.status;
    if (c === 'name')    return tx('errName');
    if (c === 'phone')   return tx('errPhone');
    if (c === 'network') return tx('errNetwork');
    if (st === 429 || c.indexOf('rate_limit') >= 0 || m.indexOf('rate limit') >= 0 || m.indexOf('security purposes') >= 0) return tx('errRate');
    if (c === 'invalid_credentials' || c === 'invalid_grant' || m.indexOf('invalid login') >= 0) return tx('errInvalid');
    if (c === 'user_already_exists' || c === 'email_exists' || m.indexOf('already') >= 0) return tx('errExists');
    if (c === 'email_not_confirmed' || m.indexOf('not confirmed') >= 0) return tx('errConfirm');
    if (c === 'weak_password' || m.indexOf('password') >= 0) return tx('errPassword');
    if (c === 'validation_failed' || m.indexOf('email') >= 0) return tx('errEmail');
    return tx('errGeneric', { msg: (e && e.message) || '?' });
  }

  /* ===== د برخې ۱ پای — برخه ۲ همدلته لاندې پیسټ کړه ===== */
    /* =========================================================
     Market AFG — js/auth.js      (برخه ۲ له ۲ — وروستۍ)
     د هیډر کاروونکي مینو · فورمونه · پیغامونه · پیل (init)
     ========================================================= */

  /* ---------- 7. Helpers: toast · error box · open/close modal ---------- */
  let toastTimer;
  function toastMsg(msg, type) {
    const tt = document.getElementById('toast');
    if (!tt) return;
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';
    tt.className = 'toast' + (type ? ' ' + type : '');
    tt.innerHTML = '<i class="fa-solid ' + icon + '"></i><span></span>';
    tt.querySelector('span').textContent = msg;
    void tt.offsetWidth;
    tt.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => tt.classList.remove('show'), 3200);
  }
  function showError(msg, info) {
    const p = document.getElementById('authError');
    if (!p) return;
    p.textContent = msg || '';
    p.hidden = !msg;
    p.classList.toggle('info', !!info);
  }
  // موډل د app.js له لارې خلاصېږي/بندېږي (چې د سکرول قفل سم پاتې شي)
  function openAuth(tab) {
    const lb = document.getElementById('loginBtn');
    if (lb) lb.click();
    const tb = document.querySelector('#authModal .auth-tab[data-tab="' + (tab || 'login') + '"]');
    if (tb) tb.click();
    showError('');
  }
  function closeAuth() {
    const c = document.querySelector('#authModal [data-close]');
    if (c) c.click();
  }
  const isAdmin = () => !!(session && profile && profile.role === 'admin');
  function displayName() {
    const u = session && session.user, m = (u && u.user_metadata) || {};
    return String((profile && profile.name) || m.name || (u && u.email) || '').trim();
  }

  /* ---------- 8. Header user menu ---------- */
  function renderUser() {
    const loginBtn = document.getElementById('loginBtn');
    let menu = document.getElementById('userMenu');
    if (loginBtn) loginBtn.hidden = !!session;
    if (!session) { if (menu) menu.remove(); return; }
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'userMenu';
      menu.className = 'lang-switch user-menu';
      const parent = (loginBtn && loginBtn.parentNode) || document.querySelector('.header-actions');
      if (parent) parent.insertBefore(menu, loginBtn ? loginBtn.nextSibling : parent.firstChild);
    }
    const name = displayName() || 'User';
    menu.innerHTML =
      '<button type="button" class="lang-btn user-btn" aria-haspopup="true" aria-expanded="false">' +
        '<span class="user-avatar"></span><span class="user-name"></span><i class="fa-solid fa-chevron-down lang-caret"></i>' +
      '</button>' +
      '<ul class="lang-menu">' +
        (isAdmin() ? '<li><button type="button" data-act="admin"><i class="fa-solid fa-gauge-high"></i> ' + tx('adminPanel') + '</button></li>' : '') +
        '<li><button type="button" data-act="logout" class="danger"><i class="fa-solid fa-right-from-bracket"></i> ' + tx('logout') + '</button></li>' +
      '</ul>';
    menu.querySelector('.user-avatar').textContent = name.charAt(0).toUpperCase();
    menu.querySelector('.user-name').textContent = name;
  }
  function closeUserMenu() {
    const menu = document.getElementById('userMenu');
    if (!menu) return;
    menu.classList.remove('open');
    const b = menu.querySelector('.user-btn');
    if (b) b.setAttribute('aria-expanded', 'false');
  }

  /* ---------- 9. Events ---------- */
  // د ننوتلو / نوي حساب فورمونه (مخکې له app.js څخه نیول کېږي)
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!form || (form.id !== 'loginForm' && form.id !== 'registerForm')) return;
    e.preventDefault();
    e.stopPropagation();
    const btn = form.querySelector('button[type="submit"]');
    if (btn.classList.contains('loading')) return;
    const v = (n) => (form.querySelector('[name="' + n + '"]') || {}).value || '';
    showError('');
    btn.classList.add('loading');
    try {
      if (form.id === 'loginForm') {
        await signIn(v('email'), v('password'));
        form.reset();
        closeAuth();
        toastMsg(tx('welcome', { name: displayName() }), 'success');
      } else {
        const r = await signUp(v('name'), v('email'), v('password'), v('phone'));
        form.reset();
        if (r.session) { closeAuth(); toastMsg(tx('created'), 'success'); }
        else {
          const tb = document.querySelector('#authModal .auth-tab[data-tab="login"]');
          if (tb) tb.click();
          showError(tx('checkEmail'), true);
        }
      }
    } catch (err) {
      showError(errorText(err));
    } finally {
      btn.classList.remove('loading');
    }
  }, true);

  // «اعلان خپور کړه» بې له ننوتلو → د نوي حساب فورم
  document.addEventListener('click', (e) => {
    if (e.target.closest('#postAdBtn') && !session) {
      e.preventDefault();
      e.stopPropagation();
      openAuth('register');
    } else if (e.target.closest('#loginBtn, #authModal .auth-tab')) {
      showError('');
    }
  }, true);

  // د کاروونکي مینو (نوم → وتل / ادمین پینل)
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('userMenu');
    if (!menu) return;
    const btn = e.target.closest('#userMenu .user-btn');
    if (btn) {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      return;
    }
    const act = e.target.closest('#userMenu [data-act]');
    if (act) {
      closeUserMenu();
      if (act.dataset.act === 'logout') { signOut(); toastMsg(tx('loggedOut')); }
      else if (act.dataset.act === 'admin') location.href = 'admin.html';
      return;
    }
    if (!menu.contains(e.target)) closeUserMenu();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeUserMenu(); });
  document.addEventListener('langchange', renderUser);
  document.addEventListener('authchange', renderUser);
  window.addEventListener('storage', (e) => {              // په بل ټب کې ننوتل / وتل
    if (e.key !== STORE) return;
    loadSession();
    loadProfile().then(() => emit());
  });

  /* ---------- 10. Styles (کوچني، د هیډر مینو او پیغام بکس لپاره) ---------- */
  const css = document.createElement('style');
  css.textContent =
    '.user-avatar{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-light));color:#fff;display:grid;place-items:center;font-weight:800;font-size:.8rem;flex-shrink:0;font-family:var(--font-ltr)}' +
    '.user-menu .user-name{max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.user-menu .lang-menu{min-width:190px}.user-menu .lang-menu .danger{color:var(--danger)}' +
    '@media(max-width:600px){.user-menu .user-name,.user-menu .lang-caret{display:none}.user-menu .lang-btn{padding:7px 9px}}' +
    '#authError{text-align:center;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;margin-bottom:14px;font-size:.88rem;line-height:1.6}' +
    '#authError.info{color:#166534;background:#dcfce7;border-color:#bbf7d0}';
  document.head.appendChild(css);

  /* ---------- 11. Authenticated requests (د ادمین پینل / اعلان خپرولو لپاره) ---------- */
  async function rest(method, path, body, prefer) {
    const tk = await token();
    return http(REST_URL + path, method, body, tk, prefer ? { 'Prefer': prefer } : undefined);
  }
  async function authFetch(url, opts) {
    opts = opts || {};
    const tk = await token();
    const headers = Object.assign({ 'apikey': KEY, 'Authorization': 'Bearer ' + (tk || KEY) }, opts.headers || {});
    return fetch(url, Object.assign({}, opts, { headers: headers }));
  }

  /* ---------- 12. Init & export ---------- */
  async function init() {
    loadSession();
    if (session && expiresIn() < 120) await refreshSession();
    if (session) await loadProfile();
    emit();                                                  // → renderUser
  }
  const ready = new Promise((resolve) => {
    const go = () => init().then(resolve, resolve);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  });

  global.AUTH = {
    get loggedIn() { return !!session; },
    get user()     { return session ? session.user : null; },
    get profile()  { return profile; },
    get isAdmin()  { return isAdmin(); },
    token: token, rest: rest, fetch: authFetch,
    signIn: signIn, signUp: signUp, signOut: signOut,
    openAuth: openAuth, closeAuth: closeAuth, toast: toastMsg, errorText: errorText,
    reloadProfile: () => loadProfile().then((p) => { emit(); return p; }),
    url: URL_, key: KEY, ready: ready
  };

})(window);
