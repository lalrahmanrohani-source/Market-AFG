// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/legal.js
   د «قواعد او محرمیت» پاڼې (legal.html) لینکونه – په ۳ ژبو:
   · په فوټر کې د «چټک لینکونه» لاندې لینک
   · د «نوی حساب» فورم لاندې د منلو متن
   (دا فایل پخپله دواړه ځایونه جوړوي – index.html ته
   د کوم لاسي بدلون اړتیا نشته)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. متنونه ---------- */
  var TX = {
    ps: {
      footer:  'قواعد او محرمیت',
      consent: 'د حساب په جوړولو تاسو <a href="legal.html" target="_blank" rel="noopener">د کارونې قواعد او د محرمیت تګلاره</a> منئ.'
    },
    fa: {
      footer:  'شرایط و حریم خصوصی',
      consent: 'با ساخت حساب، <a href="legal.html" target="_blank" rel="noopener">شرایط استفاده و سیاست حریم خصوصی</a> را می‌پذیرید.'
    },
    en: {
      footer:  'Terms & Privacy',
      consent: 'By creating an account you accept the <a href="legal.html" target="_blank" rel="noopener">Terms of Use and Privacy Policy</a>.'
    }
  };
  function texts() {
    var l = (window.I18N && I18N.lang) || 'ps';
    return TX[l] || TX.ps;
  }

  /* ---------- 2. په فوټر کې لینک ---------- */
  function footerLink() {
    var h4 = document.querySelector('.footer-col h4[data-i18n="footer.links"]');
    var ul = h4 && h4.parentNode.querySelector('ul');
    if (!ul) return;
    var a = ul.querySelector('a[href="legal.html"]');
    if (!a) {
      var li = document.createElement('li');
      a = document.createElement('a');
      a.href = 'legal.html';
      li.appendChild(a);
      ul.appendChild(li);
    }
    a.removeAttribute('data-i18n');          // که مخکې په لاس اضافه شوی وي
    a.id = 'legalFooterLink';
  }

  /* ---------- 3. د نوي حساب فورم لاندې متن ---------- */
  function consentText() {
    var form = document.getElementById('registerForm');
    if (!form) return;
    var p = form.querySelector('#legalConsent, [data-i18n-html="auth.consent"]');
    if (!p) { p = document.createElement('p'); form.appendChild(p); }
    p.removeAttribute('data-i18n-html');
    p.id = 'legalConsent';
  }

  /* ---------- 4. متن ایښودل (پیل + د ژبې بدلون) ---------- */
  function apply() {
    var t = texts();
    var a = document.getElementById('legalFooterLink');
    if (a) a.textContent = t.footer;
    var p = document.getElementById('legalConsent');
    if (p) p.innerHTML = t.consent;
  }

  var css = document.createElement('style');
  css.textContent =
    '#legalConsent{font-size:.8rem;color:var(--text-3);text-align:center;line-height:1.6;margin-top:-4px}' +
    '#legalConsent a{color:var(--primary);font-weight:600}#legalConsent a:hover{text-decoration:underline}';
  document.head.appendChild(css);

  function init() { footerLink(); consentText(); apply(); }
  document.addEventListener('langchange', apply);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
