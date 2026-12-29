// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — js/data.js   (پاکه نسخه – بې نمونه اعلانونو)
   لومړني تنظیمات · ۱۲ کټګورۍ · ۳۴ ولایتونه
   اعلانونه، تنظیمات او شمېرې اوس له ډیټابیس (js/db.js) راځي.
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. لومړني تنظیمات (ادمین پینل → تنظیمات یې پرې لیکي) ---------- */
  const SITE = {
    name: 'Market AFG',
    whatsapp: '+93700000000',
    phone:    '+93700000000',
    email:    'info@marketafg.com',
    currency: 'AFN',
    adsPerPage: 12,             // په یوه ځل څومره اعلانونه ښودل کېږي
    newDays: 3,                 // تر څو ورځو پورې اعلان «نوی» بلل کېږي
    maxImages: 10
  };

  /* ---------- 2. کله چې عکس خلاص نه شي ---------- */
  const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">' +
    '<rect width="100%" height="100%" fill="#e2e8f0"/>' +
    '<text x="50%" y="50%" font-size="120" text-anchor="middle" dominant-baseline="middle">🛍️</text></svg>'
  );

  /* ---------- 3. کټګورۍ (که ډیټابیس ځواب ورنه کړي) ---------- */
  const CATEGORIES = [
    { id: 'vehicles',    icon: 'fa-car',                  color: '#2563eb', name: { ps: 'موټرونه',       fa: 'موترها',        en: 'Vehicles' } },
    { id: 'property',    icon: 'fa-house',                color: '#0f766e', name: { ps: 'کور او زمکه',   fa: 'خانه و زمین',   en: 'Property' } },
    { id: 'mobiles',     icon: 'fa-mobile-screen-button', color: '#7c3aed', name: { ps: 'مبایلونه',      fa: 'موبایل‌ها',      en: 'Mobiles' } },
    { id: 'electronics', icon: 'fa-laptop',               color: '#0ea5e9', name: { ps: 'الکترونیک',     fa: 'الکترونیک',     en: 'Electronics' } },
    { id: 'furniture',   icon: 'fa-couch',                color: '#b45309', name: { ps: 'فرنیچر او کور', fa: 'فرنیچر و خانه', en: 'Furniture & Home' } },
    { id: 'fashion',     icon: 'fa-shirt',                color: '#db2777', name: { ps: 'کالي او فیشن',  fa: 'لباس و فیشن',   en: 'Fashion' } },
    { id: 'motorcycles', icon: 'fa-motorcycle',           color: '#dc2626', name: { ps: 'موټرسایکلونه',  fa: 'موترسایکل‌ها',   en: 'Motorcycles' } },
    { id: 'animals',     icon: 'fa-cow',                  color: '#65a30d', name: { ps: 'څاروي',         fa: 'حیوانات',       en: 'Animals' } },
    { id: 'jobs',        icon: 'fa-briefcase',            color: '#4f46e5', name: { ps: 'دندې',          fa: 'وظایف',         en: 'Jobs' } },
    { id: 'services',    icon: 'fa-screwdriver-wrench',   color: '#0891b2', name: { ps: 'خدمات',         fa: 'خدمات',         en: 'Services' } },
    { id: 'kids',        icon: 'fa-baby-carriage',        color: '#f59e0b', name: { ps: 'د ماشومانو',    fa: 'اطفال',         en: 'Kids' } },
    { id: 'other',       icon: 'fa-boxes-stacked',        color: '#64748b', name: { ps: 'نور',           fa: 'سایر',          en: 'Other' } }
  ];

  /* ---------- 4. ۳۴ ولایتونه ---------- */
  const PROVINCES = [
    ['kabul', 'کابل', 'کابل', 'Kabul'], ['herat', 'هرات', 'هرات', 'Herat'], ['kandahar', 'کندهار', 'قندهار', 'Kandahar'],
    ['balkh', 'بلخ', 'بلخ', 'Balkh'], ['nangarhar', 'ننګرهار', 'ننگرهار', 'Nangarhar'], ['kunduz', 'کندز', 'کندز', 'Kunduz'],
    ['baghlan', 'بغلان', 'بغلان', 'Baghlan'], ['takhar', 'تخار', 'تخار', 'Takhar'], ['badakhshan', 'بدخشان', 'بدخشان', 'Badakhshan'],
    ['ghazni', 'غزني', 'غزنی', 'Ghazni'], ['paktia', 'پکتیا', 'پکتیا', 'Paktia'], ['paktika', 'پکتیکا', 'پکتیکا', 'Paktika'],
    ['khost', 'خوست', 'خوست', 'Khost'], ['logar', 'لوګر', 'لوگر', 'Logar'], ['wardak', 'میدان وردګ', 'میدان وردک', 'Maidan Wardak'],
    ['parwan', 'پروان', 'پروان', 'Parwan'], ['kapisa', 'کاپیسا', 'کاپیسا', 'Kapisa'], ['panjshir', 'پنجشیر', 'پنجشیر', 'Panjshir'],
    ['laghman', 'لغمان', 'لغمان', 'Laghman'], ['kunar', 'کونړ', 'کنر', 'Kunar'], ['nuristan', 'نورستان', 'نورستان', 'Nuristan'],
    ['bamyan', 'بامیان', 'بامیان', 'Bamyan'], ['daykundi', 'دایکندي', 'دایکندی', 'Daykundi'], ['ghor', 'غور', 'غور', 'Ghor'],
    ['badghis', 'بادغیس', 'بادغیس', 'Badghis'], ['faryab', 'فاریاب', 'فاریاب', 'Faryab'], ['jowzjan', 'جوزجان', 'جوزجان', 'Jowzjan'],
    ['sarepol', 'سرپل', 'سرپل', 'Sar-e Pol'], ['samangan', 'سمنګان', 'سمنگان', 'Samangan'], ['helmand', 'هلمند', 'هلمند', 'Helmand'],
    ['nimroz', 'نیمروز', 'نیمروز', 'Nimroz'], ['farah', 'فراه', 'فراه', 'Farah'], ['uruzgan', 'ارزګان', 'ارزگان', 'Uruzgan'],
    ['zabul', 'زابل', 'زابل', 'Zabul']
  ].map((p) => ({ id: p[0], name: { ps: p[1], fa: p[2], en: p[3] } }));

  /* ---------- 5. اعلانونه: یوازې له ډیټابیس څخه ---------- */
  const ADS = [];

  /* ---------- 6. Export ---------- */
  global.DATA = {
    SITE: SITE, CATEGORIES: CATEGORIES, PROVINCES: PROVINCES, ADS: ADS, PLACEHOLDER: PLACEHOLDER,
    catById:  (id) => CATEGORIES.find((c) => c.id === id) || null,
    cityById: (id) => PROVINCES.find((p) => p.id === id) || null,
    adById:   (id) => ADS.find((a) => String(a.id) === String(id)) || null
  };

})(window);
