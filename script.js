/* =========================================================
   script.js — منطق الموقع الكامل لموقع "طيور البنفسج"
   (السلة، الفلاتر، الهيرو، العروض، الواتساب، اللايت بوكس)
   ========================================================= */
"use strict";

/* ---------- أدوات مساعدة ---------- */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const fmt = n => `${(+n).toLocaleString("ar-EG")} جنيه`;
const CART_KEY = "tayarat_alkhair_raw_cart";

const getProduct = id => CONFIG.products.find(p => p.id === +id);

/* ---------- الترويسة ---------- */
function buildHeader() {
  $("#topBarText").textContent = `🚚 توصيل لحد باب البيت — ${CONFIG.deliveryAreas.split("—")[0].trim()}`;
  $("#logoImg").src = CONFIG.logo;
  $("#logoImg").alt = CONFIG.shopName;
  $("#brandName").textContent = CONFIG.shopName;
  $("#brandSlogan").textContent = CONFIG.shopSlogan;
  $$(".wa-order").forEach(a => {
    a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("أهلاً، حابب أطلب من " + CONFIG.shopName)}`;
    a.target = "_blank";
    a.style.display = "inline-flex";
  });
}

/* ---------- الهيرو سلايدر ---------- */
const heroSlides = [
  { img: "images/hero-1.webp", kicker: "طازة من المزرعة كل صبح", title: "طازة كل يوم.. جودة تستاهلها", desc: "دواجن مذبوحة وتتجهز بنفس اليوم، من غير تجميد ولا تخزين — طعم الفراخ البلدي الحقيقي." },
  { img: "images/hero-2.webp", kicker: "بط وحمام بلدي", title: "من عندنا لمطبخك بأعلى جودة", desc: "كل الطيور بتتنضف وتتغلف بعناية عشان توصلك جاهزة للطبخ على طول." },
  { img: "images/packaging.webp", kicker: "تجهيز وتغليف بعناية", title: "قطعياتك جاهزة لمطبخك", desc: "صدور ودبابيس وقطعيات نيّة سادة، اختار الكمية والتقطيع اللي يناسبك." }
];

let slideIndex = 0, slideTimer = null;


const previewMode=window.parent!==window&&location.hash==="#shop-preview";
const textSafe=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function stopOrder(){
 if(previewMode||CONFIG.site?.orderOpen===false){
  showToast(previewMode?"المعاينة فقط":CONFIG.site.closedMessage);return true
 }
 return false
}
let lastDesign="",firstHeadings;
function applyDesign(d){
 const site=d.site;if(!site)return;
 const name=site.name,expand=t=>t.replaceAll("{المحل}",()=>name).replaceAll("{المناطق}",()=>d.deliveryAreas);
 const set=(selector,value)=>{const node=$(selector);if(node)node.textContent=expand(value)};
 const designKey=JSON.stringify([site,d.categories,d.products.map(p=>[p.cat,p.img]),d.deliveryAreas]);
 if(lastDesign===designKey)return;
 lastDesign=designKey;
 Object.assign(CONFIG,{shopName:name,shopSlogan:site.slogan,logo:site.logo,features:site.features,gallery:site.gallery});
 buildHeader();
 document.title=expand(site.pageTitle);
 $('meta[name="description"]').content=expand(site.pageDescription);
 $('meta[property="og:title"]').content=document.title;
 $('meta[property="og:image"]').content=new URL(site.slides[0].img,location.origin).href;
 $('link[rel=icon]').href=site.logo;
 for(const [key,color] of Object.entries({red:site.red,green:site.green,"green-dark":site.dark,cream:site.cream}))document.documentElement.style.setProperty("--"+key,color);
 const rule=$("#storeRules")||document.head.appendChild(document.createElement("style"));rule.id="storeRules";
 rule.textContent='body section[data-off],body li[data-off],body [data-shop-hide]{display:none!important} .block-text,.about-text p,.feature-card,.slide-content,.section-title,.section-sub,.footer-grid,.contact-item,.brand-name{overflow-wrap:anywhere}.brand-name{white-space:normal}.brand{min-width:0} .brand-name,.brand-slogan{max-width:100%} @media(max-width:768px),(max-height:500px) and (pointer:coarse) and (max-width:980px){body section[data-mobile-off],body li[data-mobile-off]{display:none!important}body section#cats[data-mobile-on]:not([data-off]),body section#gallery[data-mobile-on]:not([data-off]),body li[data-mobile-on]:has(a[href="#gallery"]),body li[data-mobile-on] a[href="#gallery"]{display:block!important}}';

 if(!firstHeadings)firstHeadings=new Map(site.sections.map(x=>[x.id,$("#"+x.id+" h2")?.cloneNode(true)]));

 const fragment=document.createDocumentFragment();
 for(const x of site.sections){
  const sec=$("#"+x.id);if(!sec)continue;
  fragment.append(sec);
  sec.toggleAttribute("data-off",!x.visible);
  sec.toggleAttribute("data-mobile-off",!x.mobile);
  sec.toggleAttribute("data-mobile-on",x.mobile);
  const heading=$("h2",sec),original=firstHeadings.get(x.id);
  if(heading&&original){
   const copy=original.cloneNode(true);
   if(expand(x.title)===original.textContent.replace("طيور البنفسج",name)){
    if(x.id==="why")$("span",copy).textContent=name;
   }else copy.textContent=expand(x.title);
   heading.replaceWith(copy)
  }
  if(x.id!=="offers")set("#"+x.id+" .section-sub",x.subtitle);
  for(const bar of [$("#navLinks"),$(".footer-links")]){
   const link=$('a[href="#'+x.id+'"]',bar);
   if(!link)continue;
   const li=link.closest("li");bar.append(li);
   li.toggleAttribute("data-off",!x.visible||!x.nav);
   li.toggleAttribute("data-mobile-off",!x.mobile);
   li.toggleAttribute("data-mobile-on",x.mobile&&x.visible&&!!x.nav);
   link.textContent=x.nav;
  }
 }
 $("header").after(fragment);
 heroSlides.splice(0,heroSlides.length,...site.slides);
 slideIndex=0;renderHero();renderFeatures();renderGallery();renderCategories();
 set(".about-text p",site.about1);set(".about-text p+p",site.about2);
 $(".about-img img").src=site.aboutImg;$(".about-img img").alt=name;
 $(".about-points").replaceChildren(...site.points.split("\n").filter(Boolean).map(t=>{const li=document.createElement("li");li.textContent=expand(t);return li}));
 set(".footer-brand b",name);set(".footer-brand+p",site.footer);set("footer .footer-title",site.footerTitle);
 $(".footer-brand img").src=site.logo;$(".footer-brand img").alt=name;
 $(".copyright").lastChild.textContent=" "+name+" — "+site.copyright;
 set("#mobileOrder span",site.orderOpen?site.order:"الطلبات متوقفة");set(".desktop-order",site.orderOpen?site.order:"الطلبات متوقفة");
 set(".wa-order","💬 "+site.waLabel);set("#cartModal h3",site.cartTitle);
 for(const [selector,visible] of [["#callFloat",site.showPhone],["#floatWa",site.showWhats&&site.orderOpen],[".wa-order",site.orderOpen],["#voice-order",site.voice&&site.orderOpen&&!previewMode]]){
  $(selector)?.toggleAttribute("data-shop-hide",!visible);
 }
}

function renderHero() {
  const wrap = $("#heroSlides");
  wrap.innerHTML = heroSlides.map((s, i) => `
    <div class="slide ${i === 0 ? "active" : ""}">
      <div class="slide-bg"><img src="${s.img}" alt="${textSafe(s.title)}" ${i === 0 ? "" : 'loading="lazy"'}></div>
      <div class="container">
        <div class="slide-content">
          <span class="slide-kicker">${textSafe(s.kicker)}</span>
          <h1 class="slide-title">${textSafe(s.title)}</h1>
          <p class="slide-desc">${textSafe(s.desc)}</p>
          <div class="slide-cta">
            <a href="#products" class="btn btn-red">🛒 ${textSafe(CONFIG.site?.order||"اطلب الآن")}</a>
            <a href="#products" class="btn btn-outline" style="border-color:#fff;color:#fff">${textSafe(CONFIG.site?.browse||"تصفح منتجاتنا")}</a>
          </div>
        </div>
      </div>
    </div>`).join("");

const dots = $("#heroDots");
  dots.innerHTML = heroSlides.map((_, i) =>
    `<button data-slide="${i}" class="${i === 0 ? "active" : ""}" aria-label="شريحة ${i + 1}"></button>`).join("");

  dots.onclick=e=>{
    const b = e.target.closest("button[data-slide]");
    if (b) goSlide(+b.dataset.slide);
  };
  startAutoSlide();
}

function goSlide(i) {
  slideIndex = i;
  $$(".slide").forEach((s, idx) => s.classList.toggle("active", idx === i));
  $$("#heroDots button").forEach((d, idx) => d.classList.toggle("active", idx === i));
  startAutoSlide();
}

function startAutoSlide() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goSlide((slideIndex + 1) % heroSlides.length), (CONFIG.site?.speed||5.5)*1000);
}

/* ---------- الأقسام ---------- */
function renderCategories() {
  const grid = $("#catsGrid");
  grid.innerHTML = CONFIG.categories.filter(c=>CONFIG.products.some(p=>p.cat===c.id)).map(c => {
    // صورة القسم = صورة أول منتج فيه
    const p = CONFIG.products.find(p => p.cat === c.id);
    return `
    <button class="cat-card" data-cat="${c.id}">
      <img src="${c.img || (c.id === "cuts" ? "images/cuts.webp" : p ? p.img : CONFIG.logo)}" alt="${c.name}" loading="lazy">
      <div class="cat-card-body">
        <h3>${c.name}</h3><span>←</span>
      </div>
    </button>`;
  }).join("");

  grid.onclick=e=>{
    const card = e.target.closest(".cat-card");
    if (!card) return;
    setFilter(card.dataset.cat);

  };
}

/* ---------- المنتجات والفلاتر ---------- */
let productGroups = [];
let showAllProducts = false;
let currentFilter = '';
let menuOffset = 0;

let filtersBound=false;
function renderFilters() {
 const previousFilter = currentFilter;
 currentFilter="";
  const box = $("#filters");
  const grid = $("#productsGrid");
  const header = $("header");
  const categories = CONFIG.categories.filter(c => CONFIG.products.some(p => p.cat === c.id));
  box.setAttribute("role","group");
  box.setAttribute("aria-label","أقسام المنتجات");
  box.innerHTML = [{id:"all",name:textSafe(CONFIG.site?.allLabel||"كل المنتجات")}, ...categories].map(c =>
    `<button class="filter-btn" data-filter="${c.id}">${c.name}</button>`).join("");
  grid.classList.add("by-category");
  productGroups = categories.map(c => {
    const group = document.createElement("div");
    group.className = "menu-group";
    group.dataset.category = c.id;
    group.innerHTML = `<h3 class="menu-heading">${c.name}</h3><div class="products-grid"></div>`;
    const cards = $(".products-grid", group);
    CONFIG.products.filter(p => p.cat === c.id).forEach(p => {
      const card = grid.querySelector('[data-id="' + p.id + '"]');
      if (card) cards.append(card);
    });
    grid.append(group);
    return group;
  });
  if(filtersBound){if(showAllProducts){grid.classList.remove("by-category");highlightCategory("all")}else highlightCategory(categories.some(c=>c.id===previousFilter)?previousFilter:productGroups[0]?.dataset.category||"all");return}
  filtersBound=true;
  box.addEventListener("click", e => {
    const button = e.target.closest(".filter-btn");
    if (button) setFilter(button.dataset.filter);
  });
  let pending = false;
  function track() {
    pending = false;
    if (showAllProducts || !productGroups.length) return;
    const line = menuOffset + Math.min(115, Math.max(20,(innerHeight - menuOffset)*.28));
    let selected = productGroups[0];
    for (const group of productGroups) {
      if (group.getBoundingClientRect().top > line) break;
      selected = group;
    }
    highlightCategory(selected.dataset.category);
  }
  function resize() {
    $("#products").style.setProperty("--nav-height",header.offsetHeight+"px");
    menuOffset = header.offsetHeight + box.offsetHeight;
    track();
  }
  resize();
  const observer = new ResizeObserver(resize);
  [header,box,grid].forEach(el=>observer.observe(el));
  window.addEventListener("scroll", () => {
    if (!pending) { pending = true; requestAnimationFrame(track); }
  }, {passive:true});
}

function highlightCategory(id) {
  if (id === currentFilter) return;
  currentFilter = id;
  const bar = $("#filters");
  $$(".filter-btn",bar).forEach(b => {
    const selected = b.dataset.filter === id;
    b.classList.toggle("active",selected);
    b.setAttribute("aria-pressed",String(selected));
    if (selected) {
      const r = b.getBoundingClientRect(), bounds = bar.getBoundingClientRect();
      if (r.left < bounds.left || r.right > bounds.right)
        bar.scrollBy({left:r.left + r.width/2 - bounds.left - bounds.width/2,behavior:"instant"});
    }
  });
}

function setFilter(id) {
  const grid = $("#productsGrid");
  showAllProducts = id === "all";
  grid.classList.toggle("by-category",!showAllProducts);
  grid.classList.toggle("all-cards",showAllProducts);
  const target = productGroups.find(g => g.dataset.category === id) || grid;
  highlightCategory(id);
  window.scrollTo({top:scrollY + target.getBoundingClientRect().top - menuOffset - 8,behavior:"instant"});
}

function updateStockCountdowns(){
 document.querySelectorAll('.stock-countdown[data-until]').forEach(el=>{
  const left=Date.parse(el.dataset.until)-(Date.now()+serverClockOffset);
  if(!Number.isFinite(left)){el.textContent='';return}
  if(left<=0){
   el.innerHTML='<span class="stock-expired">لحظة واحدة… نحدّث حالة المنتج</span>';
   if(!el.dataset.refreshRequested){
    el.dataset.refreshRequested='1';
    refreshCatalog().then(ok=>{
     const product=getProduct(Number(el.closest('.product-card')?.dataset.id));
     if(!ok||!product||!product.available)delete el.dataset.refreshRequested;
    });
   }
   return;
  }
  const values=[
   [Math.floor(left/86400000),'يوم'],
   [Math.floor(left%86400000/3600000),'ساعة'],
   [Math.floor(left%3600000/60000),'دقيقة'],
   [Math.floor(left%60000/1000),'ثانية']
  ];
  const digits=n=>String(n).padStart(2,'0').replace(/\\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
  el.innerHTML='<span class="stock-countdown-title">الوقت المتبقي لعودة المنتج</span><span class="stock-countdown-units">'+values.map(([n,label])=>'<span class="stock-time-unit"><b>'+digits(n)+'</b><small>'+label+'</small></span>').join('')+'</span>';
 });
}
setInterval(updateStockCountdowns,1000);
function renderProducts() {
  const grid = $("#productsGrid");
  const list = CONFIG.products;
  grid.innerHTML = list.map((p, i) => `
    <article class="product-card ${!p.available ? "out-of-stock" : ""}" style="animation-delay:${i * 0.04}s" data-id="${p.id}">
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        ${p.oldPrice ? `<span class="badge">خصم ${Math.round((1 - p.price / p.oldPrice) * 100)}٪</span>` : ""}
        ${!p.available ? `<span class="out-stock"><span class="stock-overlay-panel"><span class="stock-overlay-kicker">تحديث التوفر</span><strong class="stock-overlay-title">نفد مؤقتًا</strong>${p.unavailable_until ? `<span class="stock-overlay-date"><small>التوفر المتوقع</small><b>${new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}).format(new Date(p.unavailable_until))}</b></span><small class="stock-countdown" data-until="${p.unavailable_until}"></small>` : `<span class="stock-overlay-date"><b>سيُتاح فور تجهيزه</b></span>`}</span></span>` : ""}
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price-row">
          <span class="price">${fmt(p.price)}</span>
          ${p.oldPrice ? `<span class="old-price">${fmt(p.oldPrice)}</span>` : ""}
          <span class="unit-tag">/${p.unit}</span>
        </div>
        <div class="qty-row">
          <label for="qty-${p.id}">الكمية (${p.unit})</label>
          <div class="menu-stepper">
            <button type="button" class="dec" aria-label="تقليل كمية ${p.name}" ${!p.available ? "disabled" : ""}>−</button>
            <input class="qty-input" id="qty-${p.id}" type="number" inputmode="decimal" min="${p.step}" step="${p.step}"
                   value="${p.step}" ${!p.available ? "disabled" : ""}>
            <button type="button" class="inc" aria-label="زيادة كمية ${p.name}" ${!p.available ? "disabled" : ""}>+</button>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn btn-red add-cart" ${!p.available ? "disabled" : ""}><svg class="add-icon" viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 4h4l3.6 16a2.5 2.5 0 0 0 2.5 2h12.4M7.3 9H29l-3.2 9H9.2"/>
              <g fill="currentColor" stroke="none"><circle cx="12" cy="27" r="2.35"/><circle cx="24" cy="27" r="2.35"/></g>
            </svg><span>${textSafe(CONFIG.site?.addLabel||"أضف للسلة")}</span></button>
        </div>
      </div>
    </article>`).join("");

  updateStockCountdowns();
  // الأحداث
  grid.querySelectorAll(".product-card").forEach(card => {
    const id = +card.dataset.id;
    const p = getProduct(id);
    if (!p.available) return;
    const input = $(".qty-input", card);
    const item = () => cart.find(i => i.id === id);
    const stepBy = delta => {
      if (item()) return changeQty(id, delta);
      input.value = Math.max(p.step, +(readQty(card, p) + delta).toFixed(2));
    };
    $(".inc", card).addEventListener("click", () => stepBy(p.step));
    $(".dec", card).addEventListener("click", () => stepBy(-p.step));
    input.addEventListener("change", () => {
      const current = item();
      if (input.value === "") input.value = current?.qty ?? p.step;
      const qty = readQty(card, p);
      if (current) changeQty(id, qty - current.qty);
    });
    $(".add-cart", card).addEventListener("click", () => {
      if (item()) openCart();
      else addToCart(id, readQty(card, p));
    });
    syncMenuItem(id);
  });
}

function readQty(card, p) {
  const input = card.querySelector(".qty-input");
  let q = parseFloat(input.value);
  if (!Number.isFinite(q) || q < p.step || !Number.isSafeInteger(Math.round(q / p.step))) q = p.step;
  // تقريب لأقرب خطوة
  q = Math.round(q / p.step) * p.step;
  input.value = q;
  return q;
}

/* ---------- السلة ---------- */
let cart = [];
function validCartRows(rows, checkMenu = true) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  return rows.filter(row => {
    if (!Number.isSafeInteger(row?.id) || row.id < 1 || seen.has(row.id)) return false;
    const product = checkMenu ? getProduct(row.id) : null;
    if (checkMenu && !product?.available) return false;
    if (typeof row.qty !== "number" || row.qty <= 0 ||
        !Number.isSafeInteger(row.qty / (product?.step ?? 0.5))) return false;
    seen.add(row.id);
    return true;
  }).map(({id,qty}) => ({id,qty}));
}
try { cart = validCartRows(JSON.parse(localStorage.getItem(CART_KEY)), false); } catch { cart = []; }
let pendingCartRows = [];

function syncMenuItem(id) {
  const card = document.querySelector('#productsGrid .product-card[data-id="' + id + '"]');
  if (!card) return;
  const p = getProduct(id);
  const item = cart.find(i => i.id === id);
  $(".qty-input", card).value = item?.qty ?? p.step;
  const action = $(".add-cart", card);
  $("span", action).textContent = item ? (CONFIG.site?.viewLabel||"عرض السلة") : (CONFIG.site?.addLabel||"أضف للسلة");
  action.classList.toggle("in-cart", !!item);
}

function saveCart(id) {
  try { if(!previewMode)localStorage.setItem(CART_KEY, JSON.stringify([...cart, ...pendingCartRows])); } catch {}
  updateCartBadge();
  syncMenuItem(id);
}

function updateCartBadge() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $$(".cart-count").forEach(el => {
    el.textContent = count;
    el.style.display = count ? "flex" : "none";
  });
}

function addToCart(id, qty) {
  if(stopOrder())return;
  const p = getProduct(id);
  if (!p?.available || typeof qty !== "number" || qty <= 0 || !Number.isSafeInteger(qty / p.step)) return;
  const found = cart.find(i => i.id === id);
  if (!Number.isSafeInteger(((found?.qty || 0) + qty) / p.step)) return;
  if (found) found.qty = +(found.qty + qty).toFixed(2);
  else cart.push({ id, qty });
  saveCart(id);
  showToast(`✅ ${p.name} في السلة · ${found?.qty ?? qty} ${p.unit}`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  const p = getProduct(id);
  const qty = +(item.qty + delta).toFixed(2);
  if (qty < p.step) return removeFromCart(id);
  if (!Number.isSafeInteger(qty / p.step)) return;
  item.qty = qty;
  saveCart(id);
  if ($("#cartModal").classList.contains("open")) {
    const row = document.querySelector('#cartItems .cart-item[data-id="' + id + '"]');
    $(".cart-qty span", row).textContent = qty + " " + p.unit;
    $(".cart-item-total", row).textContent = fmt(p.price * qty);
    renderSummary(cartSubtotal());
  }
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart(id);
  if ($("#cartModal").classList.contains("open")) renderCartItems();
  else showToast("تم حذف " + getProduct(id).name + " من السلة");
}

function cartSubtotal() {
  return cart.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
}

/* ---------- مودال السلة ---------- */
let orderY = 0, orderOpener, viewportFrame, revealTimer;
function fitOrder() {
  const modal = $("#cartModal");
  if (!modal.classList.contains("open")) return;
  const view = window.visualViewport;
  if (view && view.scale > 1.05) return;
  const height = Math.floor(view?.height || innerHeight);
  modal.style.setProperty("--visible-h", height + "px");
  modal.style.setProperty("--visible-top", (view?.offsetTop || 0) + "px");
  modal.classList.toggle("short-view", height < 330);
}
function revealOrderField() {
  const el = document.activeElement;
  if (!el?.matches("#cartModal input, #cartModal textarea, #cartModal select")) return;
  const panel = $(".cart-panel"), rect = el.getBoundingClientRect();
  const top = $(".cart-head").getBoundingClientRect().bottom + 8;
  const bottom = panel.getBoundingClientRect().bottom - 12;
  const row = el.parentElement.getBoundingClientRect();
  const focus = row.height <= bottom - top ? row : rect;
  if (focus.bottom > bottom) panel.scrollTop += focus.bottom - bottom;
  else if (focus.top < top) panel.scrollTop -= top - focus.top;
}
function adjustOrder() {
  if (!document.documentElement.classList.contains("order-open")) return;
  cancelAnimationFrame(viewportFrame);
  viewportFrame = requestAnimationFrame(() => {fitOrder(); revealOrderField()});
  clearTimeout(revealTimer);
  revealTimer = setTimeout(revealOrderField,280);
}
function openCart() {
  const modal = $("#cartModal");
  if (modal.classList.contains("open")) return;
  orderY = window.scrollY;
  orderOpener = document.activeElement;
  renderCartItems();
  document.documentElement.style.setProperty("--order-lock", -orderY+"px");
  document.documentElement.classList.add("order-open");
  document.body.style.overflow = "hidden";
  modal.classList.add("open");
  modal.setAttribute("aria-modal","true");
  for (const sibling of document.querySelectorAll("body > header,body > section,body > footer,body > a,body > button")) sibling.inert = true;
  fitOrder();
  modal.scrollTop = $(".cart-panel").scrollTop = 0;
  $("#cartClose").focus({preventScroll:true});
}
function closeCart() {
  const modal = $("#cartModal");
  if (!modal.classList.contains("open")) return;
  clearTimeout(revealTimer);
  cancelAnimationFrame(viewportFrame);
  if (modal.contains(document.activeElement)) document.activeElement.blur();
  modal.classList.remove("open");
  document.documentElement.classList.remove("order-open");
  document.body.style.overflow = "";
  for (const sibling of document.querySelectorAll("body > header,body > section,body > footer,body > a,body > button")) sibling.inert = false;
  window.scrollTo({top:orderY,left:0,behavior:"instant"});
  orderOpener?.focus({preventScroll:true});
}
function orderError(id, message) {
  const el = document.getElementById(id);
  $(".order-error")?.remove();
  $$(".cart-form [aria-invalid]").forEach(input=>{input.removeAttribute("aria-invalid");input.removeAttribute("aria-describedby")});
  const error = document.createElement("span");
  error.className = "order-error";
  error.id = "orderError";
  error.setAttribute("role","alert");
  error.textContent = message;
  el.after(error);
  el.setAttribute("aria-invalid","true");
  el.setAttribute("aria-describedby",error.id);
  el.focus();
  adjustOrder();
}
function setupOrderFields() {
  const modal = $("#cartModal");
  window.visualViewport?.addEventListener("resize",adjustOrder);
  window.visualViewport?.addEventListener("scroll",adjustOrder);
  window.addEventListener("resize",adjustOrder);
  modal.addEventListener("focusin",adjustOrder);
  modal.addEventListener("input", e => {
    if (!e.target.hasAttribute("aria-invalid")) return;
    e.target.removeAttribute("aria-invalid");
    e.target.removeAttribute("aria-describedby");
    $(".order-error")?.remove();
  });
  modal.addEventListener("keydown",e=>{
    if(e.key !== "Enter" || e.isComposing || !e.target.matches(".cart-form input")) return;
    e.preventDefault();
    const fields = $$(".cart-form input:not([type=hidden]), .cart-form textarea").filter(el=>el.getClientRects().length);
    const next = fields[fields.indexOf(e.target)+1];
    if(next) next.focus(); else e.target.blur();
  });
}

function renderCartItems() {
  const box = $("#cartItems");
  if (!cart.length) {
    box.innerHTML = `<div class="cart-empty">🛒 السلة فاضية لسه...<br>اختار من منتجاتنا الطازة وابدأ طلبك!</div>`;
    $("#checkoutBtn").disabled = true;
    renderSummary(0);
    return;
  }
  const unavailableInCart=cart.some(i=>!getProduct(i.id)?.available);
  $("#checkoutBtn").disabled = CONFIG.site?.orderOpen===false || unavailableInCart;
  if(unavailableInCart)showToast("فيه منتج خلص من السلة. احذفه قبل إتمام الطلب.");
  box.innerHTML = cart.map(i => {
    const p = getProduct(i.id);
    return `
    <div class="cart-item" data-id="${p.id}">
      <img src="${p.img}" alt="${p.name}">
      <div class="cart-item-info">
        <b>${p.name}</b>
        <small>${fmt(p.price)} / ${p.unit}</small>
      </div>
      <div class="cart-qty">
        <button class="dec" aria-label="تقليل كمية ${p.name}">−</button>
        <span aria-live="polite">${i.qty} ${p.unit}</span>
        <button class="inc" aria-label="زيادة كمية ${p.name}">+</button>
      </div>
      <span class="cart-item-total">${fmt(p.price * i.qty)}</span>
      <button class="cart-item-remove" aria-label="حذف">🗑</button>
    </div>`;
  }).join("");

  box.querySelectorAll(".cart-item").forEach(el => {
    const id = +el.dataset.id;
    el.querySelector(".inc").addEventListener("click", () => changeQty(id, getProduct(id).step));
    el.querySelector(".dec").addEventListener("click", () => changeQty(id, -getProduct(id).step));
    el.querySelector(".cart-item-remove").addEventListener("click", () => removeFromCart(id));
  });

  renderSummary(cartSubtotal());
}

function renderSummary(subtotal) {
  const isDelivery = ($("#deliveryMethod")?.value || "توصيل") === "توصيل";
  const freeDel = subtotal >= CONFIG.minOrderForFreeDelivery && subtotal > 0;
  const delivery = (!isDelivery || subtotal === 0 || freeDel) ? 0 : CONFIG.deliveryFee;
  const total = subtotal + delivery;
  $("#summaryBox").innerHTML = `
    <div class="summary-row"><span>إجمالي المنتجات</span><span>${fmt(subtotal)}</span></div>
    <div class="summary-row"><span>التوصيل ${freeDel ? "(مجاني 🎉)" : ""}</span><span>${delivery ? fmt(delivery) : "مجاني"}</span></div>
    <div class="summary-row total"><span>الإجمالي</span><span>${fmt(total)}</span></div>`;
  $("#checkoutBtn").textContent = CONFIG.site?.orderOpen===false ? CONFIG.site.closedMessage : `${CONFIG.site?.checkout||"إتمام الطلب عبر واتساب 💬"} — ${fmt(total)}`;
}

/* ---------- رسالة الواتساب ---------- */
async function checkoutWhatsApp() {
  if (checkoutWhatsApp.busy) return;
  checkoutWhatsApp.busy = true;
  const checkoutButton = $("#checkoutBtn");
  if (checkoutButton) checkoutButton.disabled = true;
  try {
    if(!await refreshCatalog()){showToast("راجع الأسعار والاتصال واضغط تاني.");return}
    if(stopOrder())return;
    const name = $("#custName").value.trim();
    const phone = $("#custPhone").value.trim()
      .replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15))
      .replace(/[\s()\-]/g, "")
      .replace(/^(?:\+20|0020|20)(?=1\d{9}$)/, "0");
    const prep = $("#prepSelect").value;
    const notes = $("#custNotes").value.trim();
    const method = $("#deliveryMethod").value;
    const address = $("#custAddress").value.trim();

    if (!name) { orderError("custName","من فضلك اكتب اسمك"); return; }
    if (!phone) { orderError("custPhone","من فضلك اكتب رقم الموبايل"); return; }
    if (!/^01[0125]\d{8}$/.test(phone)) { orderError("custPhone","راجع رقم الموبايل المصري، مثال 01xxxxxxxxx"); return; }
    if (method === "توصيل" && !address) { orderError("custAddress","من فضلك اكتب عنوان التوصيل"); return; }
    if (!cart.length) { showToast("🛒 السلة فاضية"); return; }

    const subtotal = cartSubtotal();
    const isDelivery = method === "توصيل";
    const freeDel = subtotal >= CONFIG.minOrderForFreeDelivery;
    const delivery = (!isDelivery || freeDel) ? 0 : CONFIG.deliveryFee;
    const total = subtotal + delivery;
    const lines = cart.map((i, n) => {
      const p = getProduct(i.id);
      return `${n + 1}) ${p.name} — ${i.qty} ${p.unit} × ${fmt(p.price)} = ${fmt(p.price * i.qty)}`;
    }).join("\n");

    const msg =
`🛒 طلب جديد من موقع ${CONFIG.shopName}

📦 المنتجات:
${lines}

💰 إجمالي المنتجات: ${fmt(subtotal)}
🚚 التوصيل: ${!isDelivery ? "استلام من المحل" : !delivery ? "مجاني 🎉" : fmt(delivery)}
💵 الإجمالي الكلي: ${fmt(total)}

👤 الاسم: ${name}
📱 الموبايل: ${phone}
🚗 طريقة الاستلام: ${method}
${method === "توصيل" ? `📍 العنوان: ${address}` : "🏪 الاستلام من المحل"}
🔪 التجهيز المطلوب: ${prep}
${notes ? `📝 ملاحظات: ${notes}` : ""}

⏰ موعد الطلب: ${new Date().toLocaleString("ar-EG")}`;

    const requestId = crypto.randomUUID ? crypto.randomUUID() : "ord-" + Date.now() + "-" + Math.random().toString(36).slice(2);
    let orderResult;
    try {
      const saved = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId, name, phone, address: method === "توصيل" ? address : "",
          method, prep, notes,
          items: cart.map(i => ({ id: i.id, qty: i.qty }))
        })
      });
      orderResult = await saved.json();
      if (!saved.ok || !orderResult.orderId) throw new Error(orderResult.error || "تعذر تسجيل الطلب");
    } catch (error) {
      showToast("تعذر تسجيل الطلب. لم يتم فتح واتساب حتى لا يضيع الطلب. حاول مرة أخرى.");
      return;
    }
    const confirmedMsg = msg + "\n\n🧾 رقم الطلب: " + orderResult.orderId;
    location.assign("https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent(confirmedMsg));
  } finally {
    checkoutWhatsApp.busy = false;
    if (checkoutButton) checkoutButton.disabled = false;
  }
}

/* ---------- العروض ---------- */
let offerTimer;
function renderOffers() {
 clearTimeout(offerTimer);
 $("#countdown").hidden=true;
 $("#countdown").style.display="none";
 $("#offers .section-sub").textContent=CONFIG.offers.length?"اختار العرض المناسب ليك":"مفيش عروض حالياً. شوف منتجاتنا الطازة.";
  if(CONFIG.site)$("#offers .section-sub").textContent=CONFIG.offers.length?CONFIG.site.sections.find(x=>x.id==="offers").subtitle:CONFIG.site.emptyOffers;
  const grid = $("#offersGrid");
  grid.innerHTML = CONFIG.offers.map(o => `
    <div class="offer-card">
      <img src="${o.img}" alt="${o.title}" loading="lazy">
      <div class="offer-body">
        <span class="offer-badge">🔥 ${o.badge}</span>
        ${o.end?'<small>حتى '+o.end.replace("T"," ")+' بتوقيت القاهرة</small>':""}
        <h3>${o.title}</h3>
        <p>${o.desc}</p>
        <div class="offer-price-row">
          <div><span class="offer-price">${fmt(o.price)}</span><span class="offer-old">${o.oldPrice?fmt(o.oldPrice):""}</span></div>
          <button class="btn btn-wa offer-wa" data-offer="${o.id}" data-title="${o.title}" data-price="${o.price}">${textSafe(CONFIG.site?.offerButton||"اطلب العرض 💬")}</button>
        </div>
      </div>
    </div>`).join("");

  grid.onclick=async e=>{
    const b = e.target.closest(".offer-wa");
    if (!b) return;
    if(!await refreshCatalog()||!CONFIG.offers.some(o=>o.id===Number(b.dataset.offer)&&o.price===Number(b.dataset.price)&&o.title===b.dataset.title)){showToast("راجع العرض الحالي واتصالك بالإنترنت.");return}
    if(stopOrder())return;
    const msg = `أهلاً ${CONFIG.shopName} 👋\nحابب أطلب: 🔥 ${b.dataset.title} — ${fmt(b.dataset.price)}`;
    location.assign("https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent(msg));
  };
}

function startCountdown() {
  const endsAt = new Date(CONFIG.offerCountdownEndsAt).getTime();
  if (isNaN(endsAt)) { $("#countdown").style.display = "none"; return; }

  const tick = () => {
    const diff = endsAt - Date.now();
    if (diff <= 0) {
      $("#countdown").innerHTML = `<div class="count-box"><b>انتهى</b><small>العرض</small></div>`;
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    const s = Math.floor(diff / 1000) % 60;
    $("#countdown").innerHTML = `
      <div class="count-box"><b>${d}</b><small>يوم</small></div>
      <div class="count-box"><b>${String(h).padStart(2, "0")}</b><small>ساعة</small></div>
      <div class="count-box"><b>${String(m).padStart(2, "0")}</b><small>دقيقة</small></div>
      <div class="count-box"><b>${String(s).padStart(2, "0")}</b><small>ثانية</small></div>`;
    setTimeout(tick, 1000);
  };
  tick();
}

/* ---------- ليه تختارنا ---------- */
function renderFeatures() {
  $("#featuresGrid").innerHTML = CONFIG.features.map(f => `
    <div class="feature-card">
      <div class="feature-icon">${textSafe(f.icon)}</div>
      <h3>${textSafe(f.title)}</h3>
      <p>${textSafe(f.desc)}</p>
    </div>`).join("");
}

/* ---------- المعرض ---------- */
function renderGallery() {
  const grid = $("#galleryGrid");
  grid.innerHTML = CONFIG.gallery.map((g, i) => `
    <figure class="gallery-item" data-idx="${i}">
      <img src="${g.img}" alt="${textSafe(g.caption)}" loading="lazy">
      <figcaption>${textSafe(g.caption)}</figcaption>
    </figure>`).join("");

  grid.onclick=e=>{
    const item = e.target.closest(".gallery-item");
    if (!item) return;
    const g = CONFIG.gallery[+item.dataset.idx];
    $("#lightboxImg").src = g.img;
    $("#lightboxCaption").textContent = g.caption;
    $("#lightbox").classList.add("open");
  };
}

/* ---------- تواصل معنا ---------- */
function renderContact() {
  $("#contactAddress").textContent = CONFIG.address;
  $("#contactHours").textContent = CONFIG.workingHours;
  $("#contactAreas").textContent = CONFIG.deliveryAreas;
  const tel = $("#contactPhone");
  tel.textContent = CONFIG.phone;
  tel.href = `tel:${CONFIG.phone}`;
  const wa = $("#contactWhats");
  wa.textContent = CONFIG.whatsapp.replace(/^20/, "0");
  wa.href = `https://wa.me/${CONFIG.whatsapp}`;
  const c=CONFIG.contact||{};
  const query=encodeURIComponent(c.mapQuery||CONFIG.address);
  const src="https://www.google.com/maps?q="+query+"&output=embed";
  if($("#gmap").getAttribute("src")!==src) $("#gmap").src=src;
  if($("#mapLink"))$("#mapLink").href=c.mapLink||"https://www.google.com/maps/search/?api=1&query="+query;
  for(const [id,link] of [["#fbLink",CONFIG.social.facebook],["#igLink",CONFIG.social.instagram]]){
    const el=$(id);
    el.style.display=link?"":"none";
    if(link)el.href=link;else el.removeAttribute("href");
  }
  $("#footerAddress").textContent=CONFIG.address;
  const footerPhone=$("#footerPhone")||$(".footer-contact a");
  footerPhone.textContent=CONFIG.phone;
  footerPhone.href="tel:"+CONFIG.phone;
  if($("#footerHours"))$("#footerHours").textContent=CONFIG.workingHours;
  else $(".footer-contact li:last-child").textContent="🕐 "+CONFIG.workingHours;
  $$(".wa-order").forEach(a=>a.href="https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent("أهلاً، حابب أطلب من "+CONFIG.shopName));
  $("#floatWa").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("أهلاً، حابب أطلب من " + CONFIG.shopName)}`;
  $("#callFloat").href = `tel:${CONFIG.phone}`;
  $("#yearNow").textContent = new Date().getFullYear();
}

/* ---------- توست ---------- */
let toastTimer;
function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ---------- التنقل والمودالات ---------- */
function setupNav() {
  const links = $("#navLinks");
  const toggle = $("#menuToggle");
  const mobile = matchMedia("(max-width: 768px)");
  toggle.setAttribute("aria-controls", links.id);
  function showMenu(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  }
  showMenu(false);
  toggle.addEventListener("click", () => showMenu(!links.classList.contains("open")));
  $("#menuClose").addEventListener("click", () => showMenu(false));
  document.addEventListener("click", e => {
    if (links.classList.contains("open") && !toggle.contains(e.target)
        && (!links.contains(e.target) || e.target.closest("a"))) showMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && links.classList.contains("open")) {
      showMenu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => showMenu(false));

  // تفعيل اللينك النشط أثناء السكرول

  window.addEventListener("scroll", () => {
    let current = "";
    $$("section[id]").forEach(s => { if (s.getClientRects().length && scrollY >= s.offsetTop - 140) current = s.id; });
    $$(".nav-links a").forEach(a =>
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  }, { passive: true });
}

function setupModals() {
  setupOrderFields();
  const desktopOrder = document.createElement("button");
  desktopOrder.type = "button";
  desktopOrder.className = "btn btn-red desktop-order";
  desktopOrder.textContent = $("#mobileOrder span").textContent;
  $(".nav-actions .cart-btn").after(desktopOrder);
  function startOrder() {
    if(stopOrder())return;
    if (cart.length) return openCart();
    $("#products").scrollIntoView({block: "start"});
  }
  desktopOrder.addEventListener("click", startOrder);
  $("#mobileOrder").addEventListener("click", startOrder);
  $$(".cart-btn").forEach(b => b.addEventListener("click", openCart));
  $("#cartClose").addEventListener("click", closeCart);

  // التبديل بين التوصيل والاستلام
  const methodInput = $("#deliveryMethod");
  const addressField = $("#addressField");
  $$(".delivery-toggle button").forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".delivery-toggle button").forEach(b => b.classList.toggle("active", b === btn));
      methodInput.value = btn.dataset.m;
      addressField.style.display = btn.dataset.m === "توصيل" ? "block" : "none";
      renderSummary(cartSubtotal());
    });
  });
  $("#cartModal").addEventListener("click", e => { if (e.target.id === "cartModal") closeCart(); });
  $("#checkoutBtn").addEventListener("click", checkoutWhatsApp);
  $("#lightboxClose").addEventListener("click", () => $("#lightbox").classList.remove("open"));
  $("#lightbox").addEventListener("click", e => {
    if (e.target.id === "lightbox") $("#lightbox").classList.remove("open");
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeCart(); $("#lightbox").classList.remove("open"); }
  });
}

/* ---------- تشغيل ---------- */
document.addEventListener("DOMContentLoaded", () => {
  if(previewMode)cart=[];
  pendingCartRows = cart.filter(i => !getProduct(i.id));
  cart = validCartRows(cart);
  buildHeader();
  renderHero();
  renderCategories();
  renderProducts();
  renderFilters();
  CONFIG.offers=[];
  renderOffers();
  renderFeatures();
  renderGallery();
  if(location.protocol==="file:") renderContact();
  else $$(".wa-order,#callFloat,#floatWa,#contactWhats,#contactPhone,#fbLink,#igLink").forEach(a=>a.removeAttribute("href"));
  setupNav();
  setupModals();
  monitorCatalog();
  updateCartBadge();
});

let menuStamp="",refreshing=null,refreshTimer,serverClockOffset=0;
function refreshCatalog(){
 if(previewMode)return Promise.resolve(false);
 if(refreshing)return refreshing;
 const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),6500);
 refreshing=fetch("/api/catalog",{cache:"no-store",signal:ac.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
  return applyCatalog(d);
 }).catch(()=>false).finally(()=>{clearTimeout(timeout);refreshing=null});
 return refreshing;
}
function monitorCatalog(){
 if(previewMode){
  document.addEventListener("click",e=>{if(e.target.closest("a")&&!e.target.closest('a[href^="#"]'))e.preventDefault()},true);
  window.addEventListener("message",e=>{
   if(e.origin!==location.origin||e.source!==parent||e.data?.type!=="owner-preview")return;
   applyCatalog(e.data.catalog);
  });
  return
 }
 let socket,retry,delay=2000,paused=false;
 function sync(){
  if(refreshing)refreshing.then(()=>refreshCatalog());
  else refreshCatalog();
 }
 function connect(){
  if(paused||socket||location.protocol!=="https:"||!window.WebSocket||!navigator.onLine)return;
  clearTimeout(retry);
  try{socket=new WebSocket("wss://"+location.host+"/api/catalog")}catch{return}
  socket.onopen=()=>{delay=2000;sync()};
  socket.onmessage=event=>{if(Number(event.data)>Number(CONFIG.version||0))sync()};
  socket.onclose=()=>{
   socket=null;
   if(!paused){retry=setTimeout(connect,delay);delay=Math.min(delay*2,60000)}
  };
 }
 window.addEventListener("online",()=>{connect();sync()});
 window.addEventListener("pagehide",()=>{paused=true;clearTimeout(retry);socket?.close()});
 window.addEventListener("pageshow",e=>{if(e.persisted){paused=false;connect();sync()}});
 connect();
 refreshCatalog();
 refreshTimer=setInterval(()=>{if(!document.hidden)refreshCatalog()},45000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshCatalog()});
}

function applyCatalog(d){
  if(!d.stamp||!Array.isArray(d.products))throw Error();
  if(d.server_time){const serverTime=Date.parse(d.server_time);if(Number.isFinite(serverTime))serverClockOffset=serverTime-Date.now();}
  if(menuStamp===d.stamp)return true;
  const was=JSON.stringify(cart.map(i=>[i.id,getProduct(i.id)?.price,getProduct(i.id)?.name])),oldFee=CONFIG.deliveryFee,oldLimit=CONFIG.minOrderForFreeDelivery;
  const oldWhatsApp=CONFIG.whatsapp;
  const menuChanged=!menuStamp||["products","offers","prep","deliveryFee","minOrderForFreeDelivery","categories","site"].some(k=>JSON.stringify(CONFIG[k])!==JSON.stringify(d[k]));
  Object.assign(CONFIG,d);
  if(d.contact){
    const {phone,whatsapp,address,facebook,instagram}=d.contact;
    Object.assign(CONFIG,{phone,whatsapp,address,social:{facebook,instagram}});
  }
  applyDesign(d);
  renderContact();
  $("#topBarText").textContent=d.site?(d.site.orderOpen?d.site.banner.replaceAll("{المناطق}",()=>d.deliveryAreas).replaceAll("{المحل}",()=>d.site.name):d.site.closedMessage):"🚚 توصيل لحد باب البيت — "+CONFIG.deliveryAreas;
  if(previewMode||d.site?.orderOpen===false){
    for(const a of $$(".wa-order,#floatWa")) a.removeAttribute("href");
  }
  if(!menuChanged){
    menuStamp=d.stamp;
    const changed=oldWhatsApp!==CONFIG.whatsapp;
    window.dispatchEvent(new CustomEvent("shopchange",{detail:{changed}}));
    return !changed;
  }
  const prep=$("#prepSelect"),method=prep.value;
  prep.replaceChildren(...d.prep.map(t=>new Option(t,t)));if(d.prep.includes(method))prep.value=method;
  cart = validCartRows([...cart, ...pendingCartRows]);
  pendingCartRows = [];
  try{if(!previewMode)localStorage.setItem(CART_KEY,JSON.stringify(cart))}catch{}
  renderProducts();renderFilters();renderOffers();updateCartBadge();
  if($("#cartModal").classList.contains("open"))renderCartItems();
  menuStamp=d.stamp;
  const changed=(!!was&&was!=='[]'&&oldWhatsApp!==CONFIG.whatsapp)||was!==JSON.stringify(cart.map(i=>[i.id,getProduct(i.id)?.price,getProduct(i.id)?.name]))||oldFee!==d.deliveryFee||oldLimit!==d.minOrderForFreeDelivery||method!==prep.value;
  if(changed&&(cart.length||was!=="[]"))showToast("اتحدّثت بيانات الطلب، راجع السلة.");
  window.dispatchEvent(new CustomEvent("shopchange",{detail:{changed}}));
  return !changed;
}
