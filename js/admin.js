// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/admin.js      (برخه ۱ له ۶)
   ادمین پینل: ژباړې · ګیټ · ډیټابیس · ډشبورډ · اعلانونه
   ایډیټر (عکسونه، مشخصات) · کاروونکي · تنظیمات
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Constants ---------- */
  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const URL_   = AUTH.url;
  const KEY    = AUTH.key;
  const REST   = URL_ + '/rest/v1/';
  const STORE  = URL_ + '/storage/v1/';
  const BUCKET = 'ad-images';
  const MAX_IMG = 10, MAX_SIDE = 1600, JPEG_Q = 0.85, MAX_FILE = 15 * 1024 * 1024;
  const SPEC_KEYS   = ['brand', 'model', 'year', 'condition', 'mileage', 'fuel', 'transmission', 'color', 'rooms', 'area', 'floor', 'storage', 'ram', 'size', 'material', 'type', 'warranty', 'age', 'quantity', 'salary', 'experience'];
  const SPEC_VALUES = ['spec.new', 'spec.likeNew', 'spec.used', 'spec.petrol', 'spec.diesel', 'spec.hybrid', 'spec.electric', 'spec.auto', 'spec.manual', 'spec.yes', 'spec.no', 'spec.fullTime', 'spec.partTime'];
  const UNITS       = ['', 'unit.km', 'unit.m2', 'unit.jerib', 'unit.gb', 'unit.years', 'unit.month'];

  /* ---------- 2. Texts: [پښتو, دری, English] ---------- */
  const LI = { ps: 0, fa: 1, en: 2 };
  const TX = {
    'gate.title':      ['ادمین پینل', 'پنل ادمین', 'Admin Panel'],
    'gate.sub':        ['د ادمین ایمیل او پټنوم ولیکه', 'ایمیل و رمز عبور ادمین را بنویسید', 'Enter the admin email and password'],
    'gate.email':      ['ایمیل', 'ایمیل', 'Email'],
    'gate.password':   ['پټنوم', 'رمز عبور', 'Password'],
    'gate.loginBtn':   ['ننوتل', 'ورود', 'Log in'],
    'gate.denied':     ['دا حساب ادمین نه دی.', 'این حساب ادمین نیست.', 'This account is not an admin.'],
    'gate.backSite':   ['سایټ ته بېرته', 'بازگشت به سایت', 'Back to site'],
    'top.logout':      ['وتل', 'خروج', 'Log out'],
    'top.site':        ['سایټ', 'سایت', 'Site'],
    'nav.dashboard':   ['ډشبورډ', 'داشبورد', 'Dashboard'],
    'nav.ads':         ['اعلانونه', 'اعلانات', 'Ads'],
    'nav.newAd':       ['نوی اعلان', 'اعلان جدید', 'New ad'],
    'nav.users':       ['کاروونکي', 'کاربران', 'Users'],
    'nav.settings':    ['تنظیمات', 'تنظیمات', 'Settings'],
    'common.loading':  ['انتظار وکړه...', 'لطفاً صبر کنید...', 'Please wait...'],
    'common.refresh':  ['تازه کول', 'تازه‌سازی', 'Refresh'],
    'common.back':     ['بېرته', 'بازگشت', 'Back'],
    'common.save':     ['ثبت کړه', 'ذخیره', 'Save'],
    'common.cancel':   ['لغوه', 'لغو', 'Cancel'],
    'common.delete':   ['حذف', 'حذف', 'Delete'],
    'common.yes':      ['هو', 'بله', 'Yes'],
    'dash.title':      ['ډشبورډ', 'داشبورد', 'Dashboard'],
    'dash.pending':    ['د تایید په انتظار', 'در انتظار تأیید', 'Awaiting approval'],
    'dash.recentUsers': ['نوي کاروونکي', 'کاربران جدید', 'Recent users'],
    'dash.viewAll':    ['ټول وګوره', 'مشاهده همه', 'View all'],
    'dash.none':       ['هیڅ اعلان په انتظار کې نشته ✓', 'هیچ اعلانی در انتظار نیست ✓', 'Nothing awaiting approval ✓'],
    'dash.noUsers':    ['لا کوم کاروونکی نشته', 'هنوز کاربری نیست', 'No users yet'],
    'stat.total':      ['ټول اعلانونه', 'کل اعلانات', 'Total ads'],
    'stat.pending':    ['په انتظار', 'در انتظار', 'Pending'],
    'stat.approved':   ['تایید شوي', 'تأیید شده', 'Approved'],
    'stat.sold':       ['خرڅ شوي', 'فروخته شده', 'Sold'],
    'stat.rejected':   ['رد شوي', 'رد شده', 'Rejected'],
    'stat.users':      ['کاروونکي', 'کاربران', 'Users'],
    'stat.views':      ['ټولې لیدنې', 'کل بازدیدها', 'Total views'],
    'ads.title':       ['اعلانونه', 'اعلانات', 'Ads'],
    'ads.search':      ['لټون: عنوان، پلورونکی، نمبر...', 'جستجو: عنوان، فروشنده، شماره...', 'Search: title, seller, ID...'],
    'ads.allCats':     ['ټولې کټګورۍ', 'همه کتگوری‌ها', 'All categories'],
    'ads.allProv':     ['ټول ولایتونه', 'همه ولایات', 'All provinces'],
    'ads.empty':       ['هیڅ اعلان نشته', 'هیچ اعلانی نیست', 'No ads found'],
    'status.all':      ['ټول', 'همه', 'All'],
    'status.pending':  ['په انتظار', 'در انتظار', 'Pending'],
    'status.approved': ['تایید شوی', 'تأیید شده', 'Approved'],
    'status.rejected': ['رد شوی', 'رد شده', 'Rejected'],
    'status.sold':     ['خرڅ شوی', 'فروخته شده', 'Sold'],
    'act.approve':     ['تایید', 'تأیید', 'Approve'],
    'act.reject':      ['رد', 'رد', 'Reject'],
    'act.sold':        ['خرڅ شو', 'فروخته شد', 'Mark sold'],
    'act.restore':     ['بېرته فعالول', 'فعال‌سازی دوباره', 'Re-activate'],
    'act.feature':     ['ځانګړی', 'ویژه', 'Featured'],
    'act.edit':        ['سمول', 'ویرایش', 'Edit'],
    'act.delete':      ['حذف', 'حذف', 'Delete'],
    'act.view':        ['په سایټ کې وګوره', 'مشاهده در سایت', 'View on site'],
    'ed.newTitle':     ['نوی اعلان', 'اعلان جدید', 'New ad'],
    'ed.editTitle':    ['د اعلان سمول #{id}', 'ویرایش اعلان #{id}', 'Edit ad #{id}'],
    'ed.basic':        ['اصلي معلومات', 'معلومات اصلی', 'Basic info'],
    'ed.category':     ['کټګوري', 'کتگوری', 'Category'],
    'ed.province':     ['ولایت', 'ولایت', 'Province'],
    'ed.status':       ['حالت', 'حالت', 'Status'],
    'ed.featured':     ['ځانګړی (لومړی ښودل کېږي)', 'ویژه (اول نمایش داده می‌شود)', 'Featured (shown first)'],
    'ed.titles':       ['عنوان او تفصیل', 'عنوان و توضیحات', 'Title & description'],
    'ed.titlesHint':   ['لږ تر لږه یوه ژبه ډکه کړه – نورې ژبې اختیاري دي (که خالي وي، همغه ډکه ژبه هر چا ته ښودل کېږي).', 'حداقل یک زبان را پر کنید – زبان‌های دیگر اختیاری است (اگر خالی باشد، همان زبان پرشده به همه نشان داده می‌شود).', 'Fill at least one language – others are optional (if empty, the filled language is shown to everyone).'],
    'ed.price':        ['قیمت او ډیلیوري', 'قیمت و ارسال', 'Price & delivery'],
    'ed.priceVal':     ['قیمت', 'قیمت', 'Price'],
    'ed.pricePh':      ['خالي = د خبرو وړ، 0 = وړیا', 'خالی = قابل مذاکره، 0 = رایگان', 'Empty = negotiable, 0 = free'],
    'ed.currency':     ['پیسې', 'واحد پول', 'Currency'],
    'ed.per':          ['د وخت په حساب', 'بر اساس زمان', 'Per period'],
    'ed.perNone':      ['نه (یو ځلي قیمت)', 'خیر (قیمت یک‌باره)', 'No (one-time price)'],
    'ed.perMonth':     ['په میاشت (کرایه / معاش)', 'ماهانه (کرایه / معاش)', 'Per month (rent / salary)'],
    'ed.negotiable':   ['د خبرو وړ', 'قابل مذاکره', 'Negotiable'],
    'ed.delivery':     ['ډیلیوري شته', 'ارسال دارد', 'Delivery available'],
    'ed.images':       ['عکسونه', 'عکس‌ها', 'Photos'],
    'ed.imgDrop':      ['عکسونه دلته راکش کړه یا تڼۍ کلک کړه (تر ۱۰ عکسونو، پخپله کوچني کېږي)', 'عکس‌ها را اینجا بکشید یا دکمه را بزنید (تا ۱۰ عکس، خودکار کوچک می‌شوند)', 'Drag photos here or click the button (up to 10, resized automatically)'],
    'ed.imgPick':      ['عکسونه انتخاب کړه', 'انتخاب عکس‌ها', 'Choose photos'],
    'ed.imgUrlAdd':    ['د لینک له لارې اضافه کړه', 'افزودن از طریق لینک', 'Add by link'],
    'ed.cover':        ['اصلي', 'اصلی', 'Cover'],
    'ed.specs':        ['مشخصات', 'مشخصات', 'Specifications'],
    'ed.specAdd':      ['مشخصه اضافه کړه', 'افزودن مشخصه', 'Add spec'],
    'ed.specEmpty':    ['لا کومه مشخصه نشته – «مشخصه اضافه کړه» کلک کړه (مثلاً: برانډ = Toyota، کال = 2015)', 'هنوز مشخصه‌ای نیست – «افزودن مشخصه» را بزنید (مثلاً: برند = Toyota، سال = 2015)', 'No specs yet – click "Add spec" (e.g. Brand = Toyota, Year = 2015)'],
    'ed.specKey':      ['مشخصه', 'مشخصه', 'Spec'],
    'ed.specValue':    ['ارزښت', 'مقدار', 'Value'],
    'ed.noUnit':       ['بې واحده', 'بدون واحد', 'No unit'],
    'ed.seller':       ['پلورونکی', 'فروشنده', 'Seller'],
    'ed.sellerName':   ['نوم', 'نام', 'Name'],
    'ed.sellerType':   ['ډول', 'نوع', 'Type'],
    'ed.private':      ['شخصي پلورونکی', 'فروشنده شخصی', 'Private seller'],
    'ed.shop':         ['پلورنځی', 'فروشگاه', 'Shop'],
    'ed.sellerPhone':  ['د زنګ شمېره', 'شماره تماس', 'Phone number'],
    'ed.sellerWa':     ['واټساپ شمېره', 'شماره واتساپ', 'WhatsApp number'],
    'ed.phoneHint':    ['که شمېرې خالي وي، د سایټ عمومي شمېرې (تنظیمات) کارول کېږي.', 'اگر شماره‌ها خالی باشند، شماره‌های عمومی سایت (تنظیمات) استفاده می‌شود.', 'If empty, the site-wide numbers (Settings) are used.'],
    'ed.link':         ['لینک (اختیاري)', 'لینک (اختیاری)', 'Link (optional)'],
    'ed.verified':     ['تایید شوی پلورونکی ✓', 'فروشنده تأیید شده ✓', 'Verified seller ✓'],
    'ed.noTitle':      ['(بې عنوانه)', '(بدون عنوان)', '(untitled)'],
    'users.title':     ['کاروونکي', 'کاربران', 'Users'],
    'users.search':    ['نوم، ایمیل، شمېره...', 'نام، ایمیل، شماره...', 'Name, email, phone...'],
    'users.hint':      ['د کاروونکي بشپړ حذف یوازې له Supabase → Authentication → Users څخه کېږي.', 'حذف کامل کاربر فقط از Supabase → Authentication → Users ممکن است.', 'Full user deletion is only possible from Supabase → Authentication → Users.'],
    'users.ads':       ['{n} اعلانونه', '{n} اعلان', '{n} ads'],
    'users.makeAdmin': ['ادمین کړه', 'ادمین کردن', 'Make admin'],
    'users.removeAdmin': ['له ادمینۍ لرې کړه', 'حذف از ادمین', 'Remove admin'],
    'users.me':        ['ته', 'شما', 'You'],
    'users.joined':    ['غړیتوب', 'عضویت', 'Joined'],
    'settings.title':  ['تنظیمات', 'تنظیمات', 'Settings'],
    'settings.contact': ['د اړیکې معلومات', 'معلومات تماس', 'Contact details'],
    'settings.siteName': ['د سایټ نوم', 'نام سایت', 'Site name'],
    'settings.whatsapp': ['واټساپ شمېره', 'شماره واتساپ', 'WhatsApp number'],
    'settings.phone':  ['د زنګ شمېره', 'شماره تماس', 'Phone number'],
    'settings.email':  ['ایمیل', 'ایمیل', 'Email'],
    'settings.phoneHint': ['شمېرې له +93 سره او بې فاصلې ولیکه. دا شمېرې په فوټر او په هغو اعلانونو کې کارول کېږي چې خپله شمېره نه لري.', 'شماره‌ها را با +93 و بدون فاصله بنویسید. این شماره‌ها در فوتر و اعلاناتی که شماره ندارند استفاده می‌شود.', 'Write numbers with +93 and no spaces. Used in the footer and in ads without their own number.'],
    'settings.address': ['ادرس', 'آدرس', 'Address'],
    'settings.social': ['ټولنیزې شبکې (بشپړ لینک؛ خالي = په سایټ کې پټ)', 'شبکه‌های اجتماعی (لینک کامل؛ خالی = در سایت پنهان)', 'Social links (full URL; empty = hidden on site)'],
    'settings.other':  ['نور', 'سایر', 'Other'],
    'settings.usdRate': ['د ډالر نرخ (۱ ډالر = څو افغانۍ)', 'نرخ دالر (۱ دالر = چند افغانی)', 'USD rate (1 USD = ? AFN)'],
    'settings.autoApprove': ['د مشتریانو اعلانونه بې له تایید څخه خپاره شي', 'اعلانات مشتریان بدون تأیید نشر شوند', 'Publish customer ads without approval'],
    'settings.autoHint': ['بند (سپارښتنه): د مشتري هر اعلان لومړی «په انتظار» کې راځي او ته یې تایید یا ردوې.', 'خاموش (توصیه): هر اعلان مشتری اول «در انتظار» می‌آید و شما تأیید یا رد می‌کنید.', 'Off (recommended): every customer ad arrives as "Pending" for you to approve or reject.'],
    'msg.saved':       ['اعلان ثبت شو ✓', 'اعلان ذخیره شد ✓', 'Ad saved ✓'],
    'msg.deleted':     ['اعلان حذف شو', 'اعلان حذف شد', 'Ad deleted'],
    'msg.status':      ['حالت بدل شو: {s}', 'حالت تغییر کرد: {s}', 'Status changed: {s}'],
    'msg.settingsSaved': ['تنظیمات ثبت شول ✓', 'تنظیمات ذخیره شد ✓', 'Settings saved ✓'],
    'msg.roleChanged': ['رول بدل شو', 'نقش تغییر کرد', 'Role updated'],
    'msg.error':       ['ستونزه: {e}', 'خطا: {e}', 'Error: {e}'],
    'msg.loadFail':    ['ځینې معلومات رانه غلل – «تازه کول» کلک کړه', 'برخی معلومات بارگذاری نشد – «تازه‌سازی» را بزنید', 'Some data could not load – click "Refresh"'],
    'msg.titleRequired': ['لږ تر لږه په یوه ژبه عنوان ولیکه', 'حداقل در یک زبان عنوان بنویسید', 'Enter a title in at least one language'],
    'msg.imgMax':      ['تر ټولو ډېر ۱۰ عکسونه', 'حداکثر ۱۰ عکس', 'Maximum 10 photos'],
    'msg.imgType':     ['یوازې عکس (JPG, PNG, WEBP)', 'فقط عکس (JPG, PNG, WEBP)', 'Images only (JPG, PNG, WEBP)'],
    'msg.imgBig':      ['عکس ډېر لوی دی (تر 15MB)', 'عکس خیلی بزرگ است (تا 15MB)', 'Image too large (max 15MB)'],
    'msg.uploadFail':  ['د عکس اپلوډ ناکام شو', 'آپلود عکس ناموفق بود', 'Image upload failed'],
    'msg.uploading':   ['عکسونه لا اپلوډ کېږي – لږ صبر وکړه', 'عکس‌ها هنوز در حال آپلود است – کمی صبر کنید', 'Photos are still uploading – please wait'],
    'msg.badUrl':      ['لینک سم نه دی', 'لینک درست نیست', 'Invalid link'],
    'confirm.deleteTitle': ['اعلان حذف شي؟', 'اعلان حذف شود؟', 'Delete this ad?'],
    'confirm.deleteText':  ['دا کار بېرته نه کېږي. عکسونه یې هم حذف کېږي.', 'این کار قابل بازگشت نیست. عکس‌ها هم حذف می‌شوند.', 'This cannot be undone. Its photos will also be deleted.'],
    'confirm.roleTitle':   ['رول بدل شي؟', 'نقش تغییر کند؟', 'Change role?'],
    'confirm.roleText':    ['ادمین ټول اعلانونه، کاروونکي او تنظیمات کنټرولولی شي.', 'ادمین می‌تواند همه اعلانات، کاربران و تنظیمات را کنترل کند.', 'An admin can control all ads, users and settings.']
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
    $$('[data-tx-title]', root).forEach((n) => { n.title = tx(n.getAttribute('data-tx-title')); });
  }

  /* ===== د برخې ۱ پای — برخه ۲ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/admin.js — برخه ۲ له ۶: مرستندویه · تایید کړکۍ · HTTP · حالت · ګیټ · مینو
     ========================================================= */

  /* ---------- 3. Helpers ---------- */
  const esc  = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const pick = (o) => I18N.pick(o);
  const tri  = (r, b) => ({ ps: r[b + '_ps'] || '', fa: r[b + '_fa'] || '', en: r[b + '_en'] || '' });
  const debounce = (fn, ms) => { let id; return function () { clearTimeout(id); id = setTimeout(fn, ms); }; };
  const fixRow  = (r) => { if (r && r.created_at) r.created_at = String(r.created_at).replace(/(\.\d{3})\d+/, '$1'); return r; };
  const dateStr = (s) => { const d = new Date(s); return isNaN(d) ? '' : I18N.digits(d.toLocaleDateString('en-GB')); };
  const toEn = (s) => String(s == null ? '' : s).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  function normPhone(p) {                                  // 0700123456 → +93700123456
    let d = toEn(p).replace(/\D/g, '');
    if (!d) return '';
    if (d.length === 10 && d[0] === '0') d = '93' + d.slice(1);
    else if (d.length === 9 && d[0] === '7') d = '93' + d;
    return '+' + d;
  }
  let busyCount = 0;
  function busy(on) { busyCount = Math.max(0, busyCount + (on ? 1 : -1)); document.body.classList.toggle('busy', busyCount > 0); }
  const toast  = (msg, type) => AUTH.toast(msg, type);
  const errMsg = (e) => (e && (e.message || e.msg)) || String(e || '?');
  function fail(e) { console.error('[admin]', e); toast(tx('msg.error', { e: errMsg(e) }), 'error'); }
  function priceText(r) {
    if (r.price === null || r.price === undefined || r.price === '') return I18N.t('ad.negotiable');
    if (Number(r.price) === 0) return I18N.t('ad.free');
    return I18N.num(r.price) + ' ' + I18N.t('cur.' + (r.currency || 'AFN')) + (r.per ? ' / ' + I18N.t(r.per) : '');
  }
  const adTitle  = (r)  => pick(tri(r, 'title')) || tx('ed.noTitle');
  const catName  = (id) => { const c = state.cats.find((x) => x.id === id);  return c ? pick(tri(c, 'name')) : (id || ''); };
  const provName = (id) => { const p = state.provs.find((x) => x.id === id); return p ? pick(tri(p, 'name')) : (id || ''); };

  /* ---------- 4. Confirm dialog ---------- */
  function confirmBox(opts) {
    return new Promise((resolve) => {
      let m = $('#admConfirm');
      if (!m) {
        m = document.createElement('div');
        m.id = 'admConfirm'; m.className = 'modal';
        m.innerHTML = '<div class="modal-backdrop" data-close></div><div class="modal-dialog modal-sm"><div class="adm-confirm"></div></div>';
        document.body.appendChild(m);
      }
      const box = $('.adm-confirm', m);
      box.className = 'adm-confirm' + (opts.danger ? '' : ' info');
      box.innerHTML = '<i class="fa-solid ' + (opts.danger ? 'fa-triangle-exclamation' : 'fa-circle-question') + '"></i>' +
        '<h3>' + esc(opts.title) + '</h3><p>' + esc(opts.text || '') + '</p>' +
        '<div class="adm-confirm-actions">' +
          '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + esc(opts.ok || tx('common.yes')) + '</button>' +
          '<button type="button" class="btn btn-outline" data-close>' + esc(tx('common.cancel')) + '</button>' +
        '</div>';
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      const done = (v) => { m.classList.remove('open'); m.onclick = null; document.removeEventListener('keydown', onKey); resolve(v); };
      m.onclick = (e) => { if (e.target.closest('[data-ok]')) done(true); else if (e.target.closest('[data-close]')) done(false); };
      document.addEventListener('keydown', onKey);
      m.classList.add('open');
    });
  }

  /* ---------- 5. HTTP (د ادمین ټوکن سره) ---------- */
  async function api(method, path, body, prefer) {
    const tk = await AUTH.token();
    const headers = { 'apikey': KEY, 'Authorization': 'Bearer ' + (tk || KEY), 'Accept': 'application/json' };
    if (prefer) headers['Prefer'] = prefer;
    const opts = { method: method, headers: headers };
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const res = await fetch(REST + path, opts);
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) throw new Error((data && (data.message || data.msg || data.hint)) || ('HTTP ' + res.status));
    return data;
  }
  const dbGet    = (path) => api('GET', path);
  const dbInsert = (table, body) => api('POST', table, body, 'return=representation').then((r) => (Array.isArray(r) ? r[0] : r));
  const dbUpdate = (table, id, body) => api('PATCH', table + '?id=eq.' + encodeURIComponent(id), body, 'return=representation').then((r) => (Array.isArray(r) ? r[0] : r));
  const dbDelete = (table, id) => api('DELETE', table + '?id=eq.' + encodeURIComponent(id));
  const dbUpsert = (table, rows) => api('POST', table, rows, 'resolution=merge-duplicates,return=minimal');

  /* ---------- 6. State ---------- */
  const state = {
    cats: [], provs: [], ads: [], users: [], settings: {},
    view: 'dashboard', status: '', q: '', cat: '', prov: '', uq: '',
    editing: null, images: [], removed: [], newFiles: [], uploads: 0, loaded: false
  };
  const me = () => AUTH.user;

  /* ---------- 7. Gate (ننوتل / اجازه / ادمین) ---------- */
  let started = false;
  function gate() {
    $('#gateLoading').hidden = true;
    const admin = AUTH.loggedIn && AUTH.isAdmin;
    $('#gate').hidden  = admin;
    $('#shell').hidden = !admin;
    $('#gateLogin').hidden  = AUTH.loggedIn;
    $('#gateDenied').hidden = !AUTH.loggedIn || admin;
    if (!admin) {
      started = false;
      if (AUTH.loggedIn) $('#gateWho').textContent = (AUTH.user && AUTH.user.email) || '';
      return;
    }
    const name = ((AUTH.profile && AUTH.profile.name) || AUTH.user.email || 'Admin').trim();
    $('#admName').textContent = name;
    $('#admAvatar').textContent = name.charAt(0).toUpperCase();
    if (!started) { started = true; loadAll(); }
  }
  $('#gateLogout').addEventListener('click', () => AUTH.signOut());
  $('#admLogout').addEventListener('click', () => AUTH.signOut().then(() => { location.href = 'index.html'; }));

  /* ---------- 8. Views / navigation ---------- */
  function showView(name) {
    state.view = name;
    $$('.adm-view').forEach((v) => { v.hidden = v.id !== 'view-' + name; });
    $$('#admNav button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('#admNav').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-view]');
    if (!b) return;
    if (b.dataset.view === 'editor') openEditor(null); else showView(b.dataset.view);
  });

  /* ===== د برخې ۲ پای — برخه ۳ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/admin.js — برخه ۳ له ۶: معلومات راوړل · شمېرې · ډشبورډ · ټبونه
     ========================================================= */

  /* ---------- 9. Placeholder image & fallback ---------- */
  const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#e2e8f0"/>' +
    '<text x="50%" y="50%" font-size="120" text-anchor="middle" dominant-baseline="middle">🛍️</text></svg>');
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img && img.tagName === 'IMG' && !img.dataset.fb) { img.dataset.fb = '1'; img.src = PLACEHOLDER; }
  }, true);
  const cover = (r) => (Array.isArray(r.images) && r.images[0]) || PLACEHOLDER;

  /* ---------- 10. Load everything from the database ---------- */
  const settle = (p) => p.then((v) => ({ ok: true, value: v }), (e) => ({ ok: false, error: e }));
  async function loadAll() {
    busy(true);
    if (!state.loaded) {
      $('#adsList').innerHTML = $('#dashPending').innerHTML = new Array(3).fill('<div class="skeleton adm-skel"></div>').join('');
    }
    const r = await Promise.all([
      dbGet('categories?select=*&order=sort_order.asc'),
      dbGet('provinces?select=*&order=sort_order.asc'),
      dbGet('settings?select=key,value'),
      dbGet('ads?select=*&order=created_at.desc&limit=1000'),
      dbGet('profiles?select=id,email,name,phone,role,created_at&order=created_at.desc')
    ].map(settle));
    busy(false);
    const ok = (i) => r[i].ok && Array.isArray(r[i].value);
    if (ok(0)) state.cats  = r[0].value;
    if (ok(1)) state.provs = r[1].value;
    if (ok(2)) { state.settings = {}; r[2].value.forEach((x) => { state.settings[x.key] = (x.value == null) ? '' : String(x.value); }); }
    if (ok(3)) state.ads   = r[3].value.map(fixRow);
    if (ok(4)) state.users = r[4].value.map(fixRow);
    state.loaded = true;
    const bad = r.filter((x) => !x.ok);
    if (bad.length) { bad.forEach((x) => console.warn('[admin] load:', errMsg(x.error))); toast(tx('msg.loadFail'), 'error'); }
    fillSelects();
    renderAll();
  }

  /* ---------- 11. Selects (کټګورۍ / ولایتونه) ---------- */
  function fillSelect(sel, items, keepFirst, value) {
    const first = keepFirst ? sel.options[0] : null;
    sel.innerHTML = '';
    if (first) sel.appendChild(first);
    items.forEach((it) => {
      const o = document.createElement('option');
      o.value = it.id; o.textContent = pick(tri(it, 'name'));
      sel.appendChild(o);
    });
    sel.value = value || '';
  }
  function fillSelects() {                                   // د لیست فلټرونه
    fillSelect($('#adsCat'),  state.cats,  true, state.cat);
    fillSelect($('#adsProv'), state.provs, true, state.prov);
  }
  function fillEditorSelects(catId, provId) {                // د ایډیټر سلېکټونه
    const c = $('#edCat'), p = $('#edProv');
    fillSelect(c, state.cats.filter((x) => x.active !== false || x.id === catId), false, catId);
    fillSelect(p, state.provs, false, provId);
    if (c.selectedIndex < 0 && c.options.length) c.selectedIndex = 0;
    if (p.selectedIndex < 0 && p.options.length) p.selectedIndex = 0;
  }

  /* ---------- 12. Render all ---------- */
  function renderAll() {
    renderStats();
    renderDashboard();
    renderTabs();
    renderAds();
    renderUsers();
  }

  /* ---------- 13. Stats · badge · status tabs ---------- */
  const count = (s) => state.ads.filter((a) => a.status === s).length;
  function renderStats() {
    const views = state.ads.reduce((n, a) => n + (Number(a.views) || 0), 0);
    const items = [
      ['total',    state.ads.length,   'fa-rectangle-list', '#0f766e', ''],
      ['pending',  count('pending'),   'fa-hourglass-half', '#f59e0b', 'pending'],
      ['approved', count('approved'),  'fa-circle-check',   '#22c55e', 'approved'],
      ['sold',     count('sold'),      'fa-tag',            '#64748b', 'sold'],
      ['rejected', count('rejected'),  'fa-circle-xmark',   '#ef4444', 'rejected'],
      ['users',    state.users.length, 'fa-users',          '#6366f1', 'users'],
      ['views',    views,              'fa-eye',            '#0ea5e9', null]
    ];
    $('#stats').innerHTML = items.map((it) =>
      '<button type="button" class="adm-stat" style="--c:' + it[3] + '"' + (it[4] === null ? ' disabled' : ' data-go="' + it[4] + '"') + '>' +
        '<i class="fa-solid ' + it[2] + '"></i><div><strong>' + I18N.num(it[1]) + '</strong><span>' + esc(tx('stat.' + it[0])) + '</span></div>' +
      '</button>').join('');
    const pending = count('pending'), badge = $('#pendingBadge');
    badge.textContent = I18N.digits(pending);
    badge.hidden = !pending;
  }
  function renderTabs() {
    $$('#statusTabs button').forEach((b) => {
      const s = b.dataset.status;
      b.classList.toggle('active', s === state.status);
      b.querySelector('b').textContent = I18N.digits(s ? count(s) : state.ads.length);
    });
  }
  function setStatusTab(s) { state.status = s || ''; renderTabs(); renderAds(); }
  $('#statusTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-status]');
    if (b) setStatusTab(b.dataset.status);
  });
  $('#stats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if (b.dataset.go === 'users') { showView('users'); return; }
    setStatusTab(b.dataset.go);
    showView('ads');
  });

  /* ---------- 14. Dashboard ---------- */
  function renderDashboard() {
    const pending = state.ads.filter((a) => a.status === 'pending').slice(0, 8);
    $('#dashPending').innerHTML = pending.length ? pending.map(rowHTML).join('')
      : '<p class="adm-empty"><i class="fa-regular fa-circle-check"></i> ' + esc(tx('dash.none')) + '</p>';
    const users = state.users.slice(0, 5);
    $('#dashUsers').innerHTML = users.length ? users.map(userHTML).join('')
      : '<p class="adm-empty">' + esc(tx('dash.noUsers')) + '</p>';
  }
  $('#dashAllPending').addEventListener('click', () => { setStatusTab('pending'); showView('ads'); });
  $('#dashAllUsers').addEventListener('click', () => showView('users'));
  $('#refreshBtn').addEventListener('click', loadAll);

  /* ===== د برخې ۳ پای — برخه ۴ همدلته لاندې پیسټ کړه ===== */
  /* =========================================================
     js/admin.js — برخه ۴ له ۶: د اعلاناتو لیست · فلټر · تایید/رد/خرڅ/حذف · د ایډیټر خلاصول
     ========================================================= */

  /* ---------- 15. Ad row ---------- */
  const iconBtn = (act, icon, cls, title) =>
    '<button type="button" class="icon-btn ' + cls + '" data-act="' + act + '" title="' + esc(title) + '" aria-label="' + esc(title) + '"><i class="fa-solid ' + icon + '"></i></button>';

  function rowHTML(a) {
    const cat = state.cats.find((c) => c.id === a.category_id);
    const n = Array.isArray(a.images) ? a.images.length : 0;
    const st = a.status || 'pending';
    let acts = '';
    if (st === 'pending')  acts += iconBtn('approve', 'fa-check', 'ok', tx('act.approve')) + iconBtn('reject', 'fa-xmark', 'danger', tx('act.reject'));
    if (st === 'approved') acts += iconBtn('sold', 'fa-tag', 'warn', tx('act.sold')) + iconBtn('reject', 'fa-ban', 'danger', tx('act.reject'));
    if (st === 'sold')     acts += iconBtn('approve', 'fa-rotate-left', 'ok', tx('act.restore'));
    if (st === 'rejected') acts += iconBtn('approve', 'fa-check', 'ok', tx('act.approve'));
    acts += iconBtn('feature', 'fa-star', 'star' + (a.featured ? ' on' : ''), tx('act.feature'));
    acts += iconBtn('edit', 'fa-pen', 'primary', tx('act.edit'));
    if (st === 'approved' || st === 'sold') {
      acts += '<a class="icon-btn" href="index.html#ad-' + a.id + '" target="_blank" rel="noopener" title="' + esc(tx('act.view')) + '"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>';
    }
    acts += iconBtn('delete', 'fa-trash', 'danger', tx('act.delete'));
    return (
      '<div class="adm-row ' + st + '" data-id="' + a.id + '">' +
        '<img class="adm-row-img" src="' + esc(cover(a)) + '" alt="" loading="lazy" data-act="edit">' +
        '<div class="adm-row-body">' +
          '<div class="adm-row-top">' +
            '<h4 class="adm-row-title" data-act="edit">' + esc(adTitle(a)) + '</h4>' +
            '<span class="pill pill-' + st + '">' + esc(tx('status.' + st)) + '</span>' +
            (a.featured ? '<span class="pill pill-featured"><i class="fa-solid fa-star"></i> ' + esc(tx('act.feature')) + '</span>' : '') +
          '</div>' +
          '<div class="adm-row-meta">' +
            '<span><i class="fa-solid fa-hashtag"></i>' + I18N.digits(a.id) + '</span>' +
            '<span><b>' + esc(priceText(a)) + '</b></span>' +
            '<span><i class="fa-solid ' + ((cat && cat.icon) || 'fa-tag') + '"></i>' + esc(catName(a.category_id)) + '</span>' +
            '<span><i class="fa-solid fa-location-dot"></i>' + esc(provName(a.province_id)) + '</span>' +
            '<span><i class="fa-regular fa-clock"></i>' + esc(I18N.timeAgo(a.created_at)) + '</span>' +
            '<span><i class="fa-regular fa-eye"></i>' + I18N.num(a.views || 0) + '</span>' +
            '<span><i class="fa-regular fa-images"></i>' + I18N.digits(n) + '</span>' +
            (a.seller_name ? '<span><i class="fa-regular fa-user"></i>' + esc(a.seller_name) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="adm-row-actions">' + acts + '</div>' +
      '</div>');
  }

  /* ---------- 16. Ads list & filters ---------- */
  const norm = (s) => toEn(String(s == null ? '' : s)).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim();
  function filtered() {
    const q = norm(state.q);
    return state.ads.filter((a) => {
      if (state.status && a.status !== state.status) return false;
      if (state.cat  && a.category_id !== state.cat)  return false;
      if (state.prov && a.province_id !== state.prov) return false;
      if (!q) return true;
      const hay = norm([a.id, a.title_ps, a.title_fa, a.title_en, a.seller_name, a.seller_phone, a.seller_whatsapp,
        catName(a.category_id), provName(a.province_id)].join(' '));
      return q.split(/\s+/).every((w) => hay.indexOf(w) !== -1);
    });
  }
  function renderAds() {
    const list = filtered();
    $('#adsList').innerHTML = list.map(rowHTML).join('');
    $('#adsEmpty').hidden = list.length > 0;
  }
  $('#adsSearch').addEventListener('input', debounce(() => { state.q = $('#adsSearch').value; renderAds(); }, 250));
  $('#adsCat').addEventListener('change',  () => { state.cat  = $('#adsCat').value;  renderAds(); });
  $('#adsProv').addEventListener('change', () => { state.prov = $('#adsProv').value; renderAds(); });
  $('#adsNewBtn').addEventListener('click', () => openEditor(null));

  /* ---------- 17. Actions: approve · reject · sold · featured · delete ---------- */
  const findAd = (id) => state.ads.find((a) => String(a.id) === String(id));
  function replaceAd(row) {
    if (!row || !row.id) throw new Error('not saved (no permission?)');
    const i = state.ads.findIndex((a) => String(a.id) === String(row.id));
    if (i >= 0) state.ads[i] = fixRow(row); else state.ads.unshift(fixRow(row));
    return state.ads[i >= 0 ? i : 0];
  }
  async function setStatus(id, status) {
    busy(true);
    try {
      replaceAd(await dbUpdate('ads', id, { status: status }));
      renderAll();
      toast(tx('msg.status', { s: tx('status.' + status) }), 'success');
    } catch (e) { fail(e); } finally { busy(false); }
  }
  async function toggleFeatured(id) {
    const a = findAd(id);
    if (!a) return;
    busy(true);
    try { replaceAd(await dbUpdate('ads', id, { featured: !a.featured })); renderAll(); }
    catch (e) { fail(e); } finally { busy(false); }
  }
  async function deleteAd(id) {
    const a = findAd(id);
    if (!a) return;
    const ok = await confirmBox({ danger: true, title: tx('confirm.deleteTitle'), text: tx('confirm.deleteText'), ok: tx('common.delete') });
    if (!ok) return;
    busy(true);
    try {
      await dbDelete('ads', id);
      await storageRemove((a.images || []).map(storagePath).filter(Boolean));   // د بکس عکسونه هم حذف
      state.ads = state.ads.filter((x) => String(x.id) !== String(id));
      if (state.editing && String(state.editing.id) === String(id)) { state.editing = null; showView('ads'); }
      renderAll();
      toast(tx('msg.deleted'));
    } catch (e) { fail(e); } finally { busy(false); }
  }
  function onRowAction(e) {
    const el = e.target.closest('[data-act]'), row = e.target.closest('.adm-row');
    if (!el || !row) return;
    const id = row.dataset.id, act = el.dataset.act;
    if (act === 'edit')         openEditor(findAd(id));
    else if (act === 'approve') setStatus(id, 'approved');
    else if (act === 'reject')  setStatus(id, 'rejected');
    else if (act === 'sold')    setStatus(id, 'sold');
    else if (act === 'feature') toggleFeatured(id);
    else if (act === 'delete')  deleteAd(id);
  }
  $('#adsList').addEventListener('click', onRowAction);
  $('#dashPending').addEventListener('click', onRowAction);

  /* ---------- 18. Open editor (نوی اعلان / سمول) ---------- */
  const form = $('#adForm');
  const F = (name) => form.elements[name];
  function setVal(name, v) {
    const el = F(name);
    if (!el) return;
    if (el.type === 'checkbox') el.checked = !!v; else el.value = (v == null) ? '' : v;
  }
  function openEditor(ad) {
    state.editing = ad || null;
    form.reset();
    fillEditorSelects(ad ? ad.category_id : '', ad ? ad.province_id : '');
    $('#editorTitle').textContent = ad ? tx('ed.editTitle', { id: I18N.digits(ad.id) }) : tx('ed.newTitle');
    $('#adDelete').hidden = !ad;
    if (ad) {
      ['status', 'title_ps', 'title_fa', 'title_en', 'desc_ps', 'desc_fa', 'desc_en', 'currency',
       'seller_name', 'seller_type', 'seller_phone', 'seller_whatsapp'].forEach((k) => setVal(k, ad[k]));
      setVal('price', (ad.price === null || ad.price === undefined) ? '' : ad.price);
      setVal('per', ad.per || '');
      setVal('featured', ad.featured);
      setVal('negotiable', ad.negotiable);
      setVal('delivery', ad.delivery);
      setVal('seller_verified', ad.seller_verified);
      setVal('link', ad.link);
    } else {                                                 // د ادمین نوی اعلان: سمدستي خپور
      setVal('status', 'approved');
      setVal('currency', 'AFN');
      setVal('per', '');
      setVal('seller_name', state.settings.site_name || 'Market AFG');
      setVal('seller_type', 'shop');
      setVal('seller_verified', true);
    }
    resetImages(ad ? ad.images : []);                        // برخه ۵
    renderSpecs(ad ? ad.specs : []);                         // برخه ۵
    showView('editor');
  }
  $('#adDelete').addEventListener('click', () => { if (state.editing) deleteAd(state.editing.id); });

  /* ===== د برخې ۴ پای — برخه ۵ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/admin.js — برخه ۵ له ۶: عکسونه (کوچني کول · اپلوډ · ترتیب · حذف) · مشخصات
     ========================================================= */

  /* ---------- 19. Storage (د عکسونو بکس) ---------- */
  const PUBLIC_PREFIX = STORE + 'object/public/' + BUCKET + '/';
  function storagePath(url) {
    const s = String(url || '');
    return s.indexOf(PUBLIC_PREFIX) === 0 ? decodeURIComponent(s.slice(PUBLIC_PREFIX.length).split('?')[0]) : null;
  }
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
    } catch (e) { console.warn('[admin] storage remove:', e); }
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

  /* ---------- 20. Resize before upload (تر 1600px، JPEG 85%) ---------- */
  function loadViaImg(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }
  function loadBitmap(file) {
    if (!window.createImageBitmap) return loadViaImg(file);
    return createImageBitmap(file, { imageOrientation: 'from-image' })
      .catch(() => createImageBitmap(file))
      .catch(() => loadViaImg(file));
  }
  async function shrink(file) {
    const bmp = await loadBitmap(file);
    const w = bmp.naturalWidth || bmp.width, h = bmp.naturalHeight || bmp.height;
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

  /* ---------- 21. Image state ---------- */
  let imgSeq = 0;
  state.sess = 0;
  const thumbsEl = $('#imgThumbs'), dropEl = $('#imgDrop'), inputEl = $('#imgInput');

  function resetImages(urls) {
    state.sess++;
    state.images.forEach((x) => { if (x.tempUrl) URL.revokeObjectURL(x.tempUrl); });
    state.images = (Array.isArray(urls) ? urls : []).filter(Boolean)
      .map((u) => ({ id: 'img' + (++imgSeq), url: u, path: storagePath(u), status: 'done', progress: 100 }));
    state.removed = []; state.newFiles = []; state.uploads = 0;
    renderThumbs();
  }
  function renderThumbs() {
    const n = state.images.length, rtl = I18N.dir === 'rtl';
    $('#imgCount').textContent = I18N.digits(n) + ' / ' + I18N.digits(MAX_IMG);
    dropEl.classList.toggle('full', n >= MAX_IMG);
    thumbsEl.innerHTML = state.images.map((en, i) =>
      '<div class="adm-thumb ' + en.status + '" data-id="' + en.id + '" draggable="' + (en.status === 'done') + '">' +
        '<img src="' + esc(en.url || en.tempUrl || PLACEHOLDER) + '" alt="">' +
        (i === 0 ? '<span class="adm-thumb-cover">' + esc(tx('ed.cover')) + '</span>' : '') +
        (en.status === 'uploading' ? '<span class="adm-thumb-progress" style="--p:' + en.progress + '%"></span>' : '') +
        '<div class="adm-thumb-tools">' +
          (i > 0 ? '<button type="button" data-img="cover" title="' + esc(tx('ed.cover')) + '"><i class="fa-solid fa-star"></i></button>' : '') +
          (i > 0 ? '<button type="button" data-img="prev"><i class="fa-solid ' + (rtl ? 'fa-chevron-right' : 'fa-chevron-left') + '"></i></button>' : '') +
          (i < n - 1 ? '<button type="button" data-img="next"><i class="fa-solid ' + (rtl ? 'fa-chevron-left' : 'fa-chevron-right') + '"></i></button>' : '') +
          '<button type="button" class="danger" data-img="remove"><i class="fa-solid fa-trash"></i></button>' +
        '</div>' +
      '</div>').join('');
  }
  function updateProgress(en) {
    const bar = thumbsEl.querySelector('.adm-thumb[data-id="' + en.id + '"] .adm-thumb-progress');
    if (bar) bar.style.setProperty('--p', en.progress + '%');
  }
  function moveImage(id, to) {
    const i = state.images.findIndex((x) => x.id === id);
    if (i < 0) return;
    const en = state.images.splice(i, 1)[0];
    to = Math.max(0, Math.min(state.images.length, to));
    state.images.splice(to, 0, en);
    renderThumbs();
  }
  function removeImage(id) {
    const i = state.images.findIndex((x) => x.id === id);
    if (i < 0) return;
    const en = state.images.splice(i, 1)[0];
    if (en.tempUrl) URL.revokeObjectURL(en.tempUrl);
    if (en.path) {
      const k = state.newFiles.indexOf(en.path);
      if (k >= 0) { state.newFiles.splice(k, 1); storageRemove([en.path]); }   // همدا اوس اپلوډ شوی → سمدستي حذف
      else state.removed.push(en.path);                                          // د زاړه اعلان عکس → له ثبت وروسته حذف
    }
    renderThumbs();
  }
  async function processFile(file) {
    if (!/^image\//.test(file.type))    { toast(tx('msg.imgType'), 'error'); return; }
    if (file.size > MAX_FILE)            { toast(tx('msg.imgBig'), 'error');  return; }
    if (state.images.length >= MAX_IMG)  { toast(tx('msg.imgMax'), 'error');  return; }
    const sess = state.sess;
    const en = { id: 'img' + (++imgSeq), url: '', path: null, status: 'uploading', progress: 0, tempUrl: URL.createObjectURL(file) };
    state.images.push(en);
    state.uploads++;
    renderThumbs();
    try {
      const blob = await shrink(file);
      const path = (me() ? me().id : 'admin') + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      en.url = await uploadBlob(blob, path, (p) => { en.progress = p; updateProgress(en); });
      en.path = path; en.status = 'done';
      if (sess !== state.sess || state.images.indexOf(en) < 0) { storageRemove([path]); return; }   // ایډیټر بند شو / عکس لرې شو
      state.newFiles.push(path);
    } catch (e) {
      console.error('[admin] upload:', e);
      en.status = 'error';
      if (sess === state.sess) toast(tx('msg.uploadFail') + ' – ' + errMsg(e), 'error');
    } finally {
      if (sess === state.sess) { state.uploads = Math.max(0, state.uploads - 1); renderThumbs(); }
    }
  }
  function addFiles(files) { Array.from(files || []).forEach(processFile); }
  function addUrl() {
    const inp = $('#imgUrl'), v = inp.value.trim();
    if (!/^https?:\/\/\S+$/i.test(v)) { toast(tx('msg.badUrl'), 'error'); return; }
    if (state.images.length >= MAX_IMG) { toast(tx('msg.imgMax'), 'error'); return; }
    state.images.push({ id: 'img' + (++imgSeq), url: v, path: null, status: 'done', progress: 100 });
    inp.value = '';
    renderThumbs();
  }

  /* ---------- 22. Image events ---------- */
  $('#imgPick').addEventListener('click', () => inputEl.click());
  dropEl.addEventListener('click', (e) => { if (!e.target.closest('button')) inputEl.click(); });
  inputEl.addEventListener('change', () => { addFiles(inputEl.files); inputEl.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => dropEl.addEventListener(ev, (e) => { e.preventDefault(); dropEl.classList.add('dragover'); }));
  ['dragleave', 'drop'].forEach((ev) => dropEl.addEventListener(ev, (e) => { e.preventDefault(); dropEl.classList.remove('dragover'); }));
  dropEl.addEventListener('drop', (e) => addFiles(e.dataTransfer && e.dataTransfer.files));
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());
  $('#imgUrlAdd').addEventListener('click', addUrl);
  $('#imgUrl').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } });
  thumbsEl.addEventListener('click', (e) => {
    const t = e.target.closest('.adm-thumb');
    if (!t) return;
    const id = t.dataset.id, i = state.images.findIndex((x) => x.id === id), b = e.target.closest('[data-img]');
    if (!b) { const en = state.images[i]; if (en && en.url) window.open(en.url, '_blank', 'noopener'); return; }
    if (b.dataset.img === 'remove')     removeImage(id);
    else if (b.dataset.img === 'cover') moveImage(id, 0);
    else if (b.dataset.img === 'prev')  moveImage(id, i - 1);
    else if (b.dataset.img === 'next')  moveImage(id, i + 1);
  });
  let dragId = null;                                           // د ترتیب بدلول په کش کولو (کمپیوټر)
  thumbsEl.addEventListener('dragstart', (e) => {
    const t = e.target.closest('.adm-thumb');
    if (!t) return;
    dragId = t.dataset.id; t.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragId); } catch (x) { /* ignore */ }
  });
  thumbsEl.addEventListener('dragover', (e) => {
    if (!dragId) return;
    e.preventDefault();
    const t = e.target.closest('.adm-thumb');
    $$('.adm-thumb.drag-over', thumbsEl).forEach((x) => { if (x !== t) x.classList.remove('drag-over'); });
    if (t && t.dataset.id !== dragId) t.classList.add('drag-over');
  });
  thumbsEl.addEventListener('drop', (e) => {
    if (!dragId) return;
    e.preventDefault();
    const t = e.target.closest('.adm-thumb');
    if (t && t.dataset.id !== dragId) moveImage(dragId, state.images.findIndex((x) => x.id === t.dataset.id));
    dragId = null;
  });
  thumbsEl.addEventListener('dragend', () => { dragId = null; $$('.adm-thumb', thumbsEl).forEach((t) => t.classList.remove('dragging', 'drag-over')); });

  /* ---------- 23. Specs (مشخصات) ---------- */
  let specRev = {};
  function buildSpecValues() {                                 // د ارزښتونو لیست + د ژباړې نقشه (د اوسنۍ ژبې لپاره)
    let dl = $('#specValues');
    if (!dl) { dl = document.createElement('datalist'); dl.id = 'specValues'; document.body.appendChild(dl); }
    specRev = {};
    dl.innerHTML = SPEC_VALUES.map((k) => { const l = I18N.t(k); specRev[norm(l)] = k; return '<option value="' + esc(l) + '"></option>'; }).join('');
  }
  function specRowHTML(s) {
    const key = (s && s[0]) || SPEC_KEYS[0];
    const keys = SPEC_KEYS.indexOf(key) >= 0 ? SPEC_KEYS : SPEC_KEYS.concat([key]);
    let val = s ? s[1] : '';
    if (val && typeof val === 'object') val = pick(val);
    else if (typeof val === 'string' && val.indexOf('spec.') === 0) val = I18N.t(val);
    const unit = (s && s[2]) || '';
    return '<div class="spec-row">' +
      '<select class="spec-key" aria-label="' + esc(tx('ed.specKey')) + '">' +
        keys.map((k) => '<option value="' + esc(k) + '"' + (k === key ? ' selected' : '') + '>' + esc(I18N.t('spec.' + k)) + '</option>').join('') + '</select>' +
      '<input class="spec-val" type="text" list="specValues" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(tx('ed.specValue')) + '">' +
      '<select class="spec-unit">' +
        UNITS.map((u) => '<option value="' + u + '"' + (u === unit ? ' selected' : '') + '>' + esc(u ? I18N.t(u) : tx('ed.noUnit')) + '</option>').join('') + '</select>' +
      '<button type="button" class="icon-btn danger" data-spec="remove" title="' + esc(tx('common.delete')) + '"><i class="fa-solid fa-xmark"></i></button>' +
    '</div>';
  }
  function renderSpecs(specs) { $('#specRows').innerHTML = (Array.isArray(specs) ? specs : []).map(specRowHTML).join(''); }
  function collectSpecs() {
    return $$('#specRows .spec-row').map((row) => {
      const key = row.querySelector('.spec-key').value, unit = row.querySelector('.spec-unit').value;
      let val = row.querySelector('.spec-val').value.trim();
      if (!val) return null;
      if (specRev[norm(val)]) val = specRev[norm(val)];                                // «نوی» → spec.new
      else if (unit && /^\d+(\.\d+)?$/.test(toEn(val))) val = Number(toEn(val));       // 95000 + واحد → شمېره
      return unit ? [key, val, unit] : [key, val];
    }).filter(Boolean);
  }
  $('#specAdd').addEventListener('click', () => {
    $('#specRows').insertAdjacentHTML('beforeend', specRowHTML(null));
    const last = $('#specRows .spec-row:last-child .spec-val');
    if (last) last.focus();
  });
  $('#specRows').addEventListener('click', (e) => {
    const b = e.target.closest('[data-spec="remove"]');
    if (b) b.closest('.spec-row').remove();
  });
  $('#specRows').addEventListener('keydown', (e) => {         // Enter په مشخصه کې = نوې کرښه (نه ثبت)
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#specAdd').click(); }
  });

  /* ===== د برخې ۵ پای — برخه ۶ همدلته لاندې پیسټ کړه ===== */

    /* =========================================================
     js/admin.js — برخه ۶ له ۶ (وروستۍ): ثبت / لغوه · تنظیمات · کاروونکي · ژبه · پیل
     ========================================================= */

  /* ---------- 24. Save ad · cancel ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.uploads > 0) { toast(tx('msg.uploading'), 'error'); return; }
    const v   = (n) => { const el = F(n); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
    const chk = (n) => { const el = F(n); return !!(el && el.checked); };
    const title = { ps: v('title_ps'), fa: v('title_fa'), en: v('title_en') };
    if (!title.ps && !title.fa && !title.en) {
      toast(tx('msg.titleRequired'), 'error');
      const f = F('title_' + I18N.lang) || F('title_ps'); if (f) f.focus();
      return;
    }
    const price = toEn(v('price'));
    const body = {
      category_id: v('category_id'), province_id: v('province_id'),
      status: v('status') || 'approved', featured: chk('featured'),
      title_ps: title.ps || null, title_fa: title.fa || null, title_en: title.en || null,
      desc_ps: v('desc_ps') || null, desc_fa: v('desc_fa') || null, desc_en: v('desc_en') || null,
      price: (price === '' || isNaN(Number(price))) ? null : Number(price),
      currency: v('currency') || 'AFN', per: v('per') || null,
      negotiable: chk('negotiable'), delivery: chk('delivery'),
      images: state.images.filter((x) => x.status === 'done' && x.url).map((x) => x.url),
      specs: collectSpecs(),
      seller_name: v('seller_name') || null, seller_type: v('seller_type') || 'private',
      seller_verified: chk('seller_verified'),
      seller_phone: normPhone(v('seller_phone')) || null,
      seller_whatsapp: normPhone(v('seller_whatsapp')) || null,
         link: (() => { const l = v('link'); return (/^https?:\/\/\S+$/i.test(l) ? l : null); })()
    };
    if (!body.category_id || !body.province_id) { toast(tx('msg.error', { e: tx('ed.category') + ' / ' + tx('ed.province') }), 'error'); return; }
    const btn = $('#adSave');
    btn.classList.add('loading'); busy(true);
    try {
      let row;
      if (state.editing) row = await dbUpdate('ads', state.editing.id, body);
      else { body.user_id = me() ? me().id : null; row = await dbInsert('ads', body); }
      replaceAd(row);
      storageRemove(state.removed.slice());                    // د لرې شویو زړو عکسونو حذف
      state.removed = []; state.newFiles = []; state.editing = null;
      renderAll();
      toast(tx('msg.saved'), 'success');
      showView('ads');
    } catch (err) { fail(err); }
    finally { btn.classList.remove('loading'); busy(false); }
  });
  function closeEditor() {
    if (state.newFiles.length) storageRemove(state.newFiles.slice());   // ثبت نه شول → له بکس څخه پاک
    resetImages([]);
    state.editing = null;
    showView('ads');
  }
  $('#adCancel').addEventListener('click', closeEditor);
  $('#editorBack').addEventListener('click', closeEditor);
  window.addEventListener('beforeunload', (e) => { if (state.uploads > 0) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- 25. Settings (تنظیمات) ---------- */
  const sform = $('#settingsForm');
  function fillSettingsForm() {
    Array.from(sform.elements).forEach((el) => {
      if (!el.name) return;
      const val = state.settings[el.name];
      if (el.type === 'checkbox') el.checked = val === 'true';
      else el.value = (val == null) ? '' : val;
    });
  }
  sform.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rows = [];
    Array.from(sform.elements).forEach((el) => {
      if (!el.name) return;
      let val = el.type === 'checkbox' ? (el.checked ? 'true' : 'false') : String(el.value == null ? '' : el.value).trim();
      if (el.type === 'tel') val = normPhone(val);
      rows.push({ key: el.name, value: val });
    });
    const btn = $('#settingsSave');
    btn.classList.add('loading'); busy(true);
    try {
      await dbUpsert('settings', rows);
      rows.forEach((r) => { state.settings[r.key] = r.value; });
      fillSettingsForm();
      toast(tx('msg.settingsSaved'), 'success');
    } catch (err) { fail(err); }
    finally { btn.classList.remove('loading'); busy(false); }
  });

  /* ---------- 26. Users (کاروونکي) ---------- */
  function userHTML(u) {
    const name = String(u.name || '').trim() || String(u.email || '').split('@')[0] || '?';
    const mine = !!(me() && u.id === me().id), admin = u.role === 'admin';
    const nAds = state.ads.filter((a) => a.user_id === u.id).length;
    return (
      '<div class="adm-row" data-uid="' + esc(u.id) + '">' +
        '<span class="user-avatar lg">' + esc(name.charAt(0).toUpperCase()) + '</span>' +
        '<div class="adm-row-body">' +
          '<div class="adm-row-top"><h4 class="adm-row-title">' + esc(name) + '</h4>' +
            '<span class="pill ' + (admin ? 'pill-admin' : 'pill-user') + '">' + (admin ? 'Admin' : 'User') + '</span>' +
            (mine ? '<span class="pill pill-me">' + esc(tx('users.me')) + '</span>' : '') +
          '</div>' +
          '<div class="adm-row-meta">' +
            (u.email ? '<span><i class="fa-regular fa-envelope"></i><bdi dir="ltr">' + esc(u.email) + '</bdi></span>' : '') +
            (u.phone ? '<span><i class="fa-solid fa-phone"></i><bdi dir="ltr">' + esc(u.phone) + '</bdi></span>' : '') +
            '<span><i class="fa-solid fa-rectangle-list"></i>' + esc(tx('users.ads', { n: I18N.digits(nAds) })) + '</span>' +
            '<span><i class="fa-regular fa-calendar"></i>' + esc(tx('users.joined')) + ' ' + dateStr(u.created_at) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="adm-row-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-role="' + (admin ? 'user' : 'admin') + '"' + (mine ? ' disabled' : '') + '>' +
            '<i class="fa-solid ' + (admin ? 'fa-user-minus' : 'fa-user-shield') + '"></i> ' + esc(tx(admin ? 'users.removeAdmin' : 'users.makeAdmin')) +
          '</button>' +
        '</div>' +
      '</div>');
  }
  function renderUsers() {
    const q = norm(state.uq);
    const list = state.users.filter((u) => !q || norm([u.name, u.email, u.phone].join(' ')).indexOf(q) !== -1);
    $('#usersList').innerHTML = list.length ? list.map(userHTML).join('')
      : '<p class="adm-empty"><i class="fa-solid fa-users"></i> ' + esc(tx('dash.noUsers')) + '</p>';
    if (!sform.contains(document.activeElement)) fillSettingsForm();   // د تنظیماتو فورم هم تازه (renderAll دا رابولي)
  }
  async function setRole(uid, role) {
    const u = state.users.find((x) => x.id === uid);
    if (!u || (me() && uid === me().id)) return;
    const ok = await confirmBox({ title: tx('confirm.roleTitle'), text: tx('confirm.roleText'), ok: tx(role === 'admin' ? 'users.makeAdmin' : 'users.removeAdmin') });
    if (!ok) return;
    busy(true);
    try {
      const row = await dbUpdate('profiles', uid, { role: role });
      if (!row || !row.id) throw new Error('not saved');
      u.role = row.role;
      renderUsers(); renderDashboard();
      toast(tx('msg.roleChanged'), 'success');
    } catch (e) { fail(e); } finally { busy(false); }
  }
  function onUserAction(e) {
    const b = e.target.closest('[data-role]'), row = e.target.closest('[data-uid]');
    if (b && row) setRole(row.dataset.uid, b.dataset.role);
  }
  $('#usersList').addEventListener('click', onUserAction);
  $('#dashUsers').addEventListener('click', onUserAction);
  $('#usersSearch').addEventListener('input', debounce(() => { state.uq = $('#usersSearch').value; renderUsers(); }, 250));

  /* ---------- 27. Language change · init ---------- */
  function onLang() {
    applyTx();
    $('#specRows').dataset.empty = tx('ed.specEmpty');
    if (state.view === 'editor') {
      const specs = collectSpecs();                            // لومړی له زړې نقشې سره راټول
      buildSpecValues();
      renderSpecs(specs);
      fillEditorSelects($('#edCat').value, $('#edProv').value);
      $('#editorTitle').textContent = state.editing ? tx('ed.editTitle', { id: I18N.digits(state.editing.id) }) : tx('ed.newTitle');
      renderThumbs();
    } else {
      buildSpecValues();
    }
    if (state.loaded) { fillSelects(); renderAll(); }
  }
  function init() {
    applyTx();
    $('#specRows').dataset.empty = tx('ed.specEmpty');
    buildSpecValues();
    document.addEventListener('langchange', onLang);
    document.addEventListener('authchange', gate);
    AUTH.ready.then(gate);
  }
  init();

})();
  
