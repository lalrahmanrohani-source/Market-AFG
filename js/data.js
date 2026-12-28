/* =========================================================
   Market AFG — js/data.js
   د سایټ تنظیمات · کټګورۍ · ۳۴ ولایتونه · د نمونې اعلانونه
   ---------------------------------------------------------
   یادونه: دا اوس «نمونه ډیټا» ده. په راتلونکو قدمونو کې
   (ادمین پینل + ډیټابیس) به اعلانونه او عکسونه له سرور راځي.

   د اعلان جوړښت (app.js یې داسې لولي):
     price : شمېره | null (= د خبرو وړ) | 0 (= وړیا)
     per   : 'unit.month' (د کرایې/معاش لپاره، اختیاري)
     specs : [ [key, value, unit?] ]
             key   -> په i18n کې 'spec.' + key  (مثلاً 'brand')
             value -> متن | شمېره | 'spec.xxx' | {ps,fa,en}
             unit  -> 'unit.km' / 'unit.m2' ... (اختیاري)
     seller.phone / seller.whatsapp -> که نه وي، د SITE شمېرې کارول کېږي
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. د سایټ تنظیمات (دا بدل کړه) ---------- */
  const SITE = {
    name: 'Market AFG',
    whatsapp: '+93700000000',   // ← خپله واټساپ شمېره (له +93 سره، بې فاصلې)
    phone:    '+93700000000',   // ← د زنګ وهلو شمېره
    email:    'info@marketafg.com',
    currency: 'AFN',            // اصلي پیسې: 'AFN' یا 'USD'
    adsPerPage: 12,             // په یوه ځل څومره اعلانونه ښودل کېږي
    newDays: 3,                 // تر څو ورځو پورې اعلان «نوی» بلل کېږي
    maxImages: 10               // د هر اعلان اعظمي عکسونه
  };

  /* ---------- 2. مرستندویه ---------- */
  // د نمونې عکسونه (Unsplash) – وروسته به ستا خپل اپلوډ شوي عکسونه وي
  const img = (id, w) =>
    'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + (w || 900) + '&q=70';

  // نېټه: ago(ورځې, ساعتونه) -> له اوس څخه دومره مخکې
  const ago = (days, hours) =>
    new Date(Date.now() - (((days || 0) * 24) + (hours || 0)) * 3600 * 1000).toISOString();

  // کله چې عکس خلاص نه شي
  const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">' +
    '<rect width="100%" height="100%" fill="#e2e8f0"/>' +
    '<text x="50%" y="50%" font-size="120" text-anchor="middle" dominant-baseline="middle">🛍️</text></svg>'
  );

  /* ---------- 3. کټګورۍ ---------- */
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
    ['kabul',      'کابل',         'کابل',         'Kabul'],
    ['herat',      'هرات',         'هرات',         'Herat'],
    ['kandahar',   'کندهار',       'قندهار',       'Kandahar'],
    ['balkh',      'بلخ',          'بلخ',          'Balkh'],
    ['nangarhar',  'ننګرهار',      'ننگرهار',      'Nangarhar'],
    ['kunduz',     'کندز',         'کندز',         'Kunduz'],
    ['baghlan',    'بغلان',        'بغلان',        'Baghlan'],
    ['takhar',     'تخار',         'تخار',         'Takhar'],
    ['badakhshan', 'بدخشان',       'بدخشان',       'Badakhshan'],
    ['ghazni',     'غزني',         'غزنی',         'Ghazni'],
    ['paktia',     'پکتیا',        'پکتیا',        'Paktia'],
    ['paktika',    'پکتیکا',       'پکتیکا',       'Paktika'],
    ['khost',      'خوست',         'خوست',         'Khost'],
    ['logar',      'لوګر',         'لوگر',         'Logar'],
    ['wardak',     'میدان وردګ',   'میدان وردک',   'Maidan Wardak'],
    ['parwan',     'پروان',        'پروان',        'Parwan'],
    ['kapisa',     'کاپیسا',       'کاپیسا',       'Kapisa'],
    ['panjshir',   'پنجشیر',       'پنجشیر',       'Panjshir'],
    ['laghman',    'لغمان',        'لغمان',        'Laghman'],
    ['kunar',      'کونړ',         'کنر',          'Kunar'],
    ['nuristan',   'نورستان',      'نورستان',      'Nuristan'],
    ['bamyan',     'بامیان',       'بامیان',       'Bamyan'],
    ['daykundi',   'دایکندي',      'دایکندی',      'Daykundi'],
    ['ghor',       'غور',          'غور',          'Ghor'],
    ['badghis',    'بادغیس',       'بادغیس',       'Badghis'],
    ['faryab',     'فاریاب',       'فاریاب',       'Faryab'],
    ['jowzjan',    'جوزجان',       'جوزجان',       'Jowzjan'],
    ['sarepol',    'سرپل',         'سرپل',         'Sar-e Pol'],
    ['samangan',   'سمنګان',       'سمنگان',       'Samangan'],
    ['helmand',    'هلمند',        'هلمند',        'Helmand'],
    ['nimroz',     'نیمروز',       'نیمروز',       'Nimroz'],
    ['farah',      'فراه',         'فراه',         'Farah'],
    ['uruzgan',    'ارزګان',       'ارزگان',       'Uruzgan'],
    ['zabul',      'زابل',         'زابل',         'Zabul']
  ].map((p) => ({ id: p[0], name: { ps: p[1], fa: p[2], en: p[3] } }));

  /* ---------- 5. د نمونې اعلانونه ---------- */
  const ADS = [
    {
      id: 1001, cat: 'vehicles', city: 'kabul', featured: true,
      title: { ps: 'ټویوټا کرولا ۲۰۱۵ – ډېره پاکه، بې عیبه', fa: 'تویوتا کرولا ۲۰۱۵ – بسیار پاک و بدون عیب', en: 'Toyota Corolla 2015 – Very clean, no faults' },
      price: 850000, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1549317661-bd32c8ce0db2'), img('1552519507-da3b142c6e3d'), img('1494976388531-d1058494cdd8'), img('1503376780353-7e6692767b70'), img('1583121274602-3e2820c69888')],
      specs: [['brand', 'Toyota'], ['model', 'Corolla XLI'], ['year', '2015'], ['mileage', 95000, 'unit.km'], ['fuel', 'spec.petrol'], ['transmission', 'spec.auto'], ['color', { ps: 'سپین', fa: 'سفید', en: 'White' }], ['condition', 'spec.used']],
      desc: {
        ps: 'موټر د کابل په نمبر پلیټ دی، انجن او ګیربکس سل په سله سم دي. ټایرونه نوي، AC یخ. سند بشپړ دی. یوازې جدي پېرودونکي زنګ ووهي.',
        fa: 'موتر با نمبر پلیت کابل، انجن و گیربکس صد در صد سالم. تایرها نو، ایرکندیشن سرد. اسناد مکمل. فقط خریداران جدی تماس بگیرند.',
        en: 'Kabul plates, engine and gearbox 100% fine. New tyres, cold AC. Full documents. Serious buyers only.'
      },
      seller: { name: 'احمد ولي', type: 'private', verified: true, phone: '+93700000001', whatsapp: '+93700000001' },
      createdAt: ago(0, 5), views: 312, sold: false
    },
    {
      id: 1002, cat: 'property', city: 'herat',
      title: { ps: 'درې خونې اپارتمان د خرڅلاو لپاره – هرات، شهر نو', fa: 'آپارتمان سه اتاقه برای فروش – هرات، شهر نو', en: '3-bedroom apartment for sale – Herat, Shahr-e Naw' },
      price: 3500000, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1522708323590-d24dbb6b0267'), img('1502672260266-1c1ef2d93688'), img('1600585154340-be6161a56a0c'), img('1600607687939-ce8a6c25118c'), img('1484154218962-a197022b5858'), img('1560448204-e02f11c3d0e2')],
      specs: [['rooms', '3'], ['area', 110, 'unit.m2'], ['floor', '4'], ['type', { ps: 'اپارتمان', fa: 'آپارتمان', en: 'Apartment' }], ['condition', 'spec.likeNew']],
      desc: {
        ps: 'په څلورم پوړ کې روښانه اپارتمان، درې خونې، صالون، پخلنځی او دوه تشنابونه. لفټ، پارکینګ او ۲۴ ساعته اوبه او برېښنا. سند شرعي او عرفي بشپړ.',
        fa: 'آپارتمان روشن در منزل چهارم، سه اتاق خواب، صالون، آشپزخانه و دو تشناب. لفت، پارکینگ و آب و برق ۲۴ ساعته. اسناد شرعی و عرفی مکمل.',
        en: 'Bright 4th-floor apartment: 3 bedrooms, living room, kitchen and 2 bathrooms. Lift, parking, 24h water & power. Full legal documents.'
      },
      seller: { name: 'حاجي عبدالله', type: 'private', verified: false },
      createdAt: ago(1, 2), views: 540, sold: false
    },
    {
      id: 1003, cat: 'mobiles', city: 'kabul', featured: true,
      title: { ps: 'آیفون ۱۳ پرو ۲۵۶ ګیګ – لکه نوی، له بکس سره', fa: 'آیفون ۱۳ پرو ۲۵۶ گیگ – در حد نو، با بکس', en: 'iPhone 13 Pro 256GB – Like new, with box' },
      price: 52000, currency: 'AFN', negotiable: false, delivery: true,
      images: [img('1592750475338-74b7b21085ab'), img('1511707171634-5f897ff02aa9'), img('1601784551446-20c9e07cdbdb'), img('1510557880182-3d4d3cba35a5')],
      specs: [['brand', 'Apple'], ['model', 'iPhone 13 Pro'], ['storage', 256, 'unit.gb'], ['ram', 6, 'unit.gb'], ['color', { ps: 'ګرافایټ', fa: 'گرافیت', en: 'Graphite' }], ['condition', 'spec.likeNew'], ['warranty', 'spec.no']],
      desc: {
        ps: 'بیټرۍ ۹۱٪، هیڅ خراش نه لري، له اصلي بکس او چارجر سره. کابل کې په همغه ورځ ډیلیوري، نورو ولایتونو ته په ۲–۳ ورځو کې.',
        fa: 'بتری ۹۱٪، بدون کوچک‌ترین خراش، با بکس اصلی و چارجر. ارسال در کابل همان روز، به ولایات ۲ تا ۳ روز.',
        en: '91% battery, no scratches, original box and charger included. Same-day delivery in Kabul, 2–3 days to other provinces.'
      },
      seller: { name: 'Zahir Mobile', type: 'shop', verified: true, phone: '+93700000002', whatsapp: '+93700000002' },
      createdAt: ago(0, 1), views: 128, sold: false
    },
    {
      id: 1004, cat: 'electronics', city: 'balkh',
      title: { ps: 'میک بوک پرو M1 2021 – ۸ ګیګ رام، ۲۵۶ ګیګ', fa: 'مک‌بوک پرو M1 2021 – ۸ گیگ رم، ۲۵۶ گیگ', en: 'MacBook Pro M1 2021 – 8GB RAM, 256GB SSD' },
      price: 78000, currency: 'AFN', negotiable: true, delivery: true,
      images: [img('1517336714731-489689fd1ca8'), img('1496181133206-80ce9b88a853'), img('1611186871348-b1ce696e52c9')],
      specs: [['brand', 'Apple'], ['model', 'MacBook Pro 13"'], ['year', '2021'], ['ram', 8, 'unit.gb'], ['storage', 256, 'unit.gb'], ['condition', 'spec.used']],
      desc: {
        ps: 'د ډیزاین او پروګرامینګ لپاره مناسب، بیټرۍ ښه، له چارجر سره. په مزار شریف کې په لاس ورکول کېږي، نورو ښارونو ته هم لېږل کېږي.',
        fa: 'مناسب برای دیزاین و برنامه‌نویسی، بتری عالی، با چارجر. تحویل حضوری در مزار شریف، ارسال به شهرهای دیگر هم ممکن است.',
        en: 'Great for design and programming, good battery, charger included. Pickup in Mazar-i-Sharif or shipping to other cities.'
      },
      seller: { name: 'فرهاد', type: 'private', verified: false },
      createdAt: ago(2), views: 96, sold: false
    },
    {
      id: 1005, cat: 'furniture', city: 'kabul',
      title: { ps: 'اووه کسیز کوچ سیټ – نوی، مضبوط جوړښت', fa: 'کوچ هفت نفره – نو، ساخت مستحکم', en: '7-seater sofa set – Brand new, solid build' },
      price: 28000, currency: 'AFN', negotiable: true, delivery: true,
      images: [img('1555041469-a586c61ea9bc'), img('1540574163026-643ea20ade25'), img('1493663284031-b7e3aefcae8e')],
      specs: [['material', { ps: 'ټوکر', fa: 'تکه', en: 'Fabric' }], ['quantity', '7'], ['color', { ps: 'خړ', fa: 'خاکستری', en: 'Grey' }], ['condition', 'spec.new']],
      desc: {
        ps: '۳+۲+۱+۱ ټوټې، د چوبو چوکاټ، ضد داغ ټوکر. په کابل کې وړیا ډیلیوري او نصب.',
        fa: '۳+۲+۱+۱ پارچه، چوکات چوبی، تکه ضد لکه. ارسال و نصب رایگان در کابل.',
        en: '3+2+1+1 pieces, hardwood frame, stain-resistant fabric. Free delivery and setup in Kabul.'
      },
      seller: { name: 'کابل فرنیچر', type: 'shop', verified: true, phone: '+93700000003', whatsapp: '+93700000003' },
      createdAt: ago(3, 6), views: 210, sold: false
    },
    {
      id: 1006, cat: 'fashion', city: 'kandahar',
      title: { ps: 'افغاني نارینه جامې – کندهاري ګنډل، نوې', fa: 'لباس افغانی مردانه – دوخت قندهاری، نو', en: "Afghan men's traditional dress – Kandahari stitching, new" },
      price: 2500, currency: 'AFN', negotiable: false, delivery: true,
      images: [img('1521572163474-6864f9cf17ab'), img('1489987707025-afc232f7ea0f')],
      specs: [['size', 'L / XL'], ['material', { ps: 'کتان', fa: 'کتان', en: 'Cotton' }], ['condition', 'spec.new']],
      desc: {
        ps: 'د اختر ځانګړې ګنډنه، نرم کتان، ټولې اندازې شته. د لوی مقدار لپاره ځانګړی قیمت.',
        fa: 'دوخت مخصوص عید، کتان نرم، همه سایزها موجود. قیمت ویژه برای خرید عمده.',
        en: 'Special Eid stitching, soft cotton, all sizes available. Special price for bulk orders.'
      },
      seller: { name: 'د کندهار خیاطي', type: 'shop', verified: true },
      createdAt: ago(4), views: 77, sold: false
    },
    {
      id: 1007, cat: 'motorcycles', city: 'nangarhar',
      title: { ps: 'هونډا CG 125 ماډل ۲۰۲۲ – لږ چلېدلی', fa: 'هوندا CG 125 مودل ۲۰۲۲ – کم کارکرد', en: 'Honda CG 125 (2022) – Low mileage' },
      price: 95000, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1558981806-ec527fa84c39'), img('1568772585407-9361f9bf3a87'), img('1591637333184-19aa84b3e01f'), img('1449426468159-d96dbf08f19f')],
      specs: [['brand', 'Honda'], ['model', 'CG 125'], ['year', '2022'], ['mileage', 12000, 'unit.km'], ['color', { ps: 'سور', fa: 'سرخ', en: 'Red' }], ['condition', 'spec.used']],
      desc: {
        ps: 'یوازې ۱۲ زره کیلومتره چلېدلی، اصلي رنګ، د جلال آباد نمبر پلیټ. ټایرونه او بریکونه نوي.',
        fa: 'فقط ۱۲ هزار کیلومتر کارکرد، رنگ اصلی، نمبر پلیت جلال‌آباد. تایر و بریک نو.',
        en: 'Only 12,000 km, original paint, Jalalabad plates. New tyres and brakes.'
      },
      seller: { name: 'نجیب الله', type: 'private', verified: false },
      createdAt: ago(5), views: 143, sold: false
    },
    {
      id: 1008, cat: 'animals', city: 'ghazni',
      title: { ps: 'د اختر لپاره ۱۰ سره پسونه – روغ او چاغ', fa: 'ده رأس گوسفند برای عید – سالم و چاق', en: '10 sheep for Eid – Healthy and well-fed' },
      price: 18000, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1484557985045-edf25e08da73'), img('1527153857715-3908f2bae5e8'), img('1500595046743-cd271d694d30')],
      specs: [['quantity', '10'], ['age', 1, 'unit.years'], ['type', { ps: 'غزني پسه', fa: 'گوسفند غزنی', en: 'Ghazni sheep' }]],
      desc: {
        ps: 'قیمت د هر یو پسه دی. ټول واکسین شوي او روغ دي، له نږدې لیدل کېدای شي. د ټولو د اخیستلو په صورت کې تخفیف.',
        fa: 'قیمت فی رأس است. همه واکسین شده و سالم، قابل مشاهده از نزدیک. در صورت خرید همه تخفیف داده می‌شود.',
        en: 'Price is per head. All vaccinated and healthy, viewing welcome. Discount if you take all 10.'
      },
      seller: { name: 'ملا جان', type: 'private', verified: false, phone: '+93700000004', whatsapp: '+93700000004' },
      createdAt: ago(6), views: 189, sold: false
    },
    {
      id: 1009, cat: 'jobs', city: 'kabul',
      title: { ps: 'ګرافیک ډیزاینر ته اړتیا ده – بشپړ وخت، کابل', fa: 'به یک گرافیک دیزاینر نیاز است – تمام وقت، کابل', en: 'Graphic designer needed – Full-time, Kabul' },
      price: 25000, currency: 'AFN', per: 'unit.month', negotiable: false, delivery: false,
      images: [img('1521737711867-e3b97375f902')],
      specs: [['type', 'spec.fullTime'], ['experience', 2, 'unit.years']],
      desc: {
        ps: 'له Photoshop، Illustrator او د ټولنیزو رسنیو ډیزاین سره بلدتیا اړینه ده. معاش ۲۵٬۰۰۰ افغانۍ + بونس. CV په واټساپ ولېږئ.',
        fa: 'آشنایی با Photoshop، Illustrator و دیزاین شبکه‌های اجتماعی ضروری است. معاش ۲۵٬۰۰۰ افغانی + بونس. CV خود را از طریق واتساپ بفرستید.',
        en: 'Must know Photoshop, Illustrator and social media design. Salary 25,000 AFN + bonus. Send your CV via WhatsApp.'
      },
      seller: { name: 'Afghan Media Group', type: 'shop', verified: true },
      createdAt: ago(1), views: 402, sold: false
    },
    {
      id: 1010, cat: 'property', city: 'nangarhar',
      title: { ps: 'پنځه جریبه کرنیزه زمکه – ننګرهار، سرخرود', fa: 'پنج جریب زمین زراعتی – ننگرهار، سرخرود', en: '5 jerib agricultural land – Nangarhar, Surkh Rod' },
      price: 4000000, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1500382017468-9049fed747ef'), img('1472214103451-9374bd1c798e'), img('1501785888041-af3ef285b470')],
      specs: [['area', 5, 'unit.jerib'], ['type', { ps: 'کرنیزه زمکه', fa: 'زمین زراعتی', en: 'Agricultural land' }]],
      desc: {
        ps: 'د سړک غاړې ته، د اوبو دایمي نهر لري، د باغ یا کور جوړولو لپاره ښه ده. قباله شرعي ده.',
        fa: 'کنار سرک، نهر آب دایمی دارد، مناسب برای باغ یا ساخت خانه. قباله شرعی.',
        en: 'Roadside plot with a permanent irrigation canal – ideal for an orchard or housing. Legal deed.'
      },
      seller: { name: 'حاجي ګل محمد', type: 'private', verified: true },
      createdAt: ago(8), views: 265, sold: false
    },
    {
      id: 1011, cat: 'electronics', city: 'herat',
      title: { ps: 'سامسونګ ۵۵ انچ سمارټ ټي وي 4K – نوی، له ګرنټي سره', fa: 'تلویزیون سامسونگ ۵۵ اینچ اسمارت 4K – نو، با گرنتی', en: 'Samsung 55" 4K Smart TV – New, with warranty' },
      price: 32000, currency: 'AFN', negotiable: false, delivery: true,
      images: [img('1593359677879-a4bb92f829d1'), img('1461151304267-38535e780c79'), img('1567690187548-f07b1d7bf5a9')],
      specs: [['brand', 'Samsung'], ['model', 'Crystal UHD'], ['size', '55"'], ['condition', 'spec.new'], ['warranty', 'spec.yes']],
      desc: {
        ps: 'په بکس کې نوی، دوه کاله رسمي ګرنټي، یوټیوب او نیټفلیکس. په هرات کې وړیا ډیلیوري.',
        fa: 'نو در بکس، دو سال گرنتی رسمی، یوتیوب و نتفلیکس. ارسال رایگان در هرات.',
        en: 'New in box, 2-year official warranty, YouTube & Netflix. Free delivery in Herat.'
      },
      seller: { name: 'هرات الکترونیک', type: 'shop', verified: true, phone: '+93700000005', whatsapp: '+93700000005' },
      createdAt: ago(2, 9), views: 158, sold: false
    },
    {
      id: 1012, cat: 'kids', city: 'kabul',
      title: { ps: 'د ماشومانو بایسکل (۶–۱۰ کلن) – لکه نوی', fa: 'بایسکل اطفال (۶ تا ۱۰ سال) – در حد نو', en: "Kids' bicycle (ages 6–10) – Like new" },
      price: 3500, currency: 'AFN', negotiable: true, delivery: true,
      images: [img('1485965120184-e220f721d03e'), img('1532298229144-0ec0c57515c7')],
      specs: [['size', '20"'], ['age', { ps: '۶–۱۰ کاله', fa: '۶ تا ۱۰ سال', en: '6–10 years' }], ['condition', 'spec.likeNew']],
      desc: {
        ps: 'زما زوی لوی شوی، بایسکل ډېر لږ کارول شوی. دواړه ټایرونه سم، زنګ او بریکونه کار کوي.',
        fa: 'پسرم بزرگ شده، بایسکل خیلی کم استفاده شده. هر دو تایر سالم، زنگ و بریک کار می‌کند.',
        en: 'My son outgrew it – barely used. Both tyres fine, bell and brakes work.'
      },
      seller: { name: 'مریم', type: 'private', verified: false },
      createdAt: ago(0, 12), views: 54, sold: false
    },
    {
      id: 1013, cat: 'services', city: 'kabul',
      title: { ps: 'د ایرکنډیشن او یخچال ترمیم – په کور کې خدمت', fa: 'ترمیم ایرکندیشن و یخچال – خدمات در منزل', en: 'AC & fridge repair – Home service' },
      price: null, currency: 'AFN', negotiable: true, delivery: false,
      images: [img('1621905251189-08b45d6a269e'), img('1504148455328-c376907d081c')],
      specs: [['type', { ps: 'ترمیم', fa: 'ترمیم', en: 'Repair' }], ['experience', 8, 'unit.years'], ['warranty', 'spec.yes']],
      desc: {
        ps: 'د ټولو ډولونو ایرکنډیشن، یخچال او واشنګ ماشین ترمیم، ګاز ډکول او نصب. په کابل کې کور ته راځو، قیمت د کار له کتلو وروسته.',
        fa: 'ترمیم همه نوع ایرکندیشن، یخچال و ماشین لباس‌شویی، گازگیری و نصب. در کابل به منزل می‌آییم، قیمت بعد از دیدن کار.',
        en: 'Repair of all AC, fridge and washing machine brands, gas refill and installation. Home visits in Kabul, price after inspection.'
      },
      seller: { name: 'استاد کریم', type: 'private', verified: true, phone: '+93700000006', whatsapp: '+93700000006' },
      createdAt: ago(3), views: 88, sold: false
    },
    {
      id: 1014, cat: 'vehicles', city: 'kandahar', featured: true,
      title: { ps: 'ټویوټا لینډ کروزر VXR 2018 – بشپړ آپشن', fa: 'تویوتا لندکروزر VXR 2018 – فول آپشن', en: 'Toyota Land Cruiser VXR 2018 – Full option' },
      price: 65000, currency: 'USD', negotiable: true, delivery: false,
      images: [img('1519641471654-76ce0107ad1b'), img('1619767886558-efdc259cde1a'), img('1605559424843-9e4c228bf1c2'), img('1549317661-bd32c8ce0db2'), img('1542362567-b07e54358753'), img('1555215695-3004980ad54e')],
      specs: [['brand', 'Toyota'], ['model', 'Land Cruiser VXR'], ['year', '2018'], ['mileage', 60000, 'unit.km'], ['fuel', 'spec.petrol'], ['transmission', 'spec.auto'], ['color', { ps: 'تور', fa: 'سیاه', en: 'Black' }], ['condition', 'spec.used']],
      desc: {
        ps: 'بشپړ آپشن، سنروف، د څرمنې سیټونه، ۳۶۰ کمره. یو لاس، د کندهار نمبر پلیټ، هیڅ حادثه نه ده کړې.',
        fa: 'فول آپشن، سانروف، چوکی چرمی، کمره ۳۶۰. یک دست، نمبر پلیت قندهار، بدون کوچک‌ترین تصادف.',
        en: 'Full option, sunroof, leather seats, 360° camera. Single owner, Kandahar plates, accident-free.'
      },
      seller: { name: 'کندهار موټرز', type: 'shop', verified: true, phone: '+93700000007', whatsapp: '+93700000007' },
      createdAt: ago(1, 8), views: 731, sold: false
    },
    {
      id: 1015, cat: 'other', city: 'balkh',
      title: { ps: 'افغاني لاسي قالین ۳×۴ متره – خالص وړۍ', fa: 'قالین دستباف افغانی ۳×۴ متر – پشم خالص', en: 'Handmade Afghan carpet 3×4 m – Pure wool' },
      price: 45000, currency: 'AFN', negotiable: true, delivery: true,
      images: [img('1600166898405-da9535204843'), img('1596079890744-c1a0462d0975')],
      specs: [['size', '3 × 4 m'], ['material', { ps: 'وړۍ', fa: 'پشم', en: 'Wool' }], ['type', { ps: 'اندخویی', fa: 'اندخویی', en: 'Andkhoy' }], ['condition', 'spec.new']],
      desc: {
        ps: 'د اندخوی اصلي لاسي قالین، طبیعي رنګونه، ۱۰۰٪ وړۍ. ټول افغانستان ته ډیلیوري، بهر ته لېږل هم کېږي.',
        fa: 'قالین دستباف اصل اندخوی، رنگ‌های طبیعی، ۱۰۰٪ پشم. ارسال به سراسر افغانستان و خارج از کشور.',
        en: 'Genuine handmade Andkhoy carpet, natural dyes, 100% wool. Delivery across Afghanistan and abroad.'
      },
      seller: { name: 'د بلخ قالین', type: 'shop', verified: true },
      createdAt: ago(7), views: 176, sold: false
    },
    {
      id: 1016, cat: 'other', city: 'kabul',
      title: { ps: 'د طب د پوهنځي کتابونه (۱۲ ټوکه)', fa: 'کتاب‌های فاکولته طب (۱۲ جلد)', en: 'Medical faculty textbooks (12 volumes)' },
      price: 4000, currency: 'AFN', negotiable: true, delivery: true,
      images: [img('1512820790803-83ca734da794'), img('1495446815901-a7297e633e8d')],
      specs: [['quantity', '12'], ['condition', 'spec.used']],
      desc: {
        ps: 'د طب د لومړي او دویم کال ټول کتابونه، پاک او بشپړ.',
        fa: 'تمام کتاب‌های سال اول و دوم طب، پاک و مکمل.',
        en: 'All first- and second-year medical textbooks, clean and complete.'
      },
      seller: { name: 'ډاکټر سمیع', type: 'private', verified: false },
      createdAt: ago(12), views: 63, sold: true
    },
    {
      id: 1017, cat: 'electronics', city: 'kabul',
      title: { ps: 'سوني WH-1000XM4 هیډفون – نوی، سیل شوی', fa: 'هدفون سونی WH-1000XM4 – نو، سیل شده', en: 'Sony WH-1000XM4 headphones – New, sealed' },
      price: 18500, currency: 'AFN', negotiable: false, delivery: true,
      images: [img('1505740420928-5e560c06d30e'), img('1484704849700-f032a568e944')],
      specs: [['brand', 'Sony'], ['model', 'WH-1000XM4'], ['color', { ps: 'تور', fa: 'سیاه', en: 'Black' }], ['condition', 'spec.new'], ['warranty', 'spec.yes']],
      desc: {
        ps: 'نوی او سیل شوی، د نویز کنسلینګ تر ټولو ښه هیډفون. له یو کال ګرنټي سره.',
        fa: 'نو و سیل شده، بهترین هدفون نویز کنسلینگ. با یک سال گرنتی.',
        en: 'Brand new, sealed – best-in-class noise cancelling. 1-year warranty.'
      },
      seller: { name: 'Zahir Mobile', type: 'shop', verified: true, phone: '+93700000002', whatsapp: '+93700000002' },
      createdAt: ago(0, 3), views: 41, sold: false
    },
    {
      id: 1018, cat: 'property', city: 'kabul',
      title: { ps: 'دوه خونې اپارتمان په کرایه – کابل، کارته څلور', fa: 'آپارتمان دو اتاقه کرایی – کابل، کارته چهار', en: '2-bedroom apartment for rent – Kabul, Karte Char' },
      price: 12000, currency: 'AFN', per: 'unit.month', negotiable: true, delivery: false,
      images: [img('1502672260266-1c1ef2d93688'), img('1560448204-e02f11c3d0e2'), img('1600566753190-17f0baa2a6c3')],
      specs: [['rooms', '2'], ['area', 85, 'unit.m2'], ['floor', '2'], ['type', { ps: 'په کرایه', fa: 'کرایی', en: 'For rent' }], ['condition', 'spec.likeNew']],
      desc: {
        ps: 'دوهم پوړ، دوه خونې، صالون، پخلنځی، تشناب. ۲۴ ساعته برېښنا او ګرمې اوبه. کرایه میاشتنۍ، یوه میاشت پیشکي.',
        fa: 'منزل دوم، دو اتاق خواب، صالون، آشپزخانه، تشناب. برق ۲۴ ساعته و آب گرم. کرایه ماهانه، یک ماه پیش‌پرداخت.',
        en: '2nd floor, 2 bedrooms, living room, kitchen, bathroom. 24h power and hot water. Monthly rent, one month deposit.'
      },
      seller: { name: 'انجنیر رحیم', type: 'private', verified: true, phone: '+93700000008', whatsapp: '+93700000008' },
      createdAt: ago(0, 20), views: 297, sold: false
    }
  ];

  /* ---------- 6. Export ---------- */
  global.DATA = {
    SITE: SITE,
    CATEGORIES: CATEGORIES,
    PROVINCES: PROVINCES,
    ADS: ADS,
    PLACEHOLDER: PLACEHOLDER,
    catById:  (id) => CATEGORIES.find((c) => c.id === id) || null,
    cityById: (id) => PROVINCES.find((p) => p.id === id) || null,
    adById:   (id) => ADS.find((a) => String(a.id) === String(id)) || null
  };

})(window);
