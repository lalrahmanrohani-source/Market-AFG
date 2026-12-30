// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/admin-texts.js
   ادمین پینل ته نوې برخه «متنونه»: د هېرو او «زموږ په اړه»
   متنونه په ۳ ژبو سمول. خالي = اصلي متن کارېږي.
   (پخپله خپل مینو تڼۍ او پاڼه جوړوي – admin.js ته بدلون نه غواړي)
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var LANGS = ['ps', 'fa', 'en'];

  /* ---------- 1. متنونه ---------- */
  var T = {
    nav:    ['متنونه', 'متن‌ها', 'Texts'],
    title:  ['د پاڼې متنونه', 'متن‌های صفحه', 'Page texts'],
    sub:    ['د هېرو او «زموږ په اړه» لیکنې په ۳ ژبو. که یوه خانه خالي پرېږدې، اصلي متن ښودل کېږي.', 'نوشتارهای هیر و «درباره ما» در ۳ زبان. اگر خانه‌ای را خالی بگذارید، متن اصلی نمایش داده می‌شود.', 'Hero and "About us" texts in 3 languages. Leave a field empty to use the original text.'],
    save:   ['ثبت کړه', 'ذخیره', 'Save'],
    saved:  ['متنونه ثبت شول ✓ (نوي لیدونکي به یې سمدستي وګوري؛ خلاصې پاڼې ریفرش ته اړتیا لري)', 'متن‌ها ذخیره شد ✓ (بازدیدکنندگان جدید فوراً می‌بینند؛ صفحات باز شده رفرش لازم دارند)', 'Texts saved ✓ (new visitors see them immediately; open pages need a refresh)'],
    err:    ['ستونزه: {e}', 'خطا: {e}', 'Error: {e}'],
    loading:['انتظار وکړه...', 'لطفاً صبر کنید...', 'Loading...'],
    htmlHint:['په دې خانه کې <b>&lt;br&gt;</b> (نوې کرښه) او <b>&lt;span class="highlight"&gt;...&lt;/span&gt;</b> (ژیړ ټینګار) کارولی شې.', 'در این خانه می‌توانید از <b>&lt;br&gt;</b> (خط جدید) و <b>&lt;span class="highlight"&gt;...&lt;/span&gt;</b> (تأکید زرد) استفاده کنید.', 'You may use <b>&lt;br&gt;</b> (new line) and <b>&lt;span class="highlight"&gt;...&lt;/span&gt;</b> (yellow emphasis) here.']
  };
  var L = function (a) { var i = { ps: 0, fa: 1, en: 2 }[(window.I18N && I18N.lang) || 'ps'] || 0; return a[i] || a[0]; };
  var tx = function (k, v) { var s = L(T[k]); if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); }); return s; };

  /* ---------- 2. د سمون وړ کلیدونه ---------- */
  var GROUPS = [
    { id: 'hero', icon: 'fa-bullhorn', name: ['هېرو (لومړنۍ برخه)', 'هیرو (بخش اول)', 'Hero (top section)'], keys: [
      ['hero.badge',  ['بېج (لومړۍ وړوکې کرښه)', 'نشان (خط کوچک اول)', 'Badge (small top line)'], 1],
      ['hero.title',  ['لوی عنوان', 'عنوان بزرگ', 'Big title'], 2],
      ['hero.desc',   ['لنډه توضیح', 'توضیح کوتاه', 'Short description'], 3]
    ]},
    { id: 'about', icon: 'fa-circle-info', name: ['زموږ په اړه – متن', 'درباره ما – متن', 'About us – text'], keys: [
      ['about.tag',   ['برچسپ (وړوکی شین)', 'برچسب (سبز کوچک)', 'Small green tag'], 1],
      ['about.title', ['سرلیک', 'عنوان', 'Heading'], 1],
      ['about.desc',  ['پېژندنه (پاراګراف)', 'معرفی (پاراگراف)', 'Intro paragraph'], 3],
      ['about.f1',    ['ځانګړنه ۱', 'ویژگی ۱', 'Feature 1'], 1],
      ['about.f2',    ['ځانګړنه ۲', 'ویژگی ۲', 'Feature 2'], 1],
      ['about.f3',    ['ځانګړنه ۳', 'ویژگی ۳', 'Feature 3'], 1],
      ['about.f4',    ['ځانګړنه ۴', 'ویژگی ۴', 'Feature 4'], 1]
    ]},
    { id: 'cards', icon: 'fa-table-cells', name: ['زموژ په اړه – ۴ کارتونه', 'درباره ما – ۴ کارت', 'About us – 4 cards'], keys: [
      ['about.c1t', ['کارت ۱ – عنوان', 'کارت ۱ – عنوان', 'Card 1 – title'], 1],
      ['about.c1d', ['کارت ۱ – توضیح', 'کارت ۱ – توضیح', 'Card 1 – text'], 2],
      ['about.c2t', ['کارت ۲ – عنوان', 'کارت ۲ – عنوان', 'Card 2 – title'], 1],
      ['about.c2d', ['کارت ۲ – توضیح', 'کارت ۲ – توضیح', 'Card 2 – text'], 2],
      ['about.c3t', ['کارت ۳ – عنوان', 'کارت ۳ – عنوان', 'Card 3 – title'], 1],
      ['about.c3d', ['کارت ۳ – توضیح', 'کارت ۳ – توضیح', 'Card 3 – text'], 2],
      ['about.c4t', ['کارت ۴ – عنوان', 'کارت ۴ – عنوان', 'Card 4 – title'], 1],
      ['about.c4d', ['کارت ۴ – توضیح', 'کارت ۴ – توضیح', 'Card 4 – text'], 2]
    ]}
  ];
  var skey = function (k, l) { return 'tx_' + k.replace('.', '_') + '_' + l; };
  var vals = {};   // key -> { ps, fa, en }

  /* ---------- 3. ډیزاین ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.tx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
    '.tx-item{padding:14px 0;border-bottom:1px dashed var(--border)}.tx-item:last-child{border-bottom:0}' +
    '.tx-label{font-size:.9rem;font-weight:700;margin-bottom:8px;display:flex;align-items:center;gap:8px}' +
    '.tx-label i{color:var(--primary);font-size:.8rem}' +
    '.tx-cell label{display:block;font-size:.72rem;font-weight:700;color:var(--text-3);margin-bottom:4px}' +
    '.tx-cell textarea{width:100%;border:2px solid var(--border);border-radius:10px;padding:8px 10px;font:inherit;font-size:.9rem;min-height:42px;resize:vertical;outline:0;background:var(--surface);transition:border-color var(--t)}' +
    '.tx-cell textarea:focus{border-color:var(--primary)}' +
    '.tx-hint{font-size:.78rem;color:var(--text-3);margin:4px 0 0;line-height:1.6}' +
    '#txForm .adm-actions{position:sticky}' +
    '@media(max-width:700px){.tx-grid{grid-template-columns:1fr}}';
  document.head.appendChild(css);

  /* ---------- 4. پاڼه جوړول ---------- */
  var built = false;
  function build() {
    if (built || !$('.adm-main')) return;
    built = true;
    var sec = document.createElement('section');
    sec.className = 'adm-view'; sec.id = 'view-texts'; sec.hidden = true;
    var html = '<div class="adm-head"><h2>' + esc(tx('title')) + '</h2></div>' +
      '<p class="adm-hint" style="margin:-6px 0 14px">' + esc(tx('sub')) + '</p>' +
      '<form id="txForm" autocomplete="off">';
    GROUPS.forEach(function (g) {
      html += '<div class="adm-card"><h3 class="adm-card-title"><i class="fa-solid ' + g.icon + '"></i> ' + esc(L(g.name)) + '</h3>';
      g.keys.forEach(function (k) {
        html += '<div class="tx-item" data-key="' + k[0] + '">' +
          '<div class="tx-label"><i class="fa-solid fa-grip-lines-vertical"></i><span class="tx-name">' + esc(L(k[1])) + '</span></div>' +
          (k[0] === 'hero.title' ? '<p class="tx-hint">' + tx('htmlHint') + '</p>' : '') +
          '<div class="tx-grid">' + LANGS.map(function (l) {
            return '<div class="tx-cell"><label>' + (l === 'ps' ? 'پښتو' : l === 'fa' ? 'دری' : 'English') + '</label>' +
              '<textarea rows="' + (k[2] || 1) + '" data-lang="' + l + '"' + (l === 'en' ? ' dir="ltr"' : '') + '></textarea></div>';
          }).join('') + '</div></div>';
      });
      html += '</div>';
    });
    html += '<div class="adm-actions"><button type="submit" class="btn btn-primary" id="txSave"><i class="fa-solid fa-floppy-disk"></i> <span class="tx-save">' + esc(tx('save')) + '</span></button></div></form>';
    sec.innerHTML = html;
    $('.adm-main').appendChild(sec);

    /* مینو تڼۍ (د «تنظیمات» څخه مخکې) */
    var nav = document.getElementById('admNav');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.dataset.view = 'texts';
    btn.innerHTML = '<i class="fa-solid fa-pen-nib"></i><span class="tx-nav">' + esc(tx('nav')) + '</span>';
    nav.insertBefore(btn, nav.querySelector('[data-view="settings"]'));

    $('#txForm').addEventListener('submit', save);
  }

  /* ---------- 5. لوډ او ثبت ---------- */
  function fill() {
    Object.keys(vals).forEach(function (k) {
      LANGS.forEach(function (l) {
        var ta = document.querySelector('#txForm .tx-item[data-key="' + k + '"] textarea[data-lang="' + l + '"]');
        if (ta) ta.value = vals[k][l] || '';
      });
    });
  }
  function collect() {
    GROUPS.forEach(function (g) {
      g.keys.forEach(function (k) {
        vals[k[0]] = vals[k[0]] || {};
        LANGS.forEach(function (l) {
          var ta = document.querySelector('#txForm .tx-item[data-key="' + k[0] + '"] textarea[data-lang="' + l + '"]');
          if (ta) vals[k[0]][l] = ta.value.trim();
        });
      });
    });
  }
  async function load() {
    try {
      var rows = await AUTH.rest('GET', 'settings?select=key,value');
      (rows || []).forEach(function (r) {
        if (String(r.key).indexOf('tx_') !== 0) return;
        var m = String(r.key).match(/^tx_([a-z0-9_]+)_(ps|fa|en)$/);
        if (!m) return;
        var key = m[1].replace('_', '.');
        vals[key] = vals[key] || {};
        vals[key][m[2]] = String(r.value == null ? '' : r.value);
      });
      fill();
    } catch (e) { /* بیا هڅه به یې وشي */ }
  }
  async function save(e) {
    e.preventDefault();
    collect();
    var rows = [];
    Object.keys(vals).forEach(function (k) {
      LANGS.forEach(function (l) { rows.push({ key: skey(k, l), value: vals[k][l] || '' }); });
    });
    var btn = $('#txSave');
    btn.classList.add('loading');
    try {
      await AUTH.rest('POST', 'settings', rows, 'resolution=merge-duplicates,return=minimal');
      AUTH.toast(tx('saved'), 'success');
    } catch (err) {
      AUTH.toast(tx('err', { e: (err && err.message) || err }), 'error');
    } finally { btn.classList.remove('loading'); }
  }

  /* ---------- 6. پیل او ژبه ---------- */
  function relabel() {
    if (!built) return;
    document.querySelector('#view-texts .adm-head h2').textContent = tx('title');
    document.querySelector('#view-texts .adm-hint').textContent = tx('sub');
    document.querySelector('.tx-save').textContent = tx('save');
    document.querySelector('.tx-nav').textContent = tx('nav');
    GROUPS.forEach(function (g) {
      g.keys.forEach(function (k) {
        var n = document.querySelector('#txForm .tx-item[data-key="' + k[0] + '"] .tx-name');
        if (n) n.textContent = L(k[1]);
      });
    });
  }
  function init() { build(); if (built) load(); }
  document.addEventListener('langchange', relabel);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
