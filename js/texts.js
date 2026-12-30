// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/texts.js
   د ادمین پینل «متنونه» برخه: که ادمین د هېرو یا «زموږ په اړه»
   متنونه بدل کړي وي (په settings کې د tx_ کلیدونو سره)، دلته
   یې لولي او په پاڼه کې یې ښيي. که خالي وي → اصلي متن پاتې کېږي.
   ========================================================= */
(function (global) {
  'use strict';

  var KEYS = ['hero.badge', 'hero.title', 'hero.desc',
    'about.tag', 'about.title', 'about.desc',
    'about.f1', 'about.f2', 'about.f3', 'about.f4',
    'about.c1t', 'about.c1d', 'about.c2t', 'about.c2d',
    'about.c3t', 'about.c3d', 'about.c4t', 'about.c4d'];
  var HTML_KEYS = { 'hero.title': 1 };
  var LANGS = ['ps', 'fa', 'en'];
  var overrides = {};                       // lang -> { key: text }

  function skey(k, l) { return 'tx_' + k.replace('.', '_') + '_' + l; }
  function load() {
    var S = (global.DB && DB.settings) || {};
    LANGS.forEach(function (l) {
      overrides[l] = {};
      KEYS.forEach(function (k) {
        var v = String(S[skey(k, l)] == null ? '' : S[skey(k, l)]).trim();
        if (v) overrides[l][k] = v;
      });
    });
  }

  /* د I18N.t ټکی (wrap) – هر چېرته چې متن وغوښتل شي، بدل شوی متن راځي */
  if (global.I18N && typeof I18N.t === 'function' && !I18N.__txPatched) {
    var orig = I18N.t;
    I18N.t = function (key, vars) {
      var o = overrides[I18N.lang] && overrides[I18N.lang][key];
      if (!o) return orig(key, vars);
      if (vars) Object.keys(vars).forEach(function (x) { o = o.split('{' + x + '}').join(vars[x]); });
      return o;
    };
    I18N.__txPatched = true;
  }

  /* ثابت DOM متنونه (هېرو، زموږ په اړه) هم نوي کول */
  function applyDOM() {
    if (!global.I18N) return;
    KEYS.forEach(function (k) {
      var v = overrides[I18N.lang] && overrides[I18N.lang][k];
      if (!v) return;
      var nodes = document.querySelectorAll('[data-i18n="' + k + '"],[data-i18n-html="' + k + '"]');
      Array.prototype.forEach.call(nodes, function (el) {
        if (HTML_KEYS[k] || el.hasAttribute('data-i18n-html')) el.innerHTML = v;
        else el.textContent = v;
      });
    });
  }

  var ready = (global.DB && DB.ready) ? DB.ready : Promise.resolve();
  ready.then(function () { load(); applyDOM(); });
  document.addEventListener('langchange', function () { setTimeout(applyDOM, 0); });

})(window);
