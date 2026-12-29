// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/myads.js      (برخه ۱ له ۲)
   «زما اعلانونه» د مشتري لپاره: لیست · حالت (په انتظار / خپور / رد / خرڅ)
   خرڅ شو / بیا فعالول · ژر سمون · حذف · په سایټ کې لیدل
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Constants ---------- */
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const KEY    = AUTH.key;
  const STORE  = AUTH.url + '/storage/v1/';
  const BUCKET = 'ad-images';
  const PUBLIC_PREFIX = STORE + 'object/public/' + BUCKET + '/';

  /* ---------- 2. Texts: [پښتو, دری, English] ---------- */
  const LI = { ps: 0, fa: 1, en: 2 };
  const TX = {
    menu:         ['زما اعلانونه', 'اعلانات من', 'My ads'],
    title:        ['زما اعلانونه', 'اعلانات من', 'My ads'],
    sub:          ['ستا ټول اعلانونه او د هغوی حالت', 'همه اعلانات شما و وضعیت آن‌ها', 'All your ads and their status'],
    summary:      ['{n} اعلانونه · {p} په انتظار', '{n} اعلان · {p} در انتظار', '{n} ads · {p} pending'],
    empty:        ['لا دې کوم اعلان نه دی خپور کړی', 'هنوز اعلانی نشر نکرده‌اید', "You haven't posted any ads yet"],
    postNow:      ['اعلان خپور کړه', 'نشر اعلان', 'Post an ad'],
    loading:      ['انتظار وکړه...', 'لطفاً صبر کنید...', 'Loading...'],
    st_pending:   ['په انتظار', 'در انتظار', 'Pending'],
    st_approved:  ['خپور شوی', 'نشر شده', 'Live'],
    st_rejected:  ['رد شوی', 'رد شده', 'Rejected'],
    st_sold:      ['خرڅ شوی', 'فروخته شده', 'Sold'],
    hintPending:  ['ادمین یې ګوري – له تایید وروسته په سایټ کې خپرېږي', 'ادمین آن را بررسی می‌کند – بعد از تأیید در سایت نشر می‌شود', 'Under review – it will appear on the site after approval'],
    hintRejected: ['رد شوی – «سمول» کلک کړه او بیا یې ولېږه، بیا کتل کېږي', 'رد شده – «ویرایش» را بزنید و دوباره بفرستید تا بررسی شود', 'Rejected – click "Edit" and resubmit for review'],
    view:         ['په سایټ کې وګوره', 'مشاهده در سایت', 'View on site'],
    sold:         ['خرڅ شو', 'فروخته شد', 'Mark as sold'],
    reactivate:   ['بیا فعال کړه', 'فعال‌سازی دوباره', 'Re-activate'],
    edit:         ['سمول', 'ویرایش', 'Edit'],
    del:          ['حذف', 'حذف', 'Delete'],
    views:        ['{n} لیدنې', '{n} بازدید', '{n} views'],
    confirmSold:  ['اعلان «خرڅ شوی» په نښه شي؟ په سایټ کې د «خرڅ شو» نښه ورباندې لګېږي – بیا یې فعالولی شې.', 'اعلان «فروخته شده» علامت زده شود؟ در سایت نشان «فروخته شد» می‌گیرد – بعداً می‌توانید دوباره فعالش کنید.', 'Mark as sold? It will show a "Sold" badge on the site – you can re-activate it later.'],
    confirmDel:   ['دا اعلان حذف شي؟ عکسونه یې هم حذف کېږي. دا کار بېرته نه کېږي.', 'این اعلان حذف شود؟ عکس‌ها هم حذف می‌شوند. این کار قابل بازگشت نیست.', 'Delete this ad? Its photos will also be deleted. This cannot be undone.'],
    msgSold:      ['اعلان «خرڅ شوی» شو ✓', 'اعلان «فروخته شده» شد ✓', 'Marked as sold ✓'],
    msgActive:    ['اعلان بیا فعال شو ✓', 'اعلان دوباره فعال شد ✓', 'Ad re-activated ✓'],
    msgDeleted:   ['اعلان حذف شو', 'اعلان حذف شد', 'Ad deleted'],
    msgSaved:     ['سمون ثبت شو ✓ اعلان له کتنې وروسته بیا خپرېږي', 'ویرایش ذخیره شد ✓ اعلان بعد از بررسی دوباره نشر می‌شود', 'Saved ✓ The ad will be published again after review'],
    msgSavedLive: ['سمون ثبت شو ✓', 'ویرایش ذخیره شد ✓', 'Changes saved ✓'],
    err:          ['ستونزه: {e}', 'خطا: {e}', 'Error: {e}'],
    editTitle:    ['د اعلان سمول', 'ویرایش اعلان', 'Edit ad'],
    editHint:     ['له سمون وروسته اعلان بیا کتل کېږي. د عکسونو د بدلولو لپاره اعلان حذف او بیا خپور کړه.', 'بعد از ویرایش، اعلان دوباره بررسی می‌شود. برای تغییر عکس‌ها، اعلان را حذف و دوباره نشر کنید.', 'After editing, the ad is reviewed again. To change photos, delete the ad and post it again.'],
    fTitle:       ['عنوان', 'عنوان', 'Title'],
    fDesc:        ['تفصیل', 'توضیحات', 'Description'],
    fPrice:       ['قیمت', 'قیمت', 'Price'],
    fPricePh:     ['خالي = د خبرو وړ', 'خالی = قابل مذاکره', 'Empty = negotiable'],
    fCurrency:    ['پیسې', 'واحد پول', 'Currency'],
    fPer:         ['د وخت په حساب', 'بر اساس زمان', 'Per period'],
    perNone:      ['نه (یو ځلي قیمت)', 'خیر (قیمت یک‌باره)', 'No (one-time)'],
    perMonth:     ['په میاشت', 'ماهانه', 'Per month'],
    fNeg:         ['د خبرو وړ', 'قابل مذاکره', 'Negotiable'],
    fDelivery:    ['ډیلیوري شته', 'ارسال دارد', 'Delivery available'],
    fName:        ['نوم', 'نام', 'Name'],
    fPhone:       ['د زنګ شمېره', 'شماره تماس', 'Phone'],
    fWa:          ['واټساپ', 'واتساپ', 'WhatsApp'],
    save:         ['ثبت کړه', 'ذخیره', 'Save'],
    back:         ['بېرته', 'بازگشت', 'Back'],
    errTitle:     ['عنوان ولیکه (لږ تر لږه ۵ توري)', 'عنوان بنویسید (حداقل ۵ حرف)', 'Enter a title (at least 5 characters)'],
    errPhone:     ['د اړیکې شمېره سمه نه ده (بېلګه: 0700123456)', 'شماره تماس درست نیست (مثال: 0700123456)', 'Invalid phone number (example: 0700123456)']
  };
  function tx(key, vars) {
    const row = TX[key];
    let s = row ? (row[LI[I18N.lang]] || row[0]) : key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function applyTx(root) {
    $$('[data-tx]', root).forEach((n) => { n.textContent = tx(n.getAttribute('data-tx')); });
    $$('[data-tx-ph]', root).forEach((n) => { n.placeholder = tx(n.getAttribute('data-tx-ph')); });
  }

  /* ---------- 3. Helpers ---------- */
  const esc  = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const pick = (o) => I18N.pick(o);
  const tri  = (r, b) => ({ ps: r[b + '_ps'] || '', fa: r[b + '_fa'] || '', en: r[b + '_en'] || '' });
  const toEn = (s) => String(s == null ? '' : s).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const errMsg = (e) => (e && (e.message || e.msg)) || String(e || '?');
  const toast  = (m, t) => AUTH.toast(m, t);
  const fixRow = (r) => { if (r && r.created_at) r.created_at = String(r.created_at).replace(/(\.\d{3})\d+/, '$1'); return r; };
  function normPhone(p) {                                     // 0700123456 → +93700123456
    let d = toEn(p).replace(/\D/g, '');
    if (!d) return null;
    if (d.indexOf('0093') === 0) d = d.slice(4);
    else if (d.indexOf('93') === 0 && d.length === 11) d = d.slice(2);
    else if (d.indexOf('0') === 0 && d.length === 10) d = d.slice(1);
    if (/^7\d{8}$/.test(d)) return '+93' + d;
    return (d.length >= 10 && d.length <= 15) ? '+' + d : null;
  }
  function priceText(a) {
    if (a.price === null || a.price === undefined || a.price === '') return I18N.t('ad.negotiable');
    if (Number(a.price) === 0) return I18N.t('ad.free');
    return I18N.num(a.price) + ' ' + I18N.t('cur.' + (a.currency || 'AFN')) + (a.per ? ' / ' + I18N.t(a.per) : '');
  }
  const provName    = (id) => { const p = (typeof DATA !== 'undefined') && DATA.cityById(id); return p ? pick(p.name) : (id || ''); };
  const placeholder = () => (typeof DATA !== 'undefined' && DATA.PLACEHOLDER) || '';
  function storagePath(url) {
    const s = String(url || '');
    return s.indexOf(PUBLIC_PREFIX) === 0 ? decodeURIComponent(s.slice(PUBLIC_PREFIX.length).split('?')[0]) : null;
  }
  async function storageRemove(paths) {                       // د حذف شوي اعلان عکسونه له بکس څخه پاکوي
    paths = (paths || []).filter(Boolean);
    if (!paths.length) return;
    try {
      const tk = await AUTH.token();
      await fetch(STORE + 'object/' + BUCKET, {
        method: 'DELETE',
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + (tk || KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: paths })
      });
    } catch (e) { console.warn('[myads] storage remove:', e); }
  }

  /* ---------- 4. Styles ---------- */
  const css = document.createElement('style');
  css.textContent =
    '.ma-dialog{max-width:760px;padding:28px 24px 18px}' +
    '.ma-head{text-align:center;margin-bottom:14px}' +
    '.ma-head .logo-icon{width:52px;height:52px;font-size:1.3rem;border-radius:16px;margin:0 auto 10px}' +
    '.ma-head h3{font-size:1.25rem;font-weight:800}.ma-head p{color:var(--text-2);font-size:.88rem;margin-top:4px}' +
    '#maError{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;text-align:center;font-size:.88rem;line-height:1.6;margin-bottom:12px}' +
    '.ma-summary{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;font-size:.88rem;font-weight:600;color:var(--text-2)}' +
    '.ma-list{display:flex;flex-direction:column;gap:10px}' +
    '.ma-row{display:flex;gap:12px;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px;animation:fadeIn .25s ease;transition:opacity var(--t)}' +
    '.ma-row.pending{border-inline-start:4px solid var(--accent)}.ma-row.rejected{border-inline-start:4px solid var(--danger)}' +
    '.ma-row.sold .ma-img{filter:grayscale(.75)}.ma-row.working{opacity:.5;pointer-events:none}' +
    '.ma-img{width:92px;height:70px;border-radius:10px;object-fit:cover;flex-shrink:0;background:var(--surface-2)}.ma-img[data-act]{cursor:pointer}' +
    '.ma-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}' +
    '.ma-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.ma-title{font-weight:700;font-size:.98rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}' +
    '.ma-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:.7rem;font-weight:700;white-space:nowrap}' +
    '.ma-pill.pending{background:var(--accent-soft);color:var(--accent-dark)}.ma-pill.approved{background:#dcfce7;color:#166534}' +
    '.ma-pill.rejected{background:#fee2e2;color:#991b1b}.ma-pill.sold{background:var(--surface-2);color:var(--text-2)}' +
    '.ma-meta{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.78rem;color:var(--text-3)}' +
    '.ma-meta span{display:inline-flex;align-items:center;gap:4px}.ma-meta i{font-size:.7rem;color:var(--primary)}' +
    '.ma-price{color:var(--primary);font-weight:800;font-size:.88rem}' +
    '.ma-hint{font-size:.78rem;color:var(--text-2);line-height:1.6}.ma-row.rejected .ma-hint{color:var(--danger)}' +
    '.ma-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}' +
    '.ma-actions button{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:9px;font-size:.78rem;font-weight:600;background:var(--surface-2);color:var(--text-2);transition:filter var(--t)}' +
    '.ma-actions button:hover{filter:brightness(.94)}' +
    '.ma-actions .primary{background:var(--primary-soft);color:var(--primary-dark)}.ma-actions .warn{background:var(--accent-soft);color:var(--accent-dark)}.ma-actions .danger{background:#fee2e2;color:#991b1b}' +
    '.ma-empty{text-align:center;padding:34px 10px;color:var(--text-2)}.ma-empty i{display:block;font-size:2.4rem;color:var(--text-3);margin-bottom:10px}.ma-empty p{margin-bottom:14px}' +
    '.ma-form{display:flex;flex-direction:column;gap:12px}' +
    '.ma-edit-title{font-size:1.05rem;font-weight:800;display:flex;align-items:center;gap:8px}.ma-edit-title i{color:var(--primary)}' +
    '.ma-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
    '.ma-checks{display:flex;gap:10px;flex-wrap:wrap}.ma-checks .filter-check{flex:1;min-width:140px;height:46px;margin:0}' +
    '.ma-form-actions{display:flex;gap:10px;position:sticky;bottom:-1px;background:var(--surface);padding:8px 0 2px;border-top:1px solid var(--border)}' +
    '.ma-form-actions .btn{flex:1;border-radius:var(--radius-sm)}' +
    '@media(max-width:600px){.ma-dialog{padding:22px 14px 12px}.ma-grid{grid-template-columns:1fr}.ma-img{width:72px;height:56px}.ma-actions button{padding:7px 9px}}';
  document.head.appendChild(css);

  /* ===== د برخې ۱ پای — برخه ۲ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/myads.js — برخه ۲ له ۲ (وروستۍ): موډل · لیست · عملونه · ژر سمون · مینو · پیل
     ========================================================= */

  /* ---------- 5. State · modal ---------- */
  const state = { open: false, ads: [], editing: null, editLang: 'ps', working: false };
  let modal = null, listView = null, listEl = null, editForm = null, errBox = null;
  const F = (n) => editForm.elements.namedItem(n);

  function build() {
    if (modal) return;
    modal = document.createElement('div');
    modal.id = 'myAdsModal';
    modal.className = 'modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="modal-backdrop" data-ma-close></div>' +
      '<div class="modal-dialog ma-dialog" role="dialog" aria-modal="true">' +
        '<button class="modal-close" type="button" data-ma-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' +
        '<div class="ma-head"><span class="logo-icon"><i class="fa-solid fa-rectangle-list"></i></span><h3 data-tx="title"></h3><p data-tx="sub"></p></div>' +
        '<p class="form-error" id="maError" hidden></p>' +
        '<div id="maListView">' +
          '<div class="ma-summary"><span id="maSummary"></span>' +
            '<button type="button" class="btn btn-primary btn-sm" id="maNew"><i class="fa-solid fa-plus"></i> <span data-tx="postNow"></span></button></div>' +
          '<div class="ma-list" id="maList"></div>' +
        '</div>' +
        '<form id="maEditForm" class="ma-form" autocomplete="off" novalidate hidden>' +
          '<h4 class="ma-edit-title"><i class="fa-solid fa-pen"></i> <span data-tx="editTitle"></span> <span class="num" id="maEditId"></span></h4>' +
          '<p class="ma-hint" data-tx="editHint"></p>' +
          '<div class="form-group"><label data-tx="fTitle"></label><input type="text" name="title" maxlength="140"></div>' +
          '<div class="form-group"><label data-tx="fDesc"></label><textarea name="desc" rows="4" maxlength="2000"></textarea></div>' +
          '<div class="ma-grid">' +
            '<div class="form-group"><label data-tx="fPrice"></label><input type="number" name="price" min="0" step="any" inputmode="decimal" data-tx-ph="fPricePh"></div>' +
            '<div class="form-group"><label data-tx="fCurrency"></label><select name="currency"><option value="AFN">AFN – افغانۍ</option><option value="USD">USD – $</option></select></div>' +
            '<div class="form-group"><label data-tx="fPer"></label><select name="per"><option value="" data-tx="perNone"></option><option value="unit.month" data-tx="perMonth"></option></select></div>' +
          '</div>' +
          '<div class="ma-checks">' +
            '<label class="filter-check"><input type="checkbox" name="negotiable"><span><i class="fa-solid fa-handshake"></i> <span data-tx="fNeg"></span></span></label>' +
            '<label class="filter-check"><input type="checkbox" name="delivery"><span><i class="fa-solid fa-truck-fast"></i> <span data-tx="fDelivery"></span></span></label>' +
          '</div>' +
          '<div class="ma-grid">' +
            '<div class="form-group"><label data-tx="fName"></label><input type="text" name="seller_name" maxlength="80"></div>' +
            '<div class="form-group"><label data-tx="fPhone"></label><input type="tel" name="seller_phone" placeholder="07xxxxxxxx"></div>' +
            '<div class="form-group"><label data-tx="fWa"></label><input type="tel" name="seller_whatsapp" placeholder="07xxxxxxxx"></div>' +
          '</div>' +
          '<div class="ma-form-actions">' +
            '<button type="submit" class="btn btn-primary" id="maSave"><i class="fa-solid fa-floppy-disk"></i> <span data-tx="save"></span></button>' +
            '<button type="button" class="btn btn-outline" id="maBack" data-tx="back"></button>' +
          '</div>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    listView = $('#maListView', modal);
    listEl   = $('#maList', modal);
    editForm = $('#maEditForm', modal);
    errBox   = $('#maError', modal);
    applyTx(modal);
  }
  function lock(on) {
    if (on) { document.body.classList.add('no-scroll'); return; }
    if (!document.querySelector('.modal.open, .lightbox.open')) document.body.classList.remove('no-scroll');
  }
  function showError(msg) { errBox.textContent = msg || ''; errBox.hidden = !msg; }
  function backToList() { state.editing = null; editForm.hidden = true; listView.hidden = false; showError(''); }
  function openModal() {
    build();
    if (!AUTH.loggedIn) { AUTH.openAuth('login'); return; }
    backToList();
    state.open = true;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    lock(true);
    $('.modal-dialog', modal).scrollTop = 0;
    load();
  }
  function closeModal() {
    if (!state.open) return;
    state.open = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    lock(false);
  }

  /* ---------- 6. Load & render ---------- */
  async function load() {
    const uid = AUTH.user && AUTH.user.id;
    if (!uid) return;
    listEl.innerHTML = '<div class="ma-empty"><i class="fa-solid fa-circle-notch fa-spin"></i><p>' + esc(tx('loading')) + '</p></div>';
    $('#maSummary', modal).textContent = '';
    try {
      const rows = await AUTH.rest('GET', 'ads?select=*&user_id=eq.' + uid + '&order=created_at.desc&limit=200');
      state.ads = (Array.isArray(rows) ? rows : []).map(fixRow);
      render();
    } catch (e) { listEl.innerHTML = ''; showError(tx('err', { e: errMsg(e) })); }
  }
  const actBtn = (act, icon, cls, label) =>
    '<button type="button" class="' + cls + '" data-act="' + act + '"><i class="fa-solid ' + icon + '"></i>' + esc(label) + '</button>';
  function rowHTML(a) {
    const st = a.status || 'pending', live = st === 'approved' || st === 'sold';
    const img = (Array.isArray(a.images) && a.images[0]) || placeholder();
    let acts = '';
    if (live) acts += actBtn('view', 'fa-arrow-up-right-from-square', 'primary', tx('view'));
    if (st === 'approved') acts += actBtn('sold', 'fa-tag', 'warn', tx('sold'));
    if (st === 'sold') acts += actBtn('active', 'fa-rotate-left', 'primary', tx('reactivate'));
    acts += actBtn('edit', 'fa-pen', '', tx('edit')) + actBtn('del', 'fa-trash', 'danger', tx('del'));
    const hint = st === 'pending' ? tx('hintPending') : st === 'rejected' ? tx('hintRejected') : '';
    return '<div class="ma-row ' + st + '" data-id="' + a.id + '">' +
      '<img class="ma-img" src="' + esc(img) + '" alt="" loading="lazy"' + (live ? ' data-act="view"' : '') + '>' +
      '<div class="ma-body">' +
        '<div class="ma-top"><span class="ma-title">' + esc(pick(tri(a, 'title')) || '#' + a.id) + '</span>' +
          '<span class="ma-pill ' + st + '">' + esc(tx('st_' + st)) + '</span></div>' +
        '<div class="ma-meta"><span class="ma-price">' + esc(priceText(a)) + '</span>' +
          '<span><i class="fa-solid fa-location-dot"></i>' + esc(provName(a.province_id)) + '</span>' +
          '<span><i class="fa-regular fa-clock"></i>' + esc(I18N.timeAgo(a.created_at)) + '</span>' +
          '<span><i class="fa-regular fa-eye"></i>' + esc(tx('views', { n: I18N.num(a.views || 0) })) + '</span>' +
          '<span><i class="fa-regular fa-images"></i>' + I18N.digits((a.images || []).length) + '</span></div>' +
        (hint ? '<div class="ma-hint">' + esc(hint) + '</div>' : '') +
        '<div class="ma-actions">' + acts + '</div>' +
      '</div></div>';
  }
  function render() {
    if (!modal) return;
    const n = state.ads.length, p = state.ads.filter((a) => a.status === 'pending').length;
    $('#maSummary', modal).textContent = n ? tx('summary', { n: I18N.digits(n), p: I18N.digits(p) }) : '';
    listEl.innerHTML = n ? state.ads.map(rowHTML).join('')
      : '<div class="ma-empty"><i class="fa-regular fa-folder-open"></i><p>' + esc(tx('empty')) + '</p>' +
        '<button type="button" class="btn btn-primary" id="maNewEmpty"><i class="fa-solid fa-plus"></i> ' + esc(tx('postNow')) + '</button></div>';
  }
  document.addEventListener('error', (e) => {               // که عکس خلاص نه شي
    const im = e.target;
    if (im && im.tagName === 'IMG' && im.closest && im.closest('#maList') && !im.dataset.fb) { im.dataset.fb = '1'; im.src = placeholder(); }
  }, true);

  /* ---------- 7. Actions: view · sold · re-activate · delete ---------- */
  const findAd = (id) => state.ads.find((x) => String(x.id) === String(id));
  async function patch(id, body) {
    const r = await AUTH.rest('PATCH', 'ads?id=eq.' + id, body, 'return=representation');
    const row = Array.isArray(r) ? r[0] : r;
    if (!row || !row.id) throw new Error('not saved');
    fixRow(row);
    const i = state.ads.findIndex((x) => String(x.id) === String(id));
    if (i >= 0) state.ads[i] = row; else state.ads.unshift(row);
    return row;
  }
  function syncSite(id, row) {                               // د سایټ لیست بې له ریلوډ تازه کول
    if (typeof DATA === 'undefined' || !global.DB) return;
    const i = DATA.ADS.findIndex((a) => String(a.id) === String(id));
    const live = row && (row.status === 'approved' || row.status === 'sold') ? DB.mapAd(row) : null;
    if (live) { if (i >= 0) DATA.ADS[i] = live; else DATA.ADS.unshift(live); }
    else if (i >= 0) DATA.ADS.splice(i, 1);
    else return;
    const s = document.getElementById('filterSort');
    if (s) s.dispatchEvent(new Event('change'));             // app.js لیست بیا رسموي
  }
  function viewAd(id) {
    closeModal();
    location.hash = '#ad-' + id;
    if (!(typeof DATA !== 'undefined' && DATA.adById(id))) location.reload();
  }
  async function onAction(id, act) {
    const a = findAd(id);
    if (!a || state.working) return;
    if (act === 'view') { viewAd(id); return; }
    if (act === 'edit') { openEdit(a); return; }
    if (act === 'del'  && !global.confirm(tx('confirmDel')))  return;
    if (act === 'sold' && !global.confirm(tx('confirmSold'))) return;
    const rowEl = listEl.querySelector('.ma-row[data-id="' + id + '"]');
    if (rowEl) rowEl.classList.add('working');
    state.working = true;
    showError('');
    try {
      if (act === 'del') {
        await AUTH.rest('DELETE', 'ads?id=eq.' + id);
        storageRemove((a.images || []).map(storagePath).filter(Boolean));
        state.ads = state.ads.filter((x) => String(x.id) !== String(id));
        syncSite(id, null);
        toast(tx('msgDeleted'));
      } else if (act === 'sold' || act === 'active') {
        const row = await patch(id, { status: act === 'sold' ? 'sold' : 'approved' });
        syncSite(id, row);
        toast(tx(act === 'sold' ? 'msgSold' : 'msgActive'), 'success');
      }
      render();
    } catch (e) {
      if (rowEl) rowEl.classList.remove('working');
      showError(tx('err', { e: errMsg(e) }));
    } finally { state.working = false; }
  }

  /* ---------- 8. Quick edit (ژر سمون) ---------- */
  function openEdit(a) {
    state.editing = a;
    state.editLang = [I18N.lang, 'ps', 'fa', 'en'].find((l) => a['title_' + l]) || I18N.lang;
    editForm.reset();
    F('title').value = a['title_' + state.editLang] || '';
    F('desc').value  = a['desc_'  + state.editLang] || '';
    F('price').value = (a.price === null || a.price === undefined) ? '' : a.price;
    F('currency').value = a.currency || 'AFN';
    F('per').value = a.per || '';
    F('negotiable').checked = !!a.negotiable;
    F('delivery').checked = !!a.delivery;
    F('seller_name').value = a.seller_name || '';
    F('seller_phone').value = a.seller_phone || '';
    F('seller_whatsapp').value = a.seller_whatsapp || '';
    $('#maEditId', modal).textContent = '#' + I18N.digits(a.id);
    showError('');
    listView.hidden = true;
    editForm.hidden = false;
    $('.modal-dialog', modal).scrollTop = 0;
  }
  async function saveEdit() {
    const a = state.editing;
    if (!a || state.working) return;
    const v = (n) => String(F(n).value == null ? '' : F(n).value).trim(), chk = (n) => !!F(n).checked;
    const title = v('title');
    if (title.length < 5) { showError(tx('errTitle')); F('title').focus(); return; }
    const phone = normPhone(v('seller_phone')), waRaw = v('seller_whatsapp'), wa = waRaw ? normPhone(waRaw) : null;
    if (!phone || (waRaw && !wa)) { showError(tx('errPhone')); F(phone ? 'seller_whatsapp' : 'seller_phone').focus(); return; }
    const p = toEn(v('price')), pn = Number(p);
    const body = {
      price: (p === '' || !isFinite(pn) || pn < 0) ? null : pn,
      currency: v('currency') || 'AFN', per: v('per') || null,
      negotiable: chk('negotiable'), delivery: chk('delivery'),
      seller_name: v('seller_name') || null, seller_phone: phone, seller_whatsapp: wa
    };
    body['title_' + state.editLang] = title;
    body['desc_' + state.editLang] = v('desc') || null;
    const btn = $('#maSave', modal);
    state.working = true; btn.classList.add('loading'); showError('');
    try {
      const row = await patch(a.id, body);
      syncSite(a.id, row);
      backToList();
      render();
      toast(tx(row.status === 'pending' ? 'msgSaved' : 'msgSavedLive'), 'success');
    } catch (e) { showError(tx('err', { e: errMsg(e) })); }
    finally { state.working = false; btn.classList.remove('loading'); }
  }

  /* ---------- 9. Menu item · events · init ---------- */
  function injectMenu() {                                    // د هیډر کاروونکي مینو کې «زما اعلانونه»
    const menu = document.querySelector('#userMenu .lang-menu');
    if (!menu || menu.querySelector('[data-act="myads"]')) return;
    const li = document.createElement('li');
    li.innerHTML = '<button type="button" data-act="myads"><i class="fa-solid fa-rectangle-list"></i> ' + esc(tx('menu')) + '</button>';
    menu.insertBefore(li, menu.firstChild);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('#userMenu [data-act="myads"]')) { openModal(); return; }
    if (!state.open) return;
    if (e.target.closest('#myAdsModal [data-ma-close]')) { closeModal(); return; }
    if (e.target.closest('#maNew, #maNewEmpty')) { closeModal(); if (global.POST) POST.open(); return; }
    if (e.target.closest('#maBack')) { backToList(); return; }
    const b = e.target.closest('#maList [data-act]');
    if (b) onAction(b.closest('.ma-row').dataset.id, b.dataset.act);
  });
  document.addEventListener('submit', (e) => { if (e.target && e.target.id === 'maEditForm') { e.preventDefault(); saveEdit(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !state.open) return;
    if (state.editing) backToList(); else closeModal();
  });
  document.addEventListener('authchange', (e) => {
    injectMenu();
    if (!(e.detail && e.detail.user) && state.open) closeModal();   // ووت → بندېږي
  });
  document.addEventListener('langchange', () => {
    injectMenu();
    if (!modal) return;
    applyTx(modal);
    if (state.open && !state.editing) render();
  });
  AUTH.ready.then(injectMenu);
  global.MYADS = { open: openModal, close: closeModal };

})(window);
