/* =========================================================
   config.js — ملف الإعدادات المركزي لموقع "طيور البنفسج"
   عدّل أي قيمة هنا فقط، ولا تحتاج لتعديل ملف HTML نهائياً
   ========================================================= */

const CONFIG = {
  /* ---------- الهوية ---------- */
  shopName: "طيور البنفسج",
  shopSlogan: "طازة كل يوم.. جودة تستاهلها",
  logo: "images/logo.svg",

  /* ---------- الألوان (يمكن تغييرها أيضاً من style.css) ---------- */
  colors: {
    primary:   "#B1121C",  // أحمر عميق
    secondary: "#1E5631",  // أخضر داكن
    cream:     "#FBF6EA",  // كريمي دافئ
    dark:      "#232323"
  },

  /* ---------- التواصل ---------- */
  phone: "01001234567",               // رقم الهاتف
  whatsapp: "201001234567",           // رقم الواتساب بكود الدولة بدون +
  address: "١٥ شارع الجمهورية، وسط البلد، القاهرة",
  workingHours: "يومياً من ٩ صباحاً حتى ١١ مساءً",
  deliveryAreas: "جميع أحياء القاهرة والجيزة — التجمع والشيخ زايد خلال ٦٠ دقيقة",

  /* ---------- التوصيل ---------- */
  deliveryFee: 25,                    // رسوم التوصيل بالجنيه
  minOrderForFreeDelivery: 300,       // توصيل مجاني للطلبات فوق هذا المبلغ

  /* ---------- السوشيال ميديا ---------- */
  social: {
    facebook: "https://facebook.com/tayaratalkhair",
    instagram: "https://instagram.com/tayaratalkhair"
  },

  /* ---------- خريطة جوجل (ضع رابط التضمين Embed هنا) ---------- */
  googleMapsEmbed: "https://www.google.com/maps?q=Cairo+ Egypt&output=embed",

  /* ---------- الأقسام ---------- */
  categories: [
    { id: "white",   name: "فراخ بيضاء" },
    { id: "baladi",  name: "فراخ بلدي" },
    { id: "sasso",   name: "فراخ ساسو" },
    { id: "duck",    name: "بط" },
    { id: "rabbit",  name: "أرانب" },
    { id: "pigeon",  name: "حمام" },
    { id: "cuts",    name: "قطعيات الفراخ" },

  ],

  /* ---------- المنتجات ----------
     unit: "كيلو" | "قطعة" | "جوز"     step: مقدار الزيادة (يدعم الكسور مثل 0.5)
     available: true/false             oldPrice: اختياري لعرض خصم */
  products: [
    { id: 1,  name: "فراخ بيضاء كاملة",        desc: "فراخ بيضاء طازة مذبوحة اليوم ومنظفة وجاهزة للطبخ", price: 85,  oldPrice: 95,  unit: "كيلو",  step: 0.5, img: "images/chicken-white.webp",  cat: "white",     available: true },
    { id: 2,  name: "فراخ بلدي كاملة",         desc: "فرخة بلدي كاملة ومنظّفة، جاهزة للشوربة أو الفرن", price: 120, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/chicken-baladi.webp", cat: "baladi",    available: true },
    { id: 3,  name: "فراخ ساسو",               desc: "ساسو طازة بتعتبر أطيب فراخ، لحمها طري وطعمها مميز", price: 95,  oldPrice: null, unit: "كيلو", step: 0.5, img: "images/chicken-sasso.webp",  cat: "sasso",     available: true },
    { id: 4,  name: "بط بلدي منظف",            desc: "بط بلدي كامل ومنظف بالكامل وجاهز للمحشي والوصفات", price: 160, oldPrice: 185, unit: "كيلو",  step: 0.5, img: "images/duck-baladi.webp",    cat: "duck",      available: true },
    { id: 5,  name: "بط مسكوفي منظف",          desc: "بط مسكوفي فاخر، منظف بعناية وتغليف محكم يحفظ الطزاجة", price: 180, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/duck-muscovy.webp",   cat: "duck",      available: true },
    { id: 6,  name: "أرانب مذبوحة ومنظفة",     desc: "أرانب بلدي طازة، مذبوحة ومنظفة بالكامل بإتقان", price: 220, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/rabbit.webp",         cat: "rabbit",    available: true },
    { id: 7,  name: "حمام بلدي منظف",          desc: "حمام بلدي فاخر، جاهز للحمام المحشي والأطباق الراقية", price: 150, oldPrice: null, unit: "جوز",  step: 1,   img: "images/pigeon.webp",         cat: "pigeon",    available: true },
    { id: 8,  name: "صدور فراخ",               desc: "صدور فراخ طازة مفصولة بعناية، مثالية للدايت والمشويات", price: 130, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/breast.webp",         cat: "cuts",      available: true },
    { id: 9,  name: "بانيه فراخ",              desc: "شرائح صدور رفيعة سادة، من غير بقسماط أو توابل", price: 115, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/pane.webp",           cat: "cuts",      available: true },
    { id: 10, name: "أوراك فراخ",              desc: "أوراك فراخ طازة مفصولة، الخيار الأمثل للفرن والمشوي", price: 105, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/thighs.webp",         cat: "cuts",      available: true },
    { id: 11, name: "دبابيس فراخ",             desc: "دبابيس فراخ طازة بتقطيع احترافي وتغليف نظيف", price: 110, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/legs.webp",           cat: "cuts",      available: true },
    { id: 12, name: "أجنحة فراخ",              desc: "أجنحة طازة مثالية للمشويات والأطباق السريعة", price: 75,  oldPrice: null, unit: "كيلو", step: 0.5, img: "images/wings.webp",          cat: "cuts",      available: true },
    { id: 13, name: "مكعبات شيش سادة",               desc: "مكعبات فراخ نيّة من غير تتبيلة، جاهزة لأسياخ الشيش", price: 140, oldPrice: 155, unit: "كيلو", step: 0.5, img: "images/cubes.webp",        cat: "cuts", available: true },
    { id: 14, name: "كبد وقوانص",              desc: "كبد وقوانص طازة، مغسولة ونظيفة وجاهزة للطبخ", price: 65,  oldPrice: null, unit: "كيلو", step: 0.25, img: "images/liver.webp",          cat: "cuts",      available: true },
    { id: 15, name: "شرائح شاورما سادة",             desc: "شرائح فراخ رفيعة نيّة، من غير ملح أو توابل", price: 150, oldPrice: null, unit: "كيلو", step: 0.5, img: "images/strips.webp",       cat: "cuts", available: true },

  ],

  /* ---------- عروض النهارده ----------
     endsAt: تاريخ ووقت انتهاء العرض بصيغة ISO لعمل عداد تنازلي (اختياري) */
  offers: [
    { id: 101, title: "عرض العيلة الكبير", desc: "فراخ بيضاء كاملة ٣ كيلو + أوراك كيلو + دبابيس كيلو + أجنحة نص كيلو", price: 420, oldPrice: 520, img: "images/hero-1.webp", badge: "وفّر ١٠٠ جنيه" },

    { id: 103, title: "عرض البط البلدي", desc: "بط بلدي منظف ٢ كيلو", price: 300, oldPrice: 370, img: "images/duck-baladi.webp", badge: "خصم ١٩٪" }
  ],
  offerCountdownEndsAt: "2026-12-21T23:59:59",   // غيّر التاريخ لعرض محدد بوقت

  /* ---------- ليه تختارنا (عدّل أي ميزة قبل النشر) ---------- */
  features: [
    { icon: "🐔", title: "دواجن طازجة يومياً", desc: "الذبح والتجهيز يومياً صباحاً عشان توصلك أطزاج ما تكونش" },
    { icon: "☪️", title: "ذبح حلال", desc: "ذبح حلال ١٠٠٪ على الطريقة الشرعية وبإشراف كامل" },
    { icon: "🧼", title: "تنظيف وتجهيز بعناية", desc: "تنضيف وغسيل وتعقيم وتغليف محكم يليق بأعلى معايير النظافة" },
    { icon: "🏅", title: "جودة مضمونة", desc: "لو حصل أي ملاحظة، بنستبدل فوراً من غير أي أسئلة" },
    { icon: "💰", title: "أسعار تنافسية", desc: "أحسن سعر في المنطقة مع عروض يومية وأسبوعية حقيقية" },
    { icon: "🛵", title: "توصيل لحد باب البيت", desc: "توصيل سريع ومبرد يحافظ على الطزاجة لحد بابك" }
  ],

  /* ---------- معرض الصور ---------- */
  gallery: [
    { img: "images/chicken-white.webp",      caption: "فراخ بيضاء طازة منظفة بالكامل" },
    { img: "images/duck-baladi.webp",        caption: "بط بلدي جاهز للمحشي" },
    { img: "images/rabbit.webp",             caption: "أرانب بلدي طازة" },
    { img: "images/breast.webp",             caption: "صدور وقطعيات فراخ طازة" },
    { img: "images/packaging.webp",          caption: "تغليف احترافي محكم" },
    { img: "images/cuts.webp",            caption: "أوراك ودبابيس فراخ" },
    { img: "images/parts.webp",            caption: "قطعيات فراخ بالعظم" },
    { img: "images/cubes.webp",          caption: "مكعبات فراخ نيّة سادة" }
  ]
};
