// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/post.js      (برخه ۱ له ۴)
   د مشتري «اعلان خپور کړه» فورم: متنونه · مرستندویه · ډیزاین
   مشتري اعلان له عکسونو سره لېږي → ستا په ادمین پینل کې
   «په انتظار» راځي → له تایید وروسته په سایټ کې خپرېږي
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
  const MAX_IMG = 10, MAX_SIDE = 1600, JPEG_Q = 0.85, MAX_FILE = 15 * 1024 * 1024, MAX_SPECS = 8;
  const SPEC_KEYS   = ['brand', 'model', 'year', 'condition', 'mileage', 'fuel', 'transmission', 'color', 'rooms', 'area', 'floor', 'storage', 'ram', 'size', 'material', 'type', 'warranty', 'age', 'quantity', 'salary', 'experience'];
  const SPEC_VALUES = ['spec.new', 'spec.likeNew', 'spec.used', 'spec.petrol', 'spec.diesel', 'spec.hybrid', 'spec.electric', 'spec.auto', 'spec.manual', 'spec.yes', 'spec.no', 'spec.fullTime', 'spec.partTime'];
  const UNITS       = ['', 'unit.km', 'unit.m2', 'unit.jerib', 'unit.gb', 'unit.years'];

  /* ---------- 2. Texts: [پښتو, دری, English] ---------- */
  const LI = { ps: 0, fa: 1, en: 2 };
  const TX = {
    title:        ['اعلان خپور کړه', 'نشر اعلان', 'Post an ad'],
    sub:          ['معلومات ډک کړه – اعلان له کتنې وروسته په سایټ کې خپرېږي', 'معلومات را پر کنید – اعلان بعد از بررسی در سایت نشر می‌شود', 'Fill in the details – your ad is published after review'],
    select:       ['— انتخاب کړه —', '— انتخاب کنید —', '— select —'],
    category:     ['کټګوري', 'کتگوری', 'Category'],
    province:     ['ولایت', 'ولایت', 'Province'],
    titleLabel:   ['عنوان', 'عنوان', 'Title'],
    titlePh:      ['مثلاً: ټویوټا کرولا ۲۰۱۵، ډېره پاکه', 'مثلاً: تویوتا کرولا ۲۰۱۵، بسیار پاک', 'e.g. Toyota Corolla 2015, very clean'],
    desc:         ['تفصیل', 'توضیحات', 'Description'],
    descPh:       ['د توکي حالت، ځانګړتیاوې، د اخیستلو شرایط...', 'حالت جنس، ویژگی‌ها، شرایط خرید...', 'Condition, features, terms...'],
    price:        ['قیمت', 'قیمت', 'Price'],
    pricePh:      ['خالي = د خبرو وړ', 'خالی = قابل مذاکره', 'Empty = negotiable'],
    currency:     ['پیسې', 'واحد پول', 'Currency'],
    per:          ['د وخت په حساب', 'بر اساس زمان', 'Per period'],
    perNone:      ['نه (یو ځلي قیمت)', 'خیر (قیمت یک‌باره)', 'No (one-time)'],
    perMonth:     ['په میاشت (کرایه / معاش)', 'ماهانه (کرایه / معاش)', 'Per month (rent / salary)'],
    negotiable:   ['د خبرو وړ', 'قابل مذاکره', 'Negotiable'],
    delivery:     ['ډیلیوري شته', 'ارسال دارد', 'Delivery available'],
    images:       ['عکسونه', 'عکس‌ها', 'Photos'],
    imgHint:      ['تر ۱۰ عکسونو – لومړی عکس اصلي دی', 'تا ۱۰ عکس – عکس اول اصلی است', 'Up to 10 photos – the first one is the cover'],
    imgPick:      ['عکسونه انتخاب کړه', 'انتخاب عکس‌ها', 'Choose photos'],
    cover:        ['اصلي', 'اصلی', 'Cover'],
    makeCover:    ['اصلي کړه', 'اصلی کن', 'Make cover'],
    remove:       ['لرې کړه', 'حذف', 'Remove'],
    specs:        ['مشخصات (اختیاري)', 'مشخصات (اختیاری)', 'Specifications (optional)'],
    specAdd:      ['اضافه کړه', 'افزودن', 'Add'],
    specValue:    ['ارزښت', 'مقدار', 'Value'],
    noUnit:       ['بې واحده', 'بدون واحد', 'No unit'],
    contact:      ['د اړیکې معلومات', 'معلومات تماس', 'Contact details'],
    name:         ['نوم', 'نام', 'Name'],
    phone:        ['د زنګ شمېره', 'شماره تماس', 'Phone number'],
    whatsapp:     ['واټساپ شمېره', 'شماره واتساپ', 'WhatsApp number'],
    whatsappHint: ['که واټساپ هماغه شمېره وي، خالي یې پرېږده. پېرودونکي مستقیم تا ته زنګ/پیغام کوي.', 'اگر واتساپ همان شماره است، خالی بگذارید. خریداران مستقیم به شما زنگ/پیام می‌زنند.', 'Leave empty if WhatsApp is the same number. Buyers call/message you directly.'],
    link:      ['لینک (اختیاري)', 'لینک (اختیاری)', 'Link (optional)'], 
    submit:       ['اعلان ولېږه', 'ارسال اعلان', 'Submit ad'],
    cancel:       ['لغوه', 'لغو', 'Cancel'],
    sent:         ['اعلان ولېږل شو ✓ له کتنې وروسته په سایټ کې خپرېږي', 'اعلان ارسال شد ✓ بعد از بررسی در سایت نشر می‌شود', 'Ad submitted ✓ It will appear on the site after review'],
    published:    ['اعلان خپور شو ✓', 'اعلان نشر شد ✓', 'Ad published ✓'],
    errTitle:     ['عنوان ولیکه (لږ تر لږه ۵ توري)', 'عنوان بنویسید (حداقل ۵ حرف)', 'Enter a title (at least 5 characters)'],
    errCat:       ['کټګوري او ولایت انتخاب کړه', 'کتگوری و ولایت را انتخاب کنید', 'Select a category and province'],
    errPhone:     ['د اړیکې شمېره سمه نه ده (بېلګه: 0700123456)', 'شماره تماس درست نیست (مثال: 0700123456)', 'Invalid phone number (example: 0700123456)'],
    errImgMax:    ['تر ټولو ډېر ۱۰ عکسونه', 'حداکثر ۱۰ عکس', 'Maximum 10 photos'],
    errImgType:   ['یوازې عکس (JPG, PNG, WEBP)', 'فقط عکس (JPG, PNG, WEBP)', 'Images only (JPG, PNG, WEBP)'],
    errImgBig:    ['عکس ډېر لوی دی (تر 15MB)', 'عکس خیلی بزرگ است (تا 15MB)', 'Image too large (max 15MB)'],
    errUpload:    ['د عکس اپلوډ ناکام شو', 'آپلود عکس ناموفق بود', 'Image upload failed'],
    errUploading: ['عکسونه لا اپلوډ کېږي – لږ صبر وکړه', 'عکس‌ها هنوز در حال آپلود است – کمی صبر کنید', 'Photos are still uploading – please wait'],
    errGeneric:   ['ستونزه: {e}', 'خطا: {e}', 'Error: {e}'],
    discard:      ['فورم بند شي؟ لیکل شوي معلومات او عکسونه له لاسه ځي.', 'فرم بسته شود؟ معلومات و عکس‌های واردشده از بین می‌رود.', 'Close the form? Your details and photos will be lost.']
  };
  function tx(key, vars) {
    const row = TX[key];
    let s = row ? (row[LI[I18N.lang]] || row[0]) : key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function applyTx(root) {
    root = root || document;
    $$('[data-tx]', root).forEach((n) => { n.textContent = tx(n.getAttribute('data-tx')); });
    $$('[data-tx-ph]', root).forEach((n) => { n.placeholder = tx(n.getAttribute('data-tx-ph')); });
  }

  /* ---------- 3. Helpers ---------- */
  const esc  = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const pick = (o) => I18N.pick(o);
  const toEn = (s) => String(s == null ? '' : s).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const norm = (s) => toEn(s).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim();
  const errMsg = (e) => (e && (e.message || e.msg)) || String(e || '?');
  const toast  = (m, t) => AUTH.toast(m, t);
  function normPhone(p) {                                   // 0700123456 → +93700123456
    let d = toEn(p).replace(/\D/g, '');
    if (!d) return null;
    if (d.indexOf('0093') === 0) d = d.slice(4);
    else if (d.indexOf('93') === 0 && d.length === 11) d = d.slice(2);
    else if (d.indexOf('0') === 0 && d.length === 10) d = d.slice(1);
    if (/^7\d{8}$/.test(d)) return '+93' + d;
    return (d.length >= 10 && d.length <= 15) ? '+' + d : null;
  }

  /* ---------- 4. Styles (د فورم ډیزاین) ---------- */
  const css = document.createElement('style');
  css.textContent =
    '.pf-dialog{max-width:720px;padding:30px 26px 22px}' +
    '.pf-head{text-align:center;margin-bottom:18px}' +
    '.pf-head .logo-icon{width:52px;height:52px;font-size:1.3rem;border-radius:16px;margin:0 auto 10px}' +
    '.pf-head h3{font-size:1.25rem;font-weight:800}.pf-head p{color:var(--text-2);font-size:.88rem;margin-top:4px}' +
    '.pf-form{display:flex;flex-direction:column;gap:14px}' +
    '.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pf-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}' +
    '.pf-checks{display:flex;gap:10px;flex-wrap:wrap}.pf-checks .filter-check{flex:1;min-width:150px;height:46px;margin:0}' +
    '.pf-section{border:1px solid var(--border);border-radius:14px;padding:14px}' +
    '.pf-section-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}' +
    '.pf-section-head label,.pf-label{font-size:.85rem;font-weight:600;color:var(--text-2)}' +
    '.pf-hint{font-size:.8rem;color:var(--text-3);line-height:1.6;margin-top:8px}.pf-section-head .pf-hint{margin:0}' +
    '.pf-drop{border:2px dashed #cbd5e1;border-radius:12px;padding:18px 12px;text-align:center;background:var(--bg);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:.85rem;color:var(--text-2);transition:border-color var(--t),background var(--t)}' +
    '.pf-drop:hover,.pf-drop.dragover{border-color:var(--primary);background:var(--primary-soft)}.pf-drop.full{opacity:.5;pointer-events:none}' +
    '.pf-drop>i{font-size:1.7rem;color:var(--primary)}' +
    '.pf-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:10px}.pf-thumbs:empty{display:none}' +
    '.pf-thumb{position:relative;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:var(--surface-2);border:2px solid var(--border)}' +
    '.pf-thumb img{width:100%;height:100%;object-fit:cover}.pf-thumb.uploading img{opacity:.4}.pf-thumb.error{border-color:var(--danger)}' +
    '.pf-thumb-cover{position:absolute;top:5px;inset-inline-start:5px;background:var(--primary);color:#fff;font-size:.6rem;font-weight:700;padding:2px 6px;border-radius:6px}' +
    '.pf-thumb-bar{position:absolute;left:0;bottom:0;height:4px;width:var(--p,0%);background:var(--primary);transition:width .25s}' +
    '.pf-thumb-tools{position:absolute;inset-inline-end:4px;top:4px;display:flex;gap:3px}' +
    '.pf-thumb-tools button{width:24px;height:24px;border-radius:6px;background:rgba(255,255,255,.92);color:var(--text);font-size:.65rem;display:grid;place-items:center}.pf-thumb-tools .danger{color:var(--danger)}' +
    '.pf-specs{display:flex;flex-direction:column;gap:8px}' +
    '.pf-spec{display:grid;grid-template-columns:1.1fr 1.4fr .9fr auto;gap:6px}' +
    '.pf-spec select,.pf-spec input{height:42px;border:2px solid var(--border);border-radius:10px;padding:0 10px;background:var(--surface);outline:0;font-size:.9rem;min-width:0}' +
    '.pf-spec select:focus,.pf-spec input:focus{border-color:var(--primary)}' +
    '.pf-spec button{width:42px;height:42px;border-radius:10px;background:var(--surface-2);color:var(--danger);display:grid;place-items:center}' +
    '.pf-actions{display:flex;gap:10px;flex-wrap:wrap;position:sticky;bottom:-1px;background:var(--surface);padding:8px 0 2px;border-top:1px solid var(--border)}' +
    '.pf-actions .btn{border-radius:var(--radius-sm);flex:1}' +
    '#pfError{background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:10px 12px;text-align:center;font-size:.88rem;line-height:1.6}' +
    '@media(max-width:600px){.pf-grid,.pf-grid-3{grid-template-columns:1fr}.pf-dialog{padding:24px 16px 14px}.pf-spec{grid-template-columns:1fr 1fr auto}.pf-spec .pf-spec-val{grid-column:1/-1;order:5}}';
  document.head.appendChild(css);

  /* ===== د برخې ۱ پای — برخه ۲ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/post.js — برخه ۲ له ۴: حالت · د فورم جوړښت · لیستونه · خلاصول / بندول
     ========================================================= */

  /* ---------- 5. State ---------- */
  const state = { open: false, images: [], uploads: 0, sess: 0, dirty: false, pendingOpen: false, sending: false };
  let modal = null, form = null, errBox = null, imgSeq = 0;
  const F = (name) => form.elements.namedItem(name);

  /* ---------- 6. Build the form modal (یو ځل جوړېږي) ---------- */
  function build() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'postModal';
    modal.className = 'modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="modal-backdrop" data-pf-close></div>' +
      '<div class="modal-dialog pf-dialog" role="dialog" aria-modal="true">' +
        '<button class="modal-close" type="button" data-pf-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' +
        '<div class="pf-head">' +
          '<span class="logo-icon"><i class="fa-solid fa-bullhorn"></i></span>' +
          '<h3 data-tx="title"></h3><p data-tx="sub"></p>' +
        '</div>' +
        '<p class="form-error" id="pfError" hidden></p>' +
        '<form class="pf-form" id="postForm" autocomplete="off" novalidate>' +
          '<div class="pf-grid">' +
            '<div class="form-group"><label data-tx="category"></label><select name="category_id" id="pfCat"></select></div>' +
            '<div class="form-group"><label data-tx="province"></label><select name="province_id" id="pfProv"></select></div>' +
          '</div>' +
          '<div class="form-group"><label data-tx="titleLabel"></label><input type="text" name="title" maxlength="140" data-tx-ph="titlePh"></div>' +
          '<div class="form-group"><label data-tx="desc"></label><textarea name="desc" rows="4" maxlength="2000" data-tx-ph="descPh"></textarea></div>' +
          '<div class="pf-grid pf-grid-3">' +
            '<div class="form-group"><label data-tx="price"></label><input type="number" name="price" min="0" step="any" inputmode="decimal" data-tx-ph="pricePh"></div>' +
            '<div class="form-group"><label data-tx="currency"></label><select name="currency"><option value="AFN">AFN – افغانۍ</option><option value="USD">USD – $</option></select></div>' +
           '<div class="form-group"><label data-tx="link"></label><input type="url" name="link" maxlength="500" placeholder="https://..." dir="ltr"></div>' +
            '<div class="form-group"><label data-tx="per"></label><select name="per"><option value="" data-tx="perNone"></option><option value="unit.month" data-tx="perMonth"></option></select></div>' +
          '</div>' +
          '<div class="pf-checks">' +
            '<label class="filter-check"><input type="checkbox" name="negotiable"><span><i class="fa-solid fa-handshake"></i> <span data-tx="negotiable"></span></span></label>' +
            '<label class="filter-check"><input type="checkbox" name="delivery"><span><i class="fa-solid fa-truck-fast"></i> <span data-tx="delivery"></span></span></label>' +
          '</div>' +
          '<div class="pf-section">' +
            '<div class="pf-section-head"><label><i class="fa-regular fa-images"></i> <span data-tx="images"></span></label><span class="pf-hint" id="pfImgCount">0 / 10</span></div>' +
            '<div class="pf-drop" id="pfDrop">' +
              '<input type="file" id="pfFile" accept="image/*" multiple hidden>' +
              '<i class="fa-solid fa-cloud-arrow-up"></i><span data-tx="imgHint"></span>' +
              '<button type="button" class="btn btn-outline btn-sm" id="pfPick"><i class="fa-solid fa-images"></i> <span data-tx="imgPick"></span></button>' +
            '</div>' +
            '<div class="pf-thumbs" id="pfThumbs"></div>' +
          '</div>' +
          '<div class="pf-section">' +
            '<div class="pf-section-head"><label><i class="fa-solid fa-list-check"></i> <span data-tx="specs"></span></label>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="pfSpecAdd"><i class="fa-solid fa-plus"></i> <span data-tx="specAdd"></span></button></div>' +
            '<div class="pf-specs" id="pfSpecs"></div>' +
          '</div>' +
          '<div class="pf-section">' +
            '<div class="pf-section-head"><label><i class="fa-solid fa-address-card"></i> <span data-tx="contact"></span></label></div>' +
            '<div class="pf-grid pf-grid-3">' +
              '<div class="form-group"><label data-tx="name"></label><input type="text" name="seller_name" maxlength="80"></div>' +
              '<div class="form-group"><label data-tx="phone"></label><input type="tel" name="seller_phone" placeholder="07xxxxxxxx"></div>' +
              '<div class="form-group"><label data-tx="whatsapp"></label><input type="tel" name="seller_whatsapp" placeholder="07xxxxxxxx"></div>' +
            '</div>' +
            '<p class="pf-hint" data-tx="whatsappHint"></p>' +
          '</div>' +
          '<div class="pf-actions">' +
            '<button type="submit" class="btn btn-primary" id="pfSubmit"><i class="fa-solid fa-paper-plane"></i> <span data-tx="submit"></span></button>' +
            '<button type="button" class="btn btn-outline" data-pf-close data-tx="cancel"></button>' +
          '</div>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    form = $('#postForm', modal);
    errBox = $('#pfError', modal);
    applyTx(modal);
    return modal;
  }

  /* ---------- 7. Selects: کټګورۍ او ولایتونه (له DATA څخه – ډیټابیس یې ډکوي) ---------- */
  function fillSelect(sel, items) {
    const cur = sel.value;
    sel.innerHTML = '<option value="">' + esc(tx('select')) + '</option>' +
      (items || []).map((it) => '<option value="' + esc(it.id) + '">' + esc(pick(it.name)) + '</option>').join('');
    sel.value = cur || '';
  }
  function fillSelects() {
    if (!modal || typeof DATA === 'undefined') return;
    fillSelect($('#pfCat', modal), DATA.CATEGORIES);
    fillSelect($('#pfProv', modal), DATA.PROVINCES);
  }

  /* ---------- 8. Open / close ---------- */
  function lock(on) {
    if (on) { document.body.classList.add('no-scroll'); return; }
    if (!document.querySelector('.modal.open, .lightbox.open')) document.body.classList.remove('no-scroll');
  }
  function showError(msg) {
    errBox.textContent = msg || '';
    errBox.hidden = !msg;
    if (msg) errBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function prefill() {                                       // نوم او شمېره له حساب څخه
    const p = AUTH.profile || {}, m = (AUTH.user && AUTH.user.user_metadata) || {};
    if (!F('seller_name').value)  F('seller_name').value  = p.name  || m.name  || '';
    if (!F('seller_phone').value) F('seller_phone').value = p.phone || m.phone || '';
  }
  function reset() {
    form.reset();
    resetImages();                                           // برخه ۳
    renderSpecs([]);                                         // برخه ۴
    showError('');
    state.dirty = false;
  }
  function openForm() {
    build();
    if (!AUTH.loggedIn) { state.pendingOpen = true; AUTH.openAuth('register'); return; }
    state.pendingOpen = false;
    if (!state.open) reset();
    (global.DB && DB.ready ? DB.ready : Promise.resolve()).then(fillSelects);
    prefill();
    state.open = true;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    lock(true);
    const dlg = $('.modal-dialog', modal);
    if (dlg) dlg.scrollTop = 0;
  }
  function closeForm(force) {
    if (!state.open) return;
    if (!force && (state.dirty || state.images.length) && !global.confirm(tx('discard'))) return;
    state.open = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    lock(false);
    cleanupUploads();                                        // برخه ۳: اپلوډ شوي خو نه لېږل شوي عکسونه له بکس څخه پاکوي
    reset();
  }
  document.addEventListener('click', (e) => {
    if (state.open && e.target.closest('#postModal [data-pf-close]')) closeForm(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.open) closeForm(false); });

  /* ===== د برخې ۲ پای — برخه ۳ همدلته لاندې پیسټ کړه ===== */


    /* =========================================================
     js/post.js — برخه ۳ له ۴: عکسونه (کوچني کول · اپلوډ · تمبنیلونه · اصلي · حذف · راکش)
     ========================================================= */

  /* ---------- 9. Storage (د عکسونو بکس) ---------- */
  async function storageRemove(paths) {
    paths = (paths || []).filter(Boolean);
    if (!paths.length) return;
    try {
      const tk = await AUTH.token();
      await fetch(STORE + 'object/' + BUCKET, {
        method: 'DELETE',
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + (tk || KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: paths })
      });
    } catch (e) { console.warn('[post] storage remove:', e); }
  }
  function uploadBlob(blob, path, onProgress) {
    return AUTH.token().then((tk) => new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', STORE + 'object/' + BUCKET + '/' + path);
      xhr.setRequestHeader('apikey', KEY);
      xhr.setRequestHeader('Authorization', 'Bearer ' + (tk || KEY));
      xhr.setRequestHeader('Content-Type', blob.type || 'image/jpeg');
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) { resolve(PUBLIC_PREFIX + path); return; }
        let msg = 'HTTP ' + xhr.status;
        try { const d = JSON.parse(xhr.responseText); msg = d.message || d.error || msg; } catch (e) { /* ignore */ }
        reject(new Error(msg));
      };
      xhr.onerror = () => reject(new Error('network'));
      xhr.send(blob);
    }));
  }

  /* ---------- 10. Resize before upload (تر 1600px، JPEG 85%) ---------- */
  function loadViaImg(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }
  function loadBitmap(file) {
    if (!global.createImageBitmap) return loadViaImg(file);
    return createImageBitmap(file, { imageOrientation: 'from-image' })
      .catch(() => createImageBitmap(file))
      .catch(() => loadViaImg(file));
  }
  async function shrink(file) {
    const bmp = await loadBitmap(file);
    const w = bmp.naturalWidth || bmp.width, h = bmp.naturalHeight || bmp.height;
    if (!w || !h) throw new Error('decode');
    const k = Math.min(1, MAX_SIDE / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
    const canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(bmp, 0, 0, cw, ch);
    if (bmp.close) bmp.close();
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', JPEG_Q));
    if (!blob) throw new Error('encode');
    return (k === 1 && file.type === 'image/jpeg' && file.size <= blob.size) ? file : blob;
  }

  /* ---------- 11. Image state & thumbnails ---------- */
  function resetImages() {
    state.sess++;                                              // زاړه (روان) اپلوډونه له پامه غورځول کېږي
    state.images.forEach((x) => { if (x.tempUrl) URL.revokeObjectURL(x.tempUrl); });
    state.images = [];
    state.uploads = 0;
    renderThumbs();
  }
  function cleanupUploads() {                                  // اپلوډ شوي خو نه لېږل شوي عکسونه له بکس څخه پاکوي
    const paths = state.images.map((x) => x.path).filter(Boolean);
    if (paths.length) storageRemove(paths);
  }
  function renderThumbs() {
    if (!modal) return;
    const n = state.images.length;
    $('#pfImgCount', modal).textContent = I18N.digits(n) + ' / ' + I18N.digits(MAX_IMG);
    $('#pfDrop', modal).classList.toggle('full', n >= MAX_IMG);
    $('#pfThumbs', modal).innerHTML = state.images.map((en, i) =>
      '<div class="pf-thumb ' + en.status + '" data-id="' + en.id + '">' +
        '<img src="' + esc(en.url || en.tempUrl) + '" alt="">' +
        (i === 0 ? '<span class="pf-thumb-cover">' + esc(tx('cover')) + '</span>' : '') +
        (en.status === 'uploading' ? '<span class="pf-thumb-bar" style="--p:' + en.progress + '%"></span>' : '') +
        '<div class="pf-thumb-tools">' +
          (i > 0 && en.status === 'done' ? '<button type="button" data-img="cover" title="' + esc(tx('makeCover')) + '" aria-label="' + esc(tx('makeCover')) + '"><i class="fa-solid fa-star"></i></button>' : '') +
          '<button type="button" class="danger" data-img="remove" title="' + esc(tx('remove')) + '" aria-label="' + esc(tx('remove')) + '"><i class="fa-solid fa-trash"></i></button>' +
        '</div>' +
      '</div>').join('');
  }
  function updateProgress(en) {
    const bar = modal && modal.querySelector('.pf-thumb[data-id="' + en.id + '"] .pf-thumb-bar');
    if (bar) bar.style.setProperty('--p', en.progress + '%');
  }
  function makeCover(id) {                                     // ★ = اصلي عکس (لومړی ځای)
    const i = state.images.findIndex((x) => x.id === id);
    if (i <= 0) return;
    const en = state.images.splice(i, 1)[0];
    state.images.unshift(en);
    renderThumbs();
  }
  function removeImage(id) {
    const i = state.images.findIndex((x) => x.id === id);
    if (i < 0) return;
    const en = state.images.splice(i, 1)[0];
    if (en.tempUrl) URL.revokeObjectURL(en.tempUrl);
    if (en.path) storageRemove([en.path]);                     // له بکس څخه هم پاک
    renderThumbs();
  }
  async function processFile(file) {
    if (!/^image\//.test(file.type))    { toast(tx('errImgType'), 'error'); return; }
    if (file.size > MAX_FILE)            { toast(tx('errImgBig'), 'error');  return; }
    if (state.images.length >= MAX_IMG)  { toast(tx('errImgMax'), 'error');  return; }
    const sess = state.sess;
    const en = { id: 'pf' + (++imgSeq), url: '', path: null, status: 'uploading', progress: 0, tempUrl: URL.createObjectURL(file) };
    state.images.push(en);
    state.uploads++;
    state.dirty = true;
    renderThumbs();
    try {
      const blob = await shrink(file);
      const uid = AUTH.user ? AUTH.user.id : null;
      if (!uid) throw new Error('login');
      const path = uid + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      const url = await uploadBlob(blob, path, (p) => { en.progress = p; updateProgress(en); });
      if (sess !== state.sess || state.images.indexOf(en) < 0) { storageRemove([path]); return; }   // فورم بند شو / عکس لرې شو
      en.url = url; en.path = path; en.status = 'done';
    } catch (e) {
      console.error('[post] upload:', e);
      en.status = 'error';
      if (sess === state.sess) toast(errMsg(e) === 'decode' ? tx('errImgType') : tx('errUpload') + ' – ' + errMsg(e), 'error');
    } finally {
      if (sess === state.sess) { state.uploads = Math.max(0, state.uploads - 1); renderThumbs(); }
    }
  }
  function addFiles(files) { Array.from(files || []).forEach(processFile); }

  /* ---------- 12. Image events (کلیک · انتخاب · راکش کول) ---------- */
  document.addEventListener('click', (e) => {
    if (!state.open) return;
    if (e.target.closest('#pfPick')) { $('#pfFile', modal).click(); return; }
    const drop = e.target.closest('#pfDrop');
    if (drop && !e.target.closest('button, input')) { $('#pfFile', modal).click(); return; }
    const b = e.target.closest('#pfThumbs [data-img]');
    if (b) {
      const id = b.closest('.pf-thumb').dataset.id;
      if (b.dataset.img === 'remove') removeImage(id); else makeCover(id);
    }
  });
  document.addEventListener('change', (e) => {
    if (state.open && e.target.id === 'pfFile') { addFiles(e.target.files); e.target.value = ''; }
  });
  ['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (!state.open) return;
    e.preventDefault();                                        // د فورم پر مهال فایل بل ځای نه خلاصېږي
    const drop = e.target.closest && e.target.closest('#pfDrop');
    if (drop) drop.classList.add('dragover');
  }));
  document.addEventListener('dragleave', (e) => {
    const drop = e.target.closest && e.target.closest('#pfDrop');
    if (drop && !drop.contains(e.relatedTarget)) drop.classList.remove('dragover');
  });
  document.addEventListener('drop', (e) => {
    if (!state.open) return;
    e.preventDefault();
    const drop = e.target.closest && e.target.closest('#pfDrop');
    if (drop) { drop.classList.remove('dragover'); addFiles(e.dataTransfer && e.dataTransfer.files); }
  });

  /* ===== د برخې ۳ پای — برخه ۴ همدلته لاندې پیسټ کړه ===== */
    /* =========================================================
     js/post.js — برخه ۴ له ۴ (وروستۍ): مشخصات · چک · لېږل · تڼۍ · حساب · ژبه · پیل
     ========================================================= */

  /* ---------- 13. Specs (مشخصات – اختیاري) ---------- */
  let specRev = {};
  function buildSpecValues() {                               // د ارزښتونو وړاندیز لیست (نوی، کارول شوی...) + د ژباړې نقشه
    let dl = document.getElementById('pfSpecValues');
    if (!dl) { dl = document.createElement('datalist'); dl.id = 'pfSpecValues'; document.body.appendChild(dl); }
    specRev = {};
    dl.innerHTML = SPEC_VALUES.map((k) => { const l = I18N.t(k); specRev[norm(l)] = k; return '<option value="' + esc(l) + '"></option>'; }).join('');
  }
  function specRowHTML(s) {
    const key = (s && s[0]) || SPEC_KEYS[0];
    let val = s ? s[1] : '';
    if (val && typeof val === 'object') val = pick(val);
    else if (typeof val === 'string' && val.indexOf('spec.') === 0) val = I18N.t(val);
    const unit = (s && s[2]) || '';
    return '<div class="pf-spec">' +
      '<select class="pf-spec-key" aria-label="' + esc(tx('specs')) + '">' +
        SPEC_KEYS.map((k) => '<option value="' + k + '"' + (k === key ? ' selected' : '') + '>' + esc(I18N.t('spec.' + k)) + '</option>').join('') +
      '</select>' +
      '<input class="pf-spec-val" type="text" list="pfSpecValues" maxlength="60" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(tx('specValue')) + '">' +
      '<select class="pf-spec-unit">' +
        UNITS.map((u) => '<option value="' + u + '"' + (u === unit ? ' selected' : '') + '>' + esc(u ? I18N.t(u) : tx('noUnit')) + '</option>').join('') +
      '</select>' +
      '<button type="button" data-spec="remove" aria-label="' + esc(tx('remove')) + '"><i class="fa-solid fa-xmark"></i></button>' +
    '</div>';
  }
  function renderSpecs(specs) {
    if (!modal) return;
    $('#pfSpecs', modal).innerHTML = (Array.isArray(specs) ? specs : []).slice(0, MAX_SPECS).map(specRowHTML).join('');
  }
  function collectSpecs() {
    if (!modal) return [];
    return $$('#pfSpecs .pf-spec', modal).map((row) => {
      const key = row.querySelector('.pf-spec-key').value, unit = row.querySelector('.pf-spec-unit').value;
      let val = row.querySelector('.pf-spec-val').value.trim();
      if (!val) return null;
      if (specRev[norm(val)]) val = specRev[norm(val)];                            // «نوی» → spec.new (په ۳ ژبو ښودل کېږي)
      else if (unit && /^\d+(\.\d+)?$/.test(toEn(val))) val = Number(toEn(val));   // 95000 + واحد → شمېره
      return unit ? [key, val, unit] : [key, val];
    }).filter(Boolean).slice(0, MAX_SPECS);
  }
  function addSpecRow() {
    const box = $('#pfSpecs', modal);
    if (box.children.length >= MAX_SPECS) return;
    box.insertAdjacentHTML('beforeend', specRowHTML(null));
    const inp = box.lastElementChild.querySelector('.pf-spec-val');
    if (inp) inp.focus();
    state.dirty = true;
  }
  document.addEventListener('click', (e) => {
    if (!state.open) return;
    if (e.target.closest('#pfSpecAdd')) { addSpecRow(); return; }
    const rm = e.target.closest('#pfSpecs [data-spec="remove"]');
    if (rm) { rm.closest('.pf-spec').remove(); state.dirty = true; }
  });
  document.addEventListener('keydown', (e) => {               // Enter په مشخصه کې = نوې کرښه (نه لېږل)
    if (state.open && e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.closest('#pfSpecs')) { e.preventDefault(); addSpecRow(); }
  });

  /* ---------- 14. Dirty tracking (د بندولو پر مهال پوښتنه) ---------- */
  ['input', 'change'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (state.open && e.target.closest && e.target.closest('#postForm')) state.dirty = true;
  }));

  /* ---------- 15. Notify (اوږد پیغام) ---------- */
  let toastTimer;
  function notify(msg, type, ms) {
    const tt = document.getElementById('toast');
    if (!tt) return;
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';
    tt.className = 'toast' + (type ? ' ' + type : '');
    tt.innerHTML = '<i class="fa-solid ' + icon + '"></i><span></span>';
    tt.querySelector('span').textContent = msg;
    void tt.offsetWidth;
    tt.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => tt.classList.remove('show'), ms || 3200);
  }

  /* ---------- 16. Submit (ډیټابیس ته لېږل) ---------- */
  async function submit() {
    if (state.sending || !modal) return;
    if (!AUTH.loggedIn) { closeForm(true); state.pendingOpen = true; AUTH.openAuth('login'); return; }
    if (state.uploads > 0) { showError(tx('errUploading')); return; }
    const v   = (n) => { const el = F(n); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
    const chk = (n) => { const el = F(n); return !!(el && el.checked); };
    const cat = v('category_id'), prov = v('province_id'), title = v('title');
    const phone = normPhone(v('seller_phone'));
    const waRaw = v('seller_whatsapp'), wa = waRaw ? normPhone(waRaw) : null;
    if (!cat || !prov)            { showError(tx('errCat'));   F(cat ? 'province_id' : 'category_id').focus(); return; }
    if (title.length < 5)         { showError(tx('errTitle')); F('title').focus(); return; }
    if (!phone || (waRaw && !wa)) { showError(tx('errPhone')); F(phone ? 'seller_whatsapp' : 'seller_phone').focus(); return; }

    const p = toEn(v('price')), pn = Number(p);
    const body = {
      user_id: AUTH.user.id,
      category_id: cat, province_id: prov,
      status: 'pending',                                      // ادمین یې په پینل کې تاییدوي (یا auto_approve)
      price: (p === '' || !isFinite(pn) || pn < 0) ? null : pn,
      currency: v('currency') || 'AFN',
      per: v('per') || null,
      negotiable: chk('negotiable'),
      delivery: chk('delivery'),
      images: state.images.filter((x) => x.status === 'done' && x.url).map((x) => x.url),
      specs: collectSpecs(),
      seller_name: v('seller_name') || null,
      seller_type: 'private',
      seller_phone: phone,
      seller_whatsapp: wa,
      body.link = (() => { const l = v('link'); return /^https?:\/\/\S+$/i.test(l) ? l : null; })();
    };
    body['title_' + I18N.lang] = title;                      // په اوسنۍ ژبه – ادمین نورې ژبې ورزیاتولی شي
    if (v('desc')) body['desc_' + I18N.lang] = v('desc');

    const btn = $('#pfSubmit', modal);
    state.sending = true;
    btn.classList.add('loading');
    showError('');
    try {
      const r = await AUTH.rest('POST', 'ads', body, 'return=representation');
      const row = Array.isArray(r) ? r[0] : r;
      state.images.forEach((x) => { if (x.tempUrl) URL.revokeObjectURL(x.tempUrl); });
      state.images = [];                                      // عکسونه اوس د اعلان دي – له بکس څخه نه پاکېږي
      state.dirty = false;
      closeForm(true);
      if (row && row.status === 'approved') {                 // auto_approve فعال و → سمدستي خپور شو
        notify(tx('published'), 'success', 4000);
        setTimeout(() => { location.hash = '#ad-' + row.id; location.reload(); }, 1200);
      } else {
        notify(tx('sent'), 'success', 6000);
      }
    } catch (e) {
      console.error('[post] submit:', e);
      showError(tx('errGeneric', { e: errMsg(e) }));
    } finally {
      state.sending = false;
      btn.classList.remove('loading');
    }
  }
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'postForm') { e.preventDefault(); submit(); }
  });
  window.addEventListener('beforeunload', (e) => {
    if (state.open && (state.uploads > 0 || state.sending)) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------- 17. «اعلان خپور کړه» تڼۍ · حساب · ژبه ---------- */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#postAdBtn, [data-post-ad]')) return;
    e.preventDefault();
    e.stopPropagation();                                      // د app.js «راتلونکی قدم» پیغام نور نه ښکاري
    openForm();
  }, true);
  document.addEventListener('click', (e) => {                 // د ننوتلو کړکۍ بې له ننوتلو بنده شوه → فورم پخپله نه خلاصېږي
    if (e.target.closest('#authModal [data-close]')) state.pendingOpen = false;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !state.open) state.pendingOpen = false; });
  document.addEventListener('authchange', (e) => {
    const user = e.detail && e.detail.user;
    if (user && state.pendingOpen) { state.pendingOpen = false; setTimeout(openForm, 350); }   // له ننوتلو/راجستر وروسته فورم خلاصېږي
    if (!user && state.open) closeForm(true);                                                  // ووت → فورم بندېږي
  });
  document.addEventListener('langchange', () => {
    const specs = collectSpecs();                             // لومړی له زړې نقشې سره راټول
    buildSpecValues();
    if (!modal) return;
    applyTx(modal);
    fillSelects();
    renderSpecs(specs);
    renderThumbs();
  });

  /* ---------- 18. Init & export ---------- */
  buildSpecValues();
  global.POST = { open: openForm, close: closeForm, get isOpen() { return state.open; } };

})(window);
