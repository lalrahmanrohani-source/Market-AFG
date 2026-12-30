/* =========================================================
   Market AFG — js/i18n.js
   د ژبو سیسټم: پښتو (ps) · دري (fa) · English (en)
   ---------------------------------------------------------
   په نورو فایلونو کې کارول:
     I18N.t('nav.home')                 -> ژباړل شوی متن
     I18N.t('cats.count', {n: 5})       -> متن له متغیر سره
     I18N.pick({ps:'..',fa:'..',en:'..'}) -> د اوسنۍ ژبې متن
     I18N.lang -> 'ps'|'fa'|'en'        I18N.dir -> 'rtl'|'ltr'
     I18N.num(12500)   -> '۱۲٬۵۰۰' (ps/fa) یا '12,500' (en)
     I18N.digits(2025) -> '۲۰۲۵' یا '2025'
     I18N.price(12500,'AFN') -> '۱۲٬۵۰۰ افغانۍ'
     I18N.timeAgo(date) -> 'پرون' / 'دیروز' / 'Yesterday'
     I18N.setLang('en') -> ژبه بدلوي او 'langchange' پېښه خپروي
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 1. Config ---------- */
  const STORAGE_KEY  = 'marketafg_lang';
  const DEFAULT_LANG = 'ps';    // د سایټ اصلي ژبه: 'ps' | 'fa' | 'en'
  const AUTO_DETECT  = false;   // true = په لومړي ځل د کارونکي د براوزر ژبه پخپله وپېژنه

  const LANGS = {
    ps: { name: 'پښتو',    dir: 'rtl', html: 'ps'    },
    fa: { name: 'دری',     dir: 'rtl', html: 'fa-AF' },
    en: { name: 'English', dir: 'ltr', html: 'en'    }
  };

  const EASTERN = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];

  /* ---------- 2. Translations ---------- */
  const T = {

    /* ================= پښتو ================= */
    ps: {
      'meta.title': 'Market AFG | د افغانستان آنلاین بازار',
      'meta.desc': 'Market AFG – په افغانستان کې د هر ډول توکو د پلور او پیرود آنلاین بازار: موټر، کور او ځمکه، موبایل، الکترونیک، کالي او نور. مستقیم له پلورونکي سره په واټساپ اړیکه ونیسئ.',

      'search.placeholder': 'څه لټوې؟ موټر، کور، مبایل...',
      'search.btn': 'لټون',
      'nav.home': 'کور',
      'nav.categories': 'کټګورۍ',
      'nav.ads': 'اعلانونه',
      'nav.about': 'زموږ په اړه',
      'nav.contact': 'اړیکه',
      'header.login': 'ننوتل',
      'header.postAd': 'اعلان خپور کړه',

      'hero.badge': 'د افغانستان آنلاین بازار',
      'hero.title': 'هر څه <span class="highlight">خرڅ کړه</span>،<br>هر څه <span class="highlight">واخله</span>',
      'hero.desc': 'موټر، کور او ځمکه، موبایل، الکترونیک، کالي او نور – ټول په یوه ځای کې. مستقیم له پلورونکي سره په واټساپ یا تیلیفون اړیکه ونیسه.',
      'hero.btnAds': 'اعلانونه وګوره',
      'hero.btnCats': 'کټګورۍ',
      'hero.statAds': 'اعلانونه',
      'hero.statCats': 'کټګورۍ',
      'hero.statProv': 'ولایتونه',

      'cats.title': 'کټګورۍ',
      'cats.sub': 'خپله خوښه کټګوري انتخاب کړه او اعلانونه وګوره',
      'cats.count': '{n} اعلانونه',

      'ads.title': 'اعلانونه',
      'ads.sub': 'وروستي خپاره شوي اعلانونه',
      'ads.loadMore': 'نور اعلانونه',
      'ads.allShown': 'ټول اعلانونه ښودل شول',
      'ads.results': '{n} اعلانونه وموندل شول',
      'ads.resultsOne': 'یو اعلان وموندل شو',

      'filter.category': 'کټګوري',
      'filter.allCats': 'ټولې کټګورۍ',
      'filter.city': 'ولایت',
      'filter.allCities': 'ټول ولایتونه',
      'filter.price': 'قیمت (افغانۍ)',
      'filter.min': 'له',
      'filter.max': 'تر',
      'filter.sort': 'ترتیب',
      'filter.newest': 'تر ټولو نوي',
      'filter.cheap': 'ارزانه لومړی',
      'filter.expensive': 'قیمتي لومړی',
      'filter.delivery': 'یوازې ډیلیوري لرونکي',
      'filter.reset': 'پاکول',
      'chip.search': 'لټون',
      'chip.category': 'کټګوري',
      'chip.city': 'ولایت',
      'chip.price': 'قیمت',
      'chip.delivery': 'ډیلیوري شته',
      'chip.from': 'له',
      'chip.to': 'تر',

      'empty.title': 'هیڅ اعلان ونه موندل شو',
      'empty.sub': 'لټون یا فلټر بدل کړه',
      'empty.btn': 'ټول اعلانونه وګوره',

      'ad.new': 'نوی',
      'ad.sold': 'خرڅ شو',
      'ad.delivery': 'ډیلیوري',
      'ad.negotiable': 'د خبرو وړ',
      'ad.free': 'وړیا',
      'ad.details': 'تفصیل',
      'ad.whatsapp': 'واټساپ',
      'ad.call': 'زنګ',
      'ad.share': 'شریکول',
      'ad.photos': '{n} عکسونه',
      'cur.AFN': 'افغانۍ',
      'cur.USD': 'ډالر',

      'detail.specs': 'مشخصات',
      'detail.desc': 'تفصیل',
      'detail.seller': 'پلورونکی',
      'detail.deliveryYes': 'ډیلیوري شته',
      'detail.deliveryNo': 'ډیلیوري نشته – پخپله یې واخله',
      'detail.whatsapp': 'واټساپ پیغام',
      'detail.call': 'زنګ ووهه',
      'detail.share': 'شریک کړه',
      'detail.posted': 'خپور شوی',
      'detail.views': '{n} لیدنې',
      'detail.adId': 'د اعلان نمبر',
      'detail.fullscreen': 'بشپړ عکس',
      'seller.private': 'شخصي پلورونکی',
      'seller.shop': 'پلورنځی',
      'seller.verified': 'تایید شوی',

      'spec.brand': 'برانډ',
      'spec.model': 'ماډل',
      'spec.year': 'کال',
      'spec.condition': 'حالت',
      'spec.mileage': 'کیلومتراژ',
      'spec.fuel': 'د تیلو ډول',
      'spec.transmission': 'ګیربکس',
      'spec.color': 'رنګ',
      'spec.rooms': 'خونې',
      'spec.area': 'مساحت',
      'spec.floor': 'پوړ',
      'spec.storage': 'حافظه',
      'spec.ram': 'رام',
      'spec.size': 'اندازه',
      'spec.material': 'جنس',
      'spec.type': 'ډول',
      'spec.warranty': 'ګرنټي',
      'spec.age': 'عمر',
      'spec.quantity': 'مقدار',
      'spec.salary': 'معاش',
      'spec.experience': 'تجربه',
      'spec.new': 'نوی',
      'spec.likeNew': 'لکه نوی',
      'spec.used': 'کارول شوی',
      'spec.petrol': 'پټرول',
      'spec.diesel': 'ډیزل',
      'spec.hybrid': 'هایبرډ',
      'spec.electric': 'برقي',
      'spec.auto': 'اتومات',
      'spec.manual': 'ګیري (مینول)',
      'spec.yes': 'هو',
      'spec.no': 'نه',
      'spec.fullTime': 'بشپړ وخت',
      'spec.partTime': 'نیمه وخت',
      'unit.km': 'کیلومتره',
      'unit.m2': 'متر مربع',
      'unit.jerib': 'جریب',
      'unit.gb': 'GB',
      'unit.years': 'کاله',
      'unit.month': 'میاشت',

      'time.now': 'همدا اوس',
      'time.min1': 'یوه دقیقه مخکې',
      'time.min': '{n} دقیقې مخکې',
      'time.hour1': 'یو ساعت مخکې',
      'time.hour': '{n} ساعته مخکې',
      'time.day1': 'پرون',
      'time.day': '{n} ورځې مخکې',
      'time.week1': 'یوه اونۍ مخکې',
      'time.week': '{n} اونۍ مخکې',
      'time.month1': 'یوه میاشت مخکې',
      'time.month': '{n} میاشتې مخکې',

      'wa.msg': 'سلام، زه ستاسو د اعلان «{title}» په اړه په Market AFG کې لیوالتیا لرم. آیا لا هم شته؟',
      'share.text': '{title} – Market AFG',
      'share.copied': 'لینک کاپي شو ✓',
      'share.failed': 'لینک کاپي نه شو',

      'toast.langChanged': 'ژبه بدله شوه: {lang}',
      'toast.comingSoon': 'دا برخه به په راتلونکي قدم کې فعاله شي',
      'toast.loginRequired': 'د اعلان خپرولو لپاره لومړی ننوځه',
      'toast.noPhone': 'د دې اعلان لپاره شمېره نشته',
      'toast.authSoon': 'د حساب سیسټم به په راتلونکي قدم کې فعال شي',

      'about.tag': 'زموږ په اړه',
      'about.title': 'Market AFG څه شی دی؟',
      'about.desc': 'Market AFG د افغانستان آنلاین بازار دی چې هر څوک پکې خپل توکي په اسانۍ خرڅولی او پېرودلی شي. موږ غواړو پلورونکي او پېرودونکي په ټول هېواد کې په یوه باوري او ساده پلیټفارم کې سره ونښلوو.',
      'about.f1': 'د اعلان خپرول وړیا او اسانه',
      'about.f2': 'مستقیمه اړیکه په واټساپ او تیلیفون',
      'about.f3': 'تر ۱۰ عکسونو پورې د هر اعلان لپاره',
      'about.f4': 'د ډیلیوري معلومات له اعلان سره',
      'about.c1t': 'باوري',
      'about.c1d': 'هر اعلان له خپرېدو مخکې کتل کېږي',
      'about.c2t': 'چټک',
      'about.c2d': 'په څو ثانیو کې پلورونکي ته ورسېږه',
      'about.c3t': 'هر ځای',
      'about.c3d': 'په مبایل او کمپیوټر کې په بشپړه توګه کار کوي',
      'about.c4t': 'وړیا',
      'about.c4d': 'د پلور او پیرود لپاره هیڅ فیس نشته',

      'footer.desc': 'د افغانستان آنلاین بازار – هر څه خرڅ کړه، هر څه واخله.',
      'footer.links': 'چټک لینکونه',
      'footer.cats': 'کټګورۍ',
      'footer.contact': 'اړیکه',
      'footer.address': 'کابل، افغانستان',
      'footer.rights': 'ټول حقوق خوندي دي',

      'lb.hint': 'د زوم لپاره عکس کلک کړه',

      'auth.welcome': 'Market AFG ته ښه راغلاست',
      'auth.login': 'ننوتل',
      'auth.register': 'نوی حساب',
      'auth.email': 'ایمیل',
      'auth.password': 'پټنوم',
      'auth.loginBtn': 'ننوتل',
      'auth.name': 'بشپړ نوم',
      'auth.namePh': 'ستا نوم',
      'auth.phone': 'د مبایل شمېره',
      'auth.passPh': 'لږ تر لږه ۶ توري',
      'auth.registerBtn': 'حساب جوړ کړه',

      'common.close': 'بندول',
      'common.loading': 'انتظار وکړه...',
      'common.prev': 'مخکینی',
      'common.next': 'بل',
      'ad.link': 'لینک',
      'detail.link': 'لینک',
      'ad.link': 'Link',
      'detail.link': 'Link'
    },

    /* ================= دری ================= */
    fa: {
      'meta.title': 'Market AFG | بازار آنلاین افغانستان',
      'meta.desc': 'Market AFG – بازار آنلاین خرید و فروش هر نوع کالا در افغانستان: موتر، خانه و زمین، موبایل، الکترونیک، لباس و بیشتر. مستقیم با فروشنده از طریق واتساپ در تماس شوید.',

      'search.placeholder': 'چه چیزی جستجو می‌کنید؟ موتر، خانه، موبایل...',
      'search.btn': 'جستجو',
      'nav.home': 'خانه',
      'nav.categories': 'کتگوری‌ها',
      'nav.ads': 'اعلانات',
      'nav.about': 'درباره ما',
      'nav.contact': 'تماس',
      'header.login': 'ورود',
      'header.postAd': 'نشر اعلان',

      'hero.badge': 'بازار آنلاین افغانستان',
      'hero.title': 'هر چیز را <span class="highlight">بفروشید</span>،<br>هر چیز را <span class="highlight">بخرید</span>',
      'hero.desc': 'موتر، خانه و زمین، موبایل، الکترونیک، لباس و بیشتر – همه در یک جا. مستقیم با فروشنده از طریق واتساپ یا تلفن در تماس شوید.',
      'hero.btnAds': 'مشاهده اعلانات',
      'hero.btnCats': 'کتگوری‌ها',
      'hero.statAds': 'اعلان',
      'hero.statCats': 'کتگوری',
      'hero.statProv': 'ولایت',

      'cats.title': 'کتگوری‌ها',
      'cats.sub': 'کتگوری مورد نظر خود را انتخاب کنید و اعلانات را ببینید',
      'cats.count': '{n} اعلان',

      'ads.title': 'اعلانات',
      'ads.sub': 'آخرین اعلانات نشر شده',
      'ads.loadMore': 'اعلانات بیشتر',
      'ads.allShown': 'همه اعلانات نمایش داده شد',
      'ads.results': '{n} اعلان یافت شد',
      'ads.resultsOne': 'یک اعلان یافت شد',

      'filter.category': 'کتگوری',
      'filter.allCats': 'همه کتگوری‌ها',
      'filter.city': 'ولایت',
      'filter.allCities': 'همه ولایات',
      'filter.price': 'قیمت (افغانی)',
      'filter.min': 'از',
      'filter.max': 'تا',
      'filter.sort': 'ترتیب',
      'filter.newest': 'جدیدترین',
      'filter.cheap': 'ارزان‌ترین اول',
      'filter.expensive': 'گران‌ترین اول',
      'filter.delivery': 'فقط با ارسال (دیلیوری)',
      'filter.reset': 'پاک کردن',
      'chip.search': 'جستجو',
      'chip.category': 'کتگوری',
      'chip.city': 'ولایت',
      'chip.price': 'قیمت',
      'chip.delivery': 'ارسال دارد',
      'chip.from': 'از',
      'chip.to': 'تا',

      'empty.title': 'هیچ اعلانی یافت نشد',
      'empty.sub': 'جستجو یا فلتر را تغییر دهید',
      'empty.btn': 'مشاهده همه اعلانات',

      'ad.new': 'جدید',
      'ad.sold': 'فروخته شد',
      'ad.delivery': 'ارسال',
      'ad.negotiable': 'قابل مذاکره',
      'ad.free': 'رایگان',
      'ad.details': 'جزئیات',
      'ad.whatsapp': 'واتساپ',
      'ad.call': 'تماس',
      'ad.share': 'اشتراک‌گذاری',
      'ad.photos': '{n} عکس',
      'cur.AFN': 'افغانی',
      'cur.USD': 'دالر',

      'detail.specs': 'مشخصات',
      'detail.desc': 'توضیحات',
      'detail.seller': 'فروشنده',
      'detail.deliveryYes': 'ارسال (دیلیوری) دارد',
      'detail.deliveryNo': 'ارسال ندارد – تحویل حضوری',
      'detail.whatsapp': 'پیام واتساپ',
      'detail.call': 'تماس بگیرید',
      'detail.share': 'اشتراک‌گذاری',
      'detail.posted': 'نشر شده',
      'detail.views': '{n} بازدید',
      'detail.adId': 'شماره اعلان',
      'detail.fullscreen': 'تمام صفحه',
      'seller.private': 'فروشنده شخصی',
      'seller.shop': 'فروشگاه',
      'seller.verified': 'تأیید شده',

      'spec.brand': 'برند',
      'spec.model': 'مودل',
      'spec.year': 'سال',
      'spec.condition': 'حالت',
      'spec.mileage': 'کیلومتراژ',
      'spec.fuel': 'نوع سوخت',
      'spec.transmission': 'گیربکس',
      'spec.color': 'رنگ',
      'spec.rooms': 'اتاق‌ها',
      'spec.area': 'مساحت',
      'spec.floor': 'منزل',
      'spec.storage': 'حافظه',
      'spec.ram': 'رم',
      'spec.size': 'سایز',
      'spec.material': 'جنس',
      'spec.type': 'نوع',
      'spec.warranty': 'گرنتی',
      'spec.age': 'سن',
      'spec.quantity': 'مقدار',
      'spec.salary': 'معاش',
      'spec.experience': 'تجربه',
      'spec.new': 'نو',
      'spec.likeNew': 'در حد نو',
      'spec.used': 'استفاده شده',
      'spec.petrol': 'پترول',
      'spec.diesel': 'دیزل',
      'spec.hybrid': 'هایبرید',
      'spec.electric': 'برقی',
      'spec.auto': 'اتومات',
      'spec.manual': 'گیری (دستی)',
      'spec.yes': 'بله',
      'spec.no': 'خیر',
      'spec.fullTime': 'تمام وقت',
      'spec.partTime': 'نیمه وقت',
      'unit.km': 'کیلومتر',
      'unit.m2': 'متر مربع',
      'unit.jerib': 'جریب',
      'unit.gb': 'GB',
      'unit.years': 'سال',
      'unit.month': 'ماه',

      'time.now': 'همین حالا',
      'time.min1': 'یک دقیقه پیش',
      'time.min': '{n} دقیقه پیش',
      'time.hour1': 'یک ساعت پیش',
      'time.hour': '{n} ساعت پیش',
      'time.day1': 'دیروز',
      'time.day': '{n} روز پیش',
      'time.week1': 'یک هفته پیش',
      'time.week': '{n} هفته پیش',
      'time.month1': 'یک ماه پیش',
      'time.month': '{n} ماه پیش',

      'wa.msg': 'سلام، من به اعلان «{title}» شما در Market AFG علاقه‌مند هستم. آیا هنوز موجود است؟',
      'share.text': '{title} – Market AFG',
      'share.copied': 'لینک کاپی شد ✓',
      'share.failed': 'کاپی لینک ناموفق بود',

      'toast.langChanged': 'زبان تغییر کرد: {lang}',
      'toast.comingSoon': 'این بخش در مرحله بعدی فعال می‌شود',
      'toast.loginRequired': 'برای نشر اعلان اول وارد شوید',
      'toast.noPhone': 'شماره تماس برای این اعلان موجود نیست',
      'toast.authSoon': 'سیستم حساب کاربری در مرحله بعدی فعال می‌شود',

      'about.tag': 'درباره ما',
      'about.title': 'Market AFG چیست؟',
      'about.desc': 'Market AFG بازار آنلاین افغانستان است که هر کس می‌تواند در آن به آسانی اجناس خود را بفروشد یا بخرد. هدف ما این است که فروشندگان و خریداران را در سراسر کشور در یک پلتفرم مطمئن و ساده به هم وصل کنیم.',
      'about.f1': 'نشر اعلان رایگان و آسان',
      'about.f2': 'تماس مستقیم از طریق واتساپ و تلفن',
      'about.f3': 'تا ۱۰ عکس برای هر اعلان',
      'about.f4': 'معلومات ارسال (دیلیوری) همراه اعلان',
      'about.c1t': 'مطمئن',
      'about.c1d': 'هر اعلان قبل از نشر بررسی می‌شود',
      'about.c2t': 'سریع',
      'about.c2d': 'در چند ثانیه به فروشنده برسید',
      'about.c3t': 'همه جا',
      'about.c3d': 'در موبایل و کمپیوتر به طور کامل کار می‌کند',
      'about.c4t': 'رایگان',
      'about.c4d': 'هیچ فیسی برای خرید و فروش وجود ندارد',

      'footer.desc': 'بازار آنلاین افغانستان – هر چیز را بفروشید، هر چیز را بخرید.',
      'footer.links': 'لینک‌های سریع',
      'footer.cats': 'کتگوری‌ها',
      'footer.contact': 'تماس',
      'footer.address': 'کابل، افغانستان',
      'footer.rights': 'تمام حقوق محفوظ است',

      'lb.hint': 'برای زوم روی عکس کلیک کنید',

      'auth.welcome': 'به Market AFG خوش آمدید',
      'auth.login': 'ورود',
      'auth.register': 'حساب جدید',
      'auth.email': 'ایمیل',
      'auth.password': 'رمز عبور',
      'auth.loginBtn': 'ورود',
      'auth.name': 'نام کامل',
      'auth.namePh': 'نام شما',
      'auth.phone': 'شماره موبایل',
      'auth.passPh': 'حداقل ۶ حرف',
      'auth.registerBtn': 'ایجاد حساب',

      'common.close': 'بستن',
      'common.loading': 'لطفاً صبر کنید...',
      'common.prev': 'قبلی',
      'common.next': 'بعدی'
    },

    /* ================= English ================= */
    en: {
      'meta.title': 'Market AFG | Afghanistan Online Marketplace',
      'meta.desc': "Market AFG – Afghanistan's online marketplace to buy and sell anything: cars, property, mobiles, electronics, fashion and more. Contact sellers directly on WhatsApp.",

      'search.placeholder': 'What are you looking for? Cars, houses, phones...',
      'search.btn': 'Search',
      'nav.home': 'Home',
      'nav.categories': 'Categories',
      'nav.ads': 'Ads',
      'nav.about': 'About Us',
      'nav.contact': 'Contact',
      'header.login': 'Login',
      'header.postAd': 'Post an Ad',

      'hero.badge': "Afghanistan's Online Marketplace",
      'hero.title': 'Sell <span class="highlight">Anything</span>,<br>Buy <span class="highlight">Everything</span>',
      'hero.desc': 'Cars, property, mobiles, electronics, fashion and more – all in one place. Contact sellers directly via WhatsApp or phone.',
      'hero.btnAds': 'Browse Ads',
      'hero.btnCats': 'Categories',
      'hero.statAds': 'Ads',
      'hero.statCats': 'Categories',
      'hero.statProv': 'Provinces',

      'cats.title': 'Categories',
      'cats.sub': 'Pick a category and explore the latest ads',
      'cats.count': '{n} ads',

      'ads.title': 'Latest Ads',
      'ads.sub': 'Recently published listings',
      'ads.loadMore': 'Load More',
      'ads.allShown': 'All ads are shown',
      'ads.results': '{n} ads found',
      'ads.resultsOne': '1 ad found',

      'filter.category': 'Category',
      'filter.allCats': 'All categories',
      'filter.city': 'Province',
      'filter.allCities': 'All provinces',
      'filter.price': 'Price (AFN)',
      'filter.min': 'From',
      'filter.max': 'To',
      'filter.sort': 'Sort by',
      'filter.newest': 'Newest first',
      'filter.cheap': 'Price: low to high',
      'filter.expensive': 'Price: high to low',
      'filter.delivery': 'Delivery available only',
      'filter.reset': 'Reset',
      'chip.search': 'Search',
      'chip.category': 'Category',
      'chip.city': 'Province',
      'chip.price': 'Price',
      'chip.delivery': 'Delivery available',
      'chip.from': 'from',
      'chip.to': 'to',

      'empty.title': 'No ads found',
      'empty.sub': 'Try changing your search or filters',
      'empty.btn': 'Show all ads',

      'ad.new': 'New',
      'ad.sold': 'Sold',
      'ad.delivery': 'Delivery',
      'ad.negotiable': 'Negotiable',
      'ad.free': 'Free',
      'ad.details': 'Details',
      'ad.whatsapp': 'WhatsApp',
      'ad.call': 'Call',
      'ad.share': 'Share',
      'ad.photos': '{n} photos',
      'cur.AFN': 'AFN',
      'cur.USD': 'USD',

      'detail.specs': 'Specifications',
      'detail.desc': 'Description',
      'detail.seller': 'Seller',
      'detail.deliveryYes': 'Delivery available',
      'detail.deliveryNo': 'No delivery – pickup only',
      'detail.whatsapp': 'WhatsApp',
      'detail.call': 'Call now',
      'detail.share': 'Share',
      'detail.posted': 'Posted',
      'detail.views': '{n} views',
      'detail.adId': 'Ad ID',
      'detail.fullscreen': 'Full screen',
      'seller.private': 'Private seller',
      'seller.shop': 'Shop',
      'seller.verified': 'Verified',

      'spec.brand': 'Brand',
      'spec.model': 'Model',
      'spec.year': 'Year',
      'spec.condition': 'Condition',
      'spec.mileage': 'Mileage',
      'spec.fuel': 'Fuel',
      'spec.transmission': 'Transmission',
      'spec.color': 'Color',
      'spec.rooms': 'Rooms',
      'spec.area': 'Area',
      'spec.floor': 'Floor',
      'spec.storage': 'Storage',
      'spec.ram': 'RAM',
      'spec.size': 'Size',
      'spec.material': 'Material',
      'spec.type': 'Type',
      'spec.warranty': 'Warranty',
      'spec.age': 'Age',
      'spec.quantity': 'Quantity',
      'spec.salary': 'Salary',
      'spec.experience': 'Experience',
      'spec.new': 'New',
      'spec.likeNew': 'Like new',
      'spec.used': 'Used',
      'spec.petrol': 'Petrol',
      'spec.diesel': 'Diesel',
      'spec.hybrid': 'Hybrid',
      'spec.electric': 'Electric',
      'spec.auto': 'Automatic',
      'spec.manual': 'Manual',
      'spec.yes': 'Yes',
      'spec.no': 'No',
      'spec.fullTime': 'Full-time',
      'spec.partTime': 'Part-time',
      'unit.km': 'km',
      'unit.m2': 'm²',
      'unit.jerib': 'jerib',
      'unit.gb': 'GB',
      'unit.years': 'years',
      'unit.month': 'month',

      'time.now': 'Just now',
      'time.min1': '1 minute ago',
      'time.min': '{n} minutes ago',
      'time.hour1': '1 hour ago',
      'time.hour': '{n} hours ago',
      'time.day1': 'Yesterday',
      'time.day': '{n} days ago',
      'time.week1': '1 week ago',
      'time.week': '{n} weeks ago',
      'time.month1': '1 month ago',
      'time.month': '{n} months ago',

      'wa.msg': 'Hello, I am interested in your ad "{title}" on Market AFG. Is it still available?',
      'share.text': '{title} – Market AFG',
      'share.copied': 'Link copied ✓',
      'share.failed': 'Could not copy link',

      'toast.langChanged': 'Language changed: {lang}',
      'toast.comingSoon': 'This feature will be enabled in the next step',
      'toast.loginRequired': 'Please login to post an ad',
      'toast.noPhone': 'No phone number for this ad',
      'toast.authSoon': 'Accounts will be enabled in the next step',

      'about.tag': 'About Us',
      'about.title': 'What is Market AFG?',
      'about.desc': "Market AFG is Afghanistan's online marketplace where anyone can easily buy and sell their goods. Our goal is to connect sellers and buyers across the country on one trusted and simple platform.",
      'about.f1': 'Posting ads is free and easy',
      'about.f2': 'Direct contact via WhatsApp and phone',
      'about.f3': 'Up to 10 photos per ad',
      'about.f4': 'Delivery information with every ad',
      'about.c1t': 'Trusted',
      'about.c1d': 'Every ad is reviewed before publishing',
      'about.c2t': 'Fast',
      'about.c2d': 'Reach the seller within seconds',
      'about.c3t': 'Everywhere',
      'about.c3d': 'Works perfectly on mobile and desktop',
      'about.c4t': 'Free',
      'about.c4d': 'No fees for buying or selling',

      'footer.desc': "Afghanistan's online marketplace – sell anything, buy everything.",
      'footer.links': 'Quick Links',
      'footer.cats': 'Categories',
      'footer.contact': 'Contact',
      'footer.address': 'Kabul, Afghanistan',
      'footer.rights': 'All rights reserved',

      'lb.hint': 'Click image to zoom',

      'auth.welcome': 'Welcome to Market AFG',
      'auth.login': 'Login',
      'auth.register': 'Sign Up',
      'auth.email': 'Email',
      'auth.password': 'Password',
      'auth.loginBtn': 'Login',
      'auth.name': 'Full name',
      'auth.namePh': 'Your name',
      'auth.phone': 'Mobile number',
      'auth.passPh': 'At least 6 characters',
      'auth.registerBtn': 'Create account',

      'common.close': 'Close',
      'common.loading': 'Please wait...',
      'common.prev': 'Previous',
      'common.next': 'Next'
    }
  };

  /* ---------- 3. Engine ---------- */
  let current = DEFAULT_LANG;

  const isSupported = (l) => Object.prototype.hasOwnProperty.call(LANGS, l);

  function readStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function store(l) {
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) { /* private mode */ }
  }

  function detectLang() {
    // 1) ?lang=en  2) saved choice  3) browser (optional)  4) default
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (isSupported(fromUrl)) return fromUrl;
    const saved = readStored();
    if (isSupported(saved)) return saved;
    if (AUTO_DETECT) {
      const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
      if (nav.startsWith('ps')) return 'ps';
      if (nav.startsWith('fa') || nav.startsWith('prs')) return 'fa';
      if (nav.startsWith('en')) return 'en';
    }
    return DEFAULT_LANG;
  }

  /* translate a key; {vars} are replaced; falls back to default language, then the key itself */
  function t(key, vars) {
    const table = T[current] || T[DEFAULT_LANG];
    let str = table[key];
    if (str === undefined) str = T[DEFAULT_LANG][key];
    if (str === undefined) str = key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.split('{' + k + '}').join(vars[k]);
      });
    }
    return str;
  }

  function has(key) {
    return (T[current] && T[current][key] !== undefined) || T[DEFAULT_LANG][key] !== undefined;
  }

  /* pick the current-language value from {ps, fa, en} objects (categories, provinces, ...) */
  function pick(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[current] || obj[DEFAULT_LANG] || obj.en || obj.fa || obj.ps || '';
  }

  /* ---------- 4. Numbers & dates ---------- */
  function digits(value) {
    const s = String(value);
    return current === 'en' ? s : s.replace(/\d/g, (d) => EASTERN[d]);
  }

  function num(value) {
    const n = Number(value);
    if (!isFinite(n)) return digits(value);
    const s = n.toLocaleString('en-US');
    return current === 'en' ? s : digits(s).replace(/,/g, '٬').replace(/\./g, '٫');
  }

  function price(value, currency) {
    return num(value) + ' ' + t('cur.' + (currency || 'AFN'));
  }

  function timeAgo(input) {
    const d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return '';
    const sec  = Math.max(0, (Date.now() - d.getTime()) / 1000);
    const min  = Math.floor(sec / 60);
    const hour = Math.floor(sec / 3600);
    const day  = Math.floor(sec / 86400);
    const week = Math.floor(day / 7);
    const mon  = Math.floor(day / 30);
    if (min  < 1)  return t('time.now');
    if (hour < 1)  return min  === 1 ? t('time.min1')   : t('time.min',   { n: digits(min)  });
    if (day  < 1)  return hour === 1 ? t('time.hour1')  : t('time.hour',  { n: digits(hour) });
    if (week < 1)  return day  === 1 ? t('time.day1')   : t('time.day',   { n: digits(day)  });
    if (mon  < 1)  return week === 1 ? t('time.week1')  : t('time.week',  { n: digits(week) });
    return mon <= 1 ? t('time.month1') : t('time.month', { n: digits(mon) });
  }

  /* ---------- 5. Apply to DOM ---------- */
  function applyTo(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    root.querySelectorAll('[data-i18n-content]').forEach((el) => {
      el.setAttribute('content', t(el.getAttribute('data-i18n-content')));
    });
  }

  function apply() {
    const cfg = LANGS[current];
    const html = document.documentElement;
    html.setAttribute('lang', cfg.html);
    html.setAttribute('dir', cfg.dir);
    applyTo(document);

    const label = document.getElementById('langCurrent');
    if (label) label.textContent = cfg.name;
    document.querySelectorAll('.lang-menu [data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === current);
    });
  }

  function setLang(lang, opts) {
    if (!isSupported(lang)) return;
    const changed = lang !== current;
    current = lang;
    store(lang);
    apply();
    if (changed || (opts && opts.force)) {
      document.dispatchEvent(new CustomEvent('langchange', {
        detail: { lang: lang, name: LANGS[lang].name, dir: LANGS[lang].dir }
      }));
    }
  }

  /* ---------- 6. Language switcher (header dropdown) ---------- */
  function initSwitcher() {
    const sw   = document.getElementById('langSwitch');
    const btn  = document.getElementById('langBtn');
    const menu = document.getElementById('langMenu');
    if (!sw || !btn || !menu) return;

    const close = () => { sw.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = sw.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('[data-lang]').forEach((b) => {
      b.addEventListener('click', () => { setLang(b.getAttribute('data-lang')); close(); });
    });
    document.addEventListener('click', (e) => { if (!sw.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------- 7. Init & export ---------- */
  function init() {
    current = detectLang();
    store(current);
    apply();
    initSwitcher();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.I18N = {
    t, has, pick, digits, num, price, timeAgo,
    apply, applyTo, setLang,
    get lang() { return current; },
    get dir()  { return LANGS[current].dir; },
    get name() { return LANGS[current].name; },
    LANGS,
    DEFAULT_LANG
  };

})(window);
