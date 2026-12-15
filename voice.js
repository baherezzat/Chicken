/* Optional Egyptian Arabic voice ordering. No audio or customer data is stored here. */
(() => {
"use strict";
if (!window.HTMLDialogElement || typeof openCart !== "function") return;
const byId = id => document.getElementById(id);
const digits = s => s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
const norm = s => digits(s).toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
  .replace(/[ً-ْـ]/g,"").replace(/(\d)[٫,،](?=\d)/g,"$1.").replace(/[؟?!،,؛:]+/g," ").replace(/\.$/,"").trim().replace(/\s+/g," ");
const numbers = {صفر:0,زيرو:0,واحد:1,واحده:1,اتنين:2,اثنين:2,اثنان:2,تنين:2,تلاته:3,ثلاثه:3,تلات:3,ثلاث:3,اربعه:4,اربع:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,تمانيه:8,ثمانيه:8,تمنيه:8,تسعه:9,تسع:9,عشره:10,عشر:10,حداشر:11,اتناشر:12};
function phoneDigits(raw) {
  let parts=norm(raw).replace(/^(?:رقم(?:ي| الموبايل| التليفون| الهاتف)?|موبايلي|تليفوني)\s*/,"").replace(/[()+-]/g," ").trim().split(/\s+/);
  if(parts.some(w=>!(/^\d+$/.test(w)||Object.hasOwn(numbers,w))))return "";
  const value=parts.map(w=>numbers[w]??w).join("").replace(/^(?:0020|20)(?=1\d{9}$)/,"0");
  return value;
}
function phone(raw){
  const value=phoneDigits(raw);
  return /^01[0125]\d{8}$/.test(value)?value:"";
}
const products = [
  [14,"(?:كبد|كبده|كبدة) (?:و ?)?(?:ال)?قوانص|كبد|كبده|قوانص"],
  [1,"(?:فراخ|دجاج|فرخه) (?:بيضا[ءه]?|بيض|ابيض)(?: كامله)?|بيضا[ءه]?"],
  [2,"(?:فراخ|دجاج|فرخه) بلدي(?: كامله)?"],[3,"(?:فراخ|دجاج|فرخه) ساسو|ساسو"],
  [4,"بط بلدي(?: منظف)?"],[5,"بط مسكو[فڤ]ي(?: منظف)?|مسكو[فڤ]ي"],
  [6,"ارانب(?: مذبوحه ومنظفه)?|ارنب"],[7,"حمام(?: بلدي)?(?: منظف)?"],
  [8,"صدور|صدر"],[9,"بانيه|باني"],[10,"اوراك|وراك|ورك"],[11,"دبابيس|دبوس"],
  [12,"اجنحه|جوانح|جناحات|جناح"],[13,"(?:مكعبات )?شيش(?: طاووق| طاووك| ساده)?"],
  [15,"(?:شرائح )?شاورما(?: ساده)?"],["chicken","فراخ|فرخه|دجاج"],["duck","بط|بطه"]
].map(([id,re])=>[id,new RegExp("(?:^| )(?:ال)?(?:"+re+")"+(id>=8?"(?: (?:ال)?فراخ)?":"")+"(?= |$)")]);
function quantity(s,p) {
  if(!s)return null;
  const pair = p?.unit==="جوز";
  if(pair?/كيلو|كجم|كغ|نص|نصف/.test(s):/جوز|ازواج|زوج/.test(s))throw Error(pair?"الحمام بالجوز، محتاج كام جوز؟":"الصنف ده بالكيلو.");
  s=s.replace(/كيلو جرام|كيلوجرام|كيلو غرام|كيلوغرام|كيلوات|كجم|كغ/g,"كيلو")
    .replace(/كيلوين|جوزين|زوجين/g,"2").replace(/نصف/g,"نص").replace(/(?:^| )و ?نص$/," +نص")
    .replace(/^(?:ال)?(?:كيلو|جوز|زوج)(?= |$)/,"1").replace(/1 (?:واحد|1)$/,"1");
  if(/^(?:500 جرام|500 غرام)$/.test(s))s="0.5";
  s=s.replace(/ *(?:كيلو|ازواج|جوز|زوج)(?= |$)/g,"").trim();
  const half=s.endsWith(" +نص");
  if(half)s=s.slice(0,-4);
  const n=(s==="نص" ? .5:Object.hasOwn(numbers,s)?numbers[s]:/^\d+(?:\.\d+)?$/.test(s)?Number(s):NaN)+(half ? .5:0);
  if(!Number.isFinite(n)||n<=0||!Number.isSafeInteger(n/(p?.step||.5)))throw Error(pair?"قول عدد صحيح من أجواز الحمام.":"قول الكمية بنص كيلو أو مضاعفاته، زي كيلو ونص.");
  return n;
}
function parse(s) {
  s=s.replace(/^(?:لو سمحت |ممكن )/,"");
  const mode=/^(شيل|احذف|امسح|الغي|حذف) /.test(s)?"remove":/^(خلي|غير|عدل) /.test(s)?"set":/^(نقص|قلل) /.test(s)?"less":"add";
  s=s.replace(/^(?:لو سمحت |ممكن )?(?:انا )?(?:عايز|عاوز|عاوزه|عايزه|هات|ضيف|اضف|زود|زودلي|شيل|احذف|امسح|الغي|حذف|خلي|غير|عدل|نقص|قلل|اطلب|محتاج) /,"")
    .replace(/ (?:من السله|للسله|في السله|لو سمحت|بس)$/,"").replace(/ (?:من|لي) /g," ");
  s=s.replace(/^(?:عايز|عاوز|محتاج) اطلب /,"").replace(/^اطلب /,"").replace(/^لي /,"");
  for(const [id,re] of products){
    const m=s.match(re);
    if(!m)continue;
    const rest=s.replace(re," ").trim().replace(/\s+/g," ");
    const p=typeof id==="number"?getProduct(id):null;
    const q=quantity(rest,p);
    if(typeof id==="string"&&mode!=="add"){
      const matches=cart.filter(i=>id==="duck"?[4,5].includes(i.id):[1,2,3].includes(i.id));
      if(matches.length===1)return {id:matches[0].id,mode,q:mode==="remove"&&!q?0:q};
    }
    if(p&&!p.available)throw Error(p.name+" مش متاح دلوقتي.");
    return {id,mode,q:mode==="remove"&&!q?0:q};
  }
  throw Error("مش واضح الصنف. جرّب تقول كيلو بانيه أو نص كيلو أوراك.");
}
function parseList(s) {
  return s.replace(/كيلو و ?نص(?:ف)?/g,"كيلو ونص").replace(/كبد[ه]? و ?(?:ال)?قوانص/g,"قوانص").replace(/ و ?نص(?:ف)?(?= |$)/g," ونص")
    .split(/ (?:و(?!نص(?! كيلو)(?: |$)|احد|رك|راك) *|ثم |كمان )/).map(parse);
}

const host=document.createElement("div");
host.id="voice-order";
const root=host.attachShadow({mode:"open"});
const mic='<svg viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6"/></svg>';
root.innerHTML=`
<style>
*{box-sizing:border-box} [hidden]{display:none!important}
button,input,dialog{font:inherit}button{cursor:pointer;border:0;display:flex;align-items:center;justify-content:center;gap:7px;font-weight:800;border-radius:13px;padding:8px 13px;min-height:42px;background:#f3ecdc;color:var(--green-dark);touch-action:manipulation}
button:focus-visible,input:focus-visible{outline:3px solid #dbac34;outline-offset:1px}
#launch{position:fixed;z-index:891;left:20px;bottom:22px;background:var(--green-dark);color:white;border:2px solid white;box-shadow:0 4px 18px #153f2438;border-radius:28px;min-height:50px;padding:8px 17px;font-size:15px}
:host(.cart) #launch{z-index:1110;left:var(--cart-mic-left,70px);top:var(--cart-mic-top,34px);bottom:auto;width:41px;min-height:41px;padding:0}
:host(.cart) #launch span{display:none}
@media(max-width:768px),(max-height:500px) and (pointer:coarse){
#launch{width:46px;min-height:46px;padding:0;left:12px;bottom:calc(66px + env(safe-area-inset-bottom,0px))}
#launch span{display:none}
}
dialog{position:fixed;inset:0;margin:auto;width:min(400px,94vw);max-width:94vw;max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:0;border:none;background:#fffdf7;color:var(--green-dark);border-radius:22px;box-shadow:0 15px 65px #0003;direction:rtl;font-size:15px;line-height:1.6}
dialog::backdrop{background:#0c2019a6}
header,.row,form,footer{display:flex;align-items:center;gap:8px}
header{position:sticky;top:0;z-index:2;padding:10px 14px;background:var(--green-dark);color:white}
header b{flex:1;font-size:18px}header button{min-width:38px;min-height:38px;color:white;background:#ffffff1c;padding:4px 8px}
main{padding:14px 16px 6px}
#prompt{font-weight:800;font-size:17px;white-space:pre-line;overflow-wrap:anywhere}
#heard{font-size:13px;color:#625c53;overflow-wrap:anywhere}
#listen{background:var(--red);color:white;width:100%;margin:12px 0 7px;min-height:48px;font-size:16px}
#listen.on{background:var(--green-dark)}
#listen.on svg{animation:beat .8s ease-in-out alternate infinite}
@keyframes beat{to{transform:scale(.75);opacity:.6}}
@media(prefers-reduced-motion:reduce){#listen.on svg{animation:none}}
small{display:block;font-size:12px;color:#625c53;line-height:1.6}
#details{background:#f8f2e5;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14px;white-space:pre-line;overflow-wrap:anywhere}
form{margin-top:10px}input{width:100%;min-width:0;font-size:16px;padding:7px 10px;border:1px solid #d7d2c6;border-radius:12px;color:#172e20}
footer{padding:9px 16px 14px;flex-wrap:wrap}footer button{flex:1;font-size:14px;padding:8px;white-space:nowrap}
#next{background:var(--green-dark);color:white}#sound{font-size:12px}
</style>
<button id="launch" title="اطلب بصوتك" aria-label="اطلب بصوتك" aria-haspopup="dialog">${mic}<span>اطلب بصوتك</span></button>
<dialog aria-labelledby="title" dir="rtl">
<header>${mic}<b id="title">اطلب بصوتك</b><button id="sound" aria-pressed="true">الصوت شغّال</button><button id="close" aria-label="إغلاق المساعد">✕</button></header>
<main>
<div id="prompt" role="status"></div><div id="heard"></div>
<button id="listen">${mic}<span>ابدأ المحادثة</span></button>
<small id="notice">اضغط مرة واحدة. لما تظهر «بسمعك» اتكلم، وبعد كل رد الميكروفون هيفتح تلقائيًا. الصوت مولّد بالذكاء الاصطناعي. المتصفح ممكن يبعث الصوت لخدمة التعرّف على الكلام. تقدر تكتب بدل الصوت.</small>
<form><input aria-label="اكتب ردك" placeholder="مثلاً كيلو ونص بانيه" autocomplete="off" maxlength="240"><button>تأكيد</button></form>
<div id="details" hidden></div>
</main>
<footer><button id="next">كمّل الطلب</button><button id="manual">عرض السلة</button></footer>
</dialog>`;
const el=s=>root.querySelector(s);
const dialog=el("dialog"),launch=el("#launch"),input=el("input"),listen=el("#listen"),modal=byId("cartModal");
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let active=null,sound=true,stage="order",pending=[],timer;
const inCart=()=>modal.classList.contains("open");
const delivery=()=>byId("deliveryMethod").value==="توصيل";
const fieldNames={name:"custName",phone:"custPhone",address:"custAddress"};
const questions={name:"اسمك بالكامل إيه؟",phone:"قول رقم الموبايل رقم رقم، بداية من صفر.",address:"عنوان التوصيل بالتفصيل؟ اذكر المنطقة والشارع والعمارة والدور."};
const info=key=>byId(fieldNames[key]).value.trim();
function summary(){
  const sub=cartSubtotal(),fee=delivery()&&sub<CONFIG.minOrderForFreeDelivery&&sub>0?CONFIG.deliveryFee:0;
  return cart.map(i=>{const p=getProduct(i.id);return p.name+" · "+i.qty+" "+p.unit+" — "+fmt(i.qty*p.price)}).join("\n")+
    "\n"+(delivery()?"التوصيل "+fmt(fee):"استلام من المحل")+" · الإجمالي "+fmt(sub+fee);
}
function review(){
  return summary()+"\n"+info("name")+" · "+info("phone")+(delivery()?"\n"+info("address"):"")+"\nالتجهيز: "+byId("prepSelect").value+
    (byId("custNotes").value.trim()?"\nملاحظات: "+byId("custNotes").value.trim():"");
}
const player=new Audio();
function hush(){
  generation++;clearTimeout(playbackTimer);
  player.onplaying=player.onended=player.onerror=null;
  player.pause();
}
function playPrompt(message){
  const key=message.startsWith("أهلًا")?"normal":
    message.includes("فاضية")?"empty":message.startsWith("تمام")?"add3":
    message.startsWith("الرقم")?"fix3":message.startsWith("راجع الطلب")?"review":
    message.startsWith("التوصيل ")||message.startsWith("استلام من المحل")?"total":
    message.startsWith("تحب تطلب")?"ready":message.includes("مسكوفي")?"duck2":
    message.includes("ساسو")?"chicken":message.includes("كام جوز")?"pair":
    message.includes("محتاج كام كيلو")?"weight":message===questions.name?"name":
    message===questions.phone?"num3":message===questions.address?"address":"retry";
  const clip=window.shopVoiceAudio?.[key];
  if(!clip)return resumeAfter();
  const token=++generation;
  const finish=()=>{
    if(token!==generation)return;
    hush();
    resumeAfter();
  };
  if(running)status("المساعد بيرد… اضغط للإيقاف");
  player.onended=player.onerror=finish;
  playbackTimer=setTimeout(finish,2500);
  player.onplaying=()=>{
    if(token!==generation)return;
    clearTimeout(playbackTimer);
    playbackTimer=setTimeout(finish,Math.min(10000,1000*(player.duration||7)+900));
  };
  player.src="data:audio/mpeg;base64,"+clip;
  try {player.play()?.catch(finish)} catch {finish()}
}
function say(message){
  el("#prompt").textContent=message;
  dialog.scrollTop=0;
  el("#heard").textContent=stage==="order"||stage==="weight"||stage==="type"?el("#heard").textContent:"";
  const full=stage==="review";
  el("#next").textContent=full?"فتح واتساب":stage==="order"?"كمّل الطلب":"ارجع للمنتجات";
  el("#next").hidden=!cart.length&&stage==="order";
  el("#manual").textContent=inCart()?"رجوع للسلة":"عرض السلة";
  el("#details").hidden=!cart.length;
  el("#details").textContent=cart.length?(full?review()+"\nواتساب المحل: +"+CONFIG.whatsapp:summary()+(stage==="phone"?"\nالاسم: "+info("name"):stage==="address"?"\n"+info("name")+" · "+info("phone"):"")):"";
  input.placeholder=stage==="order"?"مثلاً كيلو ونص بانيه":stage==="review"?"مثلاً عدّل العنوان":"اكتب ردك هنا";
  input.inputMode=stage==="phone"?"tel":"text";
  hush();
  if(sound&&dialog.open&&!message.startsWith("كمّل باقي الرقم"))playPrompt(message);
  else resumeAfter();
}
function stop(){
  clearTimeout(restartTimer);
  clearTimeout(timer);
  const old=active;active=null;
  if(old){try{old.abort()}catch{}}
  if(!running)status("ابدأ المحادثة");
}
function dismiss(){
  pause();phonePart="";dialog.close();input.value="";pending=[];stage="order";
  el("#heard").textContent=el("#details").textContent=el("#prompt").textContent="";
}
function showCart(){if(!inCart())openCart()}
function checkout(){
  pending=[];stage="order";
  if(!cart.length)return say("السلة فاضية. تحب تطلب إيه؟");
  showCart();
  for(const key of ["name","phone","address"]){
    if(key==="address"&&!delivery())continue;
    if(!info(key)||(key==="phone"&&!phone(info(key)))){
      stage=key;return say(questions[key]);
    }
  }
  stage="review";
  say("راجع الطلب وبياناتك ورقم المحل. "+summary().split("\n").pop()+". قول أرسل لفتح واتساب، وبعدها اضغط إرسال هناك.");
}

function resolve(){
  for(const a of pending){
    if(typeof a.id==="string"){
      stage="type";
      return say(a.id==="duck"?"بط بلدي ولا مسكوفي؟":"فراخ بيضاء ولا بلدي ولا ساسو؟");
    }
    if(a.q===null){
      stage="weight";
      const p=getProduct(a.id);
      return say(p.name+"، محتاج كام "+p.unit+"؟");
    }
  }
  // Validate the whole utterance against a temporary cart before applying changes.
  const next=new Map(cart.map(i=>[i.id,i.qty]));
  for(const {id,q,mode} of pending){
    const p=getProduct(id),old=next.get(id)||0;
    if(!p?.available)throw Error("الصنف ده مش متاح دلوقتي.");
    if((mode==="remove"||mode==="less")&&!old)throw Error(p.name+" مش موجود في السلة.");
    const value=mode==="remove"&&!q?0:mode==="set"?q:(mode==="less"||mode==="remove")?old-q:old+q;
    if(value<0||!Number.isSafeInteger(value/p.step))throw Error("راجع الكمية المطلوبة للصنف ده.");
    if(value)next.set(id,value);else next.delete(id);
  }
  const changed=new Set(pending.map(a=>a.id));
  cart=Array.from(next,([id,qty])=>({id,qty}));
  for(const id of changed)saveCart(id);
  if(inCart())renderCartItems();
  pending=[];stage="order";
  say(cart.length?"تمام، السلة اتحدّثت. تحب تزود حاجة ولا نكمّل الطلب؟":"السلة فاضية دلوقتي. تحب تطلب إيه؟");
}
function submit(raw){
  raw=raw.trim();
  if(!raw){pause();return;}
  stop();hush();input.value="";
  let s=norm(raw);
  if(stage!=="phone")phonePart="";
  el("#heard").textContent=stage==="order"?raw:"";
  try{
    if(/^(?:اقفل|خروج|الغاء|الغي الامر|وقف|توقف|الغاء الامر)$/.test(s))return dismiss();
    if(/^(?:ارجع|رجوع|رجعني للمنيو|المنيو|رجوع للمنيو)$/.test(s)){pending=[];stage="order";return say("تحب تطلب إيه؟");}
    if(/^(?:افتح السله|افتح السله لو سمحت|افتح سله المشتريات|السله|سله المشتريات|عرض السله|كمل|كمل الطلب|خلص الطلب|انهاء الطلب|اتمام الطلب|خلصنا|لا|لا شكرا|لا كده تمام|لا خلاص|خلاص|كده تمام|لا كمل الطلب|كمل الاوردر|خلص الاوردر|كده خلاص|تمام كده)$/.test(s))return checkout();
    if(/^(?:الحساب كام|بكام|كام الحساب|الاجمالي|الاجمالي كام|المجموع كام|بكام كله|حسابي كام)$/.test(s))return say(cart.length?summary().split("\n").pop():"السلة فاضية.");
    if(/^(?:استلام|استلام من المحل|توصيل)$/.test(s)){
      showCart();document.querySelectorAll(".delivery-toggle button")[s==="توصيل"?0:1].click();return checkout();
    }
    if(/^(?:ارسل|ارسال|ارسل علي الواتساب|ابعت علي الواتساب|ابعت|ابعت الطلب|ارسل الطلب|افتح واتساب|افتح الواتساب|تاكيد الارسال)$/.test(s)){
      if(stage!=="review")return checkout();
      if(!cart.length||!info("name")||!phone(info("phone"))||(delivery()&&!info("address")))return checkout();
      const msg="طلب جديد من "+CONFIG.shopName+"\n"+review()+"\nطريقة الاستلام: "+byId("deliveryMethod").value;
      dismiss();
      window.location.assign("https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent(msg));
      return;
    }
    const edit=s.match(/^(?:عدل|تغيير|غير|صحح) (?:ال)?(اسم|اسمي|عنوان|عنواني|رقم|رقمي|رقم الموبايل|تليفون|موبايل)$/);
    if(edit&&cart.length){
      showCart();pending=[];
      stage=edit[1].startsWith("اسم")?"name":edit[1].startsWith("عنوان")?"address":"phone";
      return say(questions[stage]);
    }
    if(stage in fieldNames){
      let value=raw;
      if(stage==="phone"){
        const chunk=phoneDigits(raw);
        const combined=phonePart+chunk;
        value=phone(raw)||phone(combined);
        if(!value&&chunk&&/^0(?:1(?:[0125]\d{0,7})?)?$/.test(combined)){
          phonePart=combined;
          say("كمّل باقي الرقم: "+phonePart);
          return;
        }
        phonePart="";
        if(!value)return say("الرقم لازم يكون ١١ رقم. قوله رقم رقم، أو اكتبه في الخانة.");
      }else{
        value=value.replace(stage==="name"?/^(?:[اأ]نا |[اإ]سمي |[اإ]سمى |الاسم )/:/^(?:عنواني |عنوانى |العنوان )/,"").trim();
        if(value.length<(stage==="name"?2:5))return say(questions[stage]);
      }
      const field=byId(fieldNames[stage]);
      field.value=value;field.dispatchEvent(new Event("input",{bubbles:true}));
      return checkout();
    }
    if(stage==="type"){
      const a=pending.find(x=>typeof x.id==="string"),duck=a.id==="duck";
      const reply=s.replace(/^(?:بط|فراخ) /,"").replace(/^ال/,"");
      const kind=reply.match(/(?:^| )(بلدي|مسكوفي|مسكوڤي|بيضا|بيضه|بيضاء|ساسو)(?: |$)/)?.[1];
      const id=duck?({بلدي:4,مسكوفي:5,مسكوڤي:5})[kind]:({بلدي:2,بيضا:1,بيضه:1,بيضاء:1,ساسو:3})[kind];
      if(typeof id!=="number")return say(duck?"اختار بلدي أو مسكوفي.":"اختار بيضاء أو بلدي أو ساسو.");
      const extra=reply.replace(kind,"").trim();
      if(extra)a.q=quantity(extra,getProduct(id));
      a.id=id;return resolve();
    }
    if(stage==="weight"){
      const a=pending.find(x=>x.q===null);
      a.q=quantity(s,getProduct(a.id));return resolve();
    }
    if(stage==="order"&&/^(?:اه|ايوه|نعم|عايز ازود)$/.test(s))return say("تحب تطلب إيه؟");
    pending=parseList(s);
    resolve();
  }catch(e){
    if(stage!=="weight"||!pending.some(a=>a.q===null)){pending=[];stage="order";}
    say(e instanceof TypeError?"حاول مرة تانية أو استخدم المنيو.":e.message);
  }
}

// Keep one session across turns. Never listen while a shop prompt is playing.
let running=false, retries=0, restartTimer, playbackTimer, generation=0, phonePart="";
function status(text){
  listen.classList.toggle("on",running);
  listen.setAttribute("aria-pressed",String(running));
  listen.querySelector("span").textContent=text;
}
function pause(reason=""){
  running=false;retries=0;
  stop();hush();status("ابدأ المحادثة");
  if(reason)el("#heard").textContent=reason;
}
function resumeAfter(delay=160){
  clearTimeout(restartTimer);
  if(!running||!dialog.open||document.hidden)return;
  status("لحظة… اضغط للإيقاف");
  restartTimer=setTimeout(beginTurn,delay);
}
function beginTurn(){
  if(!running||active||!dialog.open||document.hidden)return;
  let rec;
  try {rec=new Recognition()} catch {return pause("الميكروفون غير متاح. تقدر تكتب طلبك.")}
  active=rec;
  rec.lang="ar-EG";
  rec.continuous=false;
  rec.interimResults=true;
  rec.maxAlternatives=1;
  const valid=()=>active===rec&&running&&dialog.open&&!document.hidden;
  function retry(code){
    if(!valid())return;
    stop();
    const errors={
      "not-allowed":"اسمح للمتصفح باستخدام الميكروفون، أو اكتب ردّك.",
      "service-not-allowed":"خدمة الصوت غير متاحة. تقدر تكمّل بالكتابة.",
      "audio-capture":"تأكد إن الميكروفون متاح وجرّب تاني.",
      "language-not-supported":"المتصفح مش بيدعم التعرّف على العربي. استخدم الكتابة."
    };
    if(errors[code])return pause(errors[code]);
    if(++retries>2)return pause(code==="network"?"خدمة الصوت مش متصلة. جرّب تاني أو اكتب ردّك.":"وقّفنا الاستماع مؤقتًا. اضغط للمتابعة أو اكتب ردّك.");
    el("#heard").textContent=code==="network"?"بنعيد الاتصال بخدمة الصوت…":"ما سمعتش الرد. هسمعك تاني…";
    resumeAfter(code==="network"?900*retries:380);
  }
  const watchdog=ms=>{clearTimeout(timer);timer=setTimeout(()=>retry("timeout"),ms)};
  rec.onstart=()=>{
    if(!valid())return;
    status("بسمعك… اضغط للإيقاف");
    watchdog(13500);
  };
  rec.onspeechstart=()=>{if(valid())watchdog(18000)};
  rec.onresult=e=>{
    if(!valid())return;
    const results=Array.from(e.results);
    const text=results.map(r=>r[0].transcript).join(" ").trim();
    if(!text)return;
    el("#heard").textContent=text;
    if(!results.every(r=>r.isFinal)){watchdog(6500);return}
    retries=0;
    submit(text);
  };
  rec.onerror=e=>retry(e.error);
  rec.onend=()=>retry("end");
  status("بفتح الميكروفون… اضغط للإيقاف");
  watchdog(9000);
  try{rec.start()}catch{retry("start")}
}
listen.hidden=!Recognition;
if(!Recognition)el("#notice").textContent="الصوت غير مدعوم في المتصفح ده. اكتب طلبك هنا أو استخدم المنيو.";
listen.onclick=()=>{
  if(running)return pause("الاستماع متوقف. تقدر تكمّل من نفس الخطوة.");
  input.blur();hush();running=true;retries=0;
  el("#heard").textContent="";
  beginTurn();
};
el("form").onsubmit=e=>{e.preventDefault();pause();submit(input.value)};
input.onfocus=()=>pause();
el("#sound").onclick=()=>{
  sound=!sound;
  el("#sound").textContent=sound?"الصوت شغّال":"صامت";
  el("#sound").setAttribute("aria-pressed",String(sound));
  if(!sound){hush();if(!active)resumeAfter()}
  else if(!running)say(el("#prompt").textContent);
};
el("#manual").onclick=()=>{dismiss();showCart()};
el("#next").onclick=()=>{
  stop();hush();input.value="";el("#heard").textContent="";
  if(stage==="review")submit("أرسل");
  else if(stage==="order")checkout();
  else submit("ارجع");
};
el("#close").onclick=dismiss;
dialog.oncancel=e=>{e.preventDefault();dismiss()};
dialog.addEventListener("keydown",e=>{if(e.key==="Escape")e.stopPropagation()});
dialog.addEventListener("click",e=>{if(e.target===dialog){
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
}});
launch.onclick=()=>{
  dialog.showModal();
  if(inCart()&&cart.length)checkout();
  else {
    say("أهلًا بيك في طيور البنفسج. تحب تطلب إيه النهارده؟");
    el("#heard").textContent="جرّب «كيلو ونص بانيه» أو «افتح السلة».";
  }
};
function position(){
  host.classList.toggle("cart",inCart());
  if(inCart()){
    const close=byId("cartClose").getBoundingClientRect();
    host.style.setProperty("--cart-mic-left",close.right+10+"px");
    host.style.setProperty("--cart-mic-top",Math.max(0,close.top+close.height/2-20)+"px");
  }
  launch.hidden=!!document.querySelector(".nav-links.open,.lightbox.open,.qty-input:focus,.cart-form :focus")||dialog.open;
}
const observer=new MutationObserver(position);
for(const node of [modal,dialog,document.querySelector(".nav-links"),byId("lightbox")])
  if(node)observer.observe(node,{attributes:true,attributeFilter:["class","open"]});
document.addEventListener("focusin",position);
document.addEventListener("focusout",()=>requestAnimationFrame(position));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&dialog.open)pause("اضغط للمتابعة.")});
window.addEventListener("pagehide",()=>pause());
window.addEventListener("resize",position);
window.visualViewport?.addEventListener("resize",position);
modal.querySelector(".cart-panel").addEventListener("animationend",position);
new ResizeObserver(position).observe(modal.querySelector(".cart-head"));
document.body.append(host);position();
})();