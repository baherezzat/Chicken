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
// Normalize spoken menu phrases separately from names, addresses and phones.
function spoken(s){
  return s.replace(/(?:^| )(?:كيلو|كليو|كيلوا|كيلوجرام) (?:و ?نص|ونصف|ونصه|ونصّ)(?= |$)/g," كيلو ونص")
    .replace(/(?:^| )(?:كليو|كيلوا|كيلو جرامات|كيلو جراما)(?= |$)/g," كيلو")
    .replace(/(?:^| )(?:جوزين|زوجين|اتنين جوز)(?= |$)/g," 2 جوز")
    .replace(/(?:^| )(?:اجواز|ازواج|جوز حمام)(?= |$)/g,m=>m.includes("حمام")?m:" جوز")
    .replace(/(?:^| )(?:وراك|الوراك|الاوراك|اوراك|ورك)(?= |$)/g," اوراك")
    .replace(/(?:^| )(?:ال)?(?:بانيه|بانيه فراخ|بانيهات|بانيه الفراخ|بانيه دجاج|فراخ بانيه)(?= |$)/g," بانيه")
    .replace(/(?:^| )(?:ال)?(?:فراخ|فراخه|فراخات|فرخ|دجاجه)(?= |$)/g," فراخ")
    .replace(/(?:^| )(?:ال)?(?:بلدى|بلدي|بلديه)(?= |$)/g," بلدي")
    .replace(/(?:^| )(?:ال)?(?:ساسو|صاصو|ساسوو)(?= |$)/g," ساسو")
    .replace(/(?:^| )(?:الف|١٠٠٠) جرام(?= |$)/g," كيلو")
    .replace(/(\d)(?=[ا-ي])/g,"$1 ").replace(/([ا-ي])(?=\d)/g,"$1 ")
    .replace(/(?:^| )(?:والنصف|ونصف|و نص|و نصف|ونص)(?= |$)/g," ونص")
    .replace(/(?:^| )(?:كبد|كبده|الكبد|الكبده) و ?(?:ال)?قوانص/g," قوانص")
    .replace(/(?:^| )(?:كيلو ?جرام|كيلو ?غرام|كيلوجرامات|كيلوهات|كيلوات|كيلوا|كيلو ?غرامات|كجم|كغ|كيلو ?جرامات|kg)(?= |$)/g," كيلو")
    .replace(/(?:^| )(?:كيلين|كيلوان|كيلو ?ين)(?= |$)/g," 2 كيلو")
    .replace(/(?:^| )(?:اتنين|اثنين|اثنان|تنين) كيلو(?= |$)/g," 2 كيلو")
    .replace(/(?:^| )(?:ال)?(?:بانيه|باني|بانيا|بنيه|بانيهه|بانية|بانيي|بانيهات|بانيهي)(?= |$)/g," بانيه")
    .replace(/(?:^| )(?:ال)?(?:فراخ|فراخات|دجاج|فرخه|فراخه)(?= |$)/g," فراخ")
    .replace(/(?:^| )(?:ال)?(?:بيضا|بيضه|بيض|بيضاء|ابيض)(?= |$)/g," بيضاء")
    .replace(/(?:^| )(?:ال)?بطه?(?= |$)/g," بط")
    .replace(/(?:^| )(?:ال)?(?:مسكوفي|مسكوڤي|مسكوفيه|مسكوف|مسكافي|موسكوفي)(?= |$)/g," مسكوفي")
    .replace(/(?:^| )ال(بلدي|ساسو|كيلو|نص|نصف|جوز)(?= |$)/g," $1")
    .replace(/(?:^| )(?:ال)?(?:جرام|غرام|جم|جرامات|غرامات)(?= |$)/g," جرام")
    .replace(/(?:^| )(?:نصف|نص)(?= |$)/g," نص")
    .replace(/(?:^| )(?:خمسميه|خمسمائه|خمس ميه|خمسمئه)(?= |$)/g," 500")
    .replace(/(?:^| )(?:كيلو الا نص|كيلو الا نصف)(?= |$)/g," نص كيلو")
    .replace(/\s+/g," ").trim();
}
const filler=new Set(("انا عاوزلي عاوزين عايزلي حضرتك عايزك اديني اديلي ادينيلي تدينيلي ممكنلي كمان حابب اشترى اشتري عاوزهولي لو سمحت بعد اذنك فضلك من عندك حضرتك ممكن عاوز عايز عاوزه عايزه عاوزين عايزين عوز عائز محتاج محتاجه نفسي حابب عاوزك عايزك حابه اطلب طلب طلبت اديني تديني هات هاتلي هاتي هاتيلي تجيبلي تجيب جيب جيبلي ابعتلي اعملي اعمللي حط حطلي حطيت حطي حطيلي ضيف اضف تضيف ضيفلي ضيفي اضيف لي ليا لنا بس منه منها منهم منو منهالي فيه فيها كمان بقي بقه ياريت اه ايوه تمام طيب ماشي خلاص شكرا شكراا يا باشا استاذ معلم ريت اللي هو هي يلا طيب حضرتك حاجه كدا لو تكرمت الله يخليك معلش اسمعني اولا دلوقتي عباره عن يكون يكونوا وزن وزنه وزنها كميه الكميه مقدار عدد بالظبط بوزن بسعره عندي خد في علي عالسله السله للسله الطلب للطلب المشتريات ده دي دا دول كده كدا فقط بليز لوسمحت وعايز وعاوز").split(" "));
function clean(s){
  return spoken(s).replace(/^(?:السلام عليكم|صباح الخير|مساء الخير|ازيك|اهلا|اهلا بيك) */,"")
    .split(" ").filter(w=>w&&!filler.has(w)).join(" ");
}
function quantity(s,p){
  if(!s)return null;
  const pair=p?.unit==="جوز";
  if(pair?/كيلو|جرام|نص/.test(s):p&&/جوز|زوج|ازواج/.test(s))throw Error(pair?"الحمام بالجوز، محتاج كام جوز؟":"الصنف ده بالكيلو.");
  const invalid=()=>{throw Error(pair?"قول عدد صحيح من أجواز الحمام.":"راجع الكمية. بنبيع بنص كيلو ومضاعفاته.")};
  s=s.replace(/(?:جوزين|زوجين)/g,"2 جوز").replace(/(?:^| )واحده(?= |$)/g," واحد").trim();
  const grams=s.match(/^(\d+) جرام$/);
  const half=/(?:^| )ونص(?: كيلو)?$/.test(s);
  if(half)s=s.replace(/ ?ونص(?: كيلو)?$/,"");
  const unit=s.match(/(?:^| )(?:كيلو|جوز|زوج|ازواج)(?= |$)/g)||[];
  if(unit.length>1)return invalid();
  const raw=s.replace(/(?:^| )(?:كيلو|جوز|زوج|ازواج)(?= |$)/g," ").trim();
  const base=grams?Number(grams[1])/1000:raw==="نص" ? .5:!raw&&unit.length?1:
    Object.hasOwn(numbers,raw)?numbers[raw]:/^\d+(?:\.\d+)?$/.test(raw)?Number(raw):NaN;
  const q=base+(half ? .5:0);
  if(!Number.isSafeInteger(q/(p?.step||.5))||q<=0)return invalid();
  return q;
}
function parse(s,context=null){
  let words=clean(s).split(" "),mode="add";
  const verbs={شيل:"remove",احذف:"remove",امسح:"remove",الغي:"remove",حذف:"remove",خليلي:"set",خلي:"set",خليها:"set",خليه:"set",غير:"set",عدل:"set",نقص:"less",قلل:"less",زود:"add",زودلي:"add",زودي:"add",زودها:"add",زيد:"add"};
  words=words.filter(w=>{if(!Object.hasOwn(verbs,w))return true;mode=verbs[w];return false});
  s=words.join(" ").replace(/(?:^| )فراخ (?=(?:ال)?(?:بانيه|صدور|اوراك|دبابيس|اجنحه|وراك|جوانح|شيش|شاورما|قوانص|كبده|كبد)(?: |$))/g," ").trim();
  s=s.replace(/(?:^| )(فراخ|بط) ((?:\d+(?:\.\d+)?|نص|واحد|اتنين|تلاته|اربعه|كيلو|ونص|و نص)(?: (?:كيلو|ونص|و نص))*) (بلدي|ساسو|مسكوفي|بيضاء)(?= |$)/g," $1 $3 $2").trim();
  let found,rest=s;
  for(const [candidate,re] of products){
    if(typeof candidate==="string"||!re.test(s))continue;
    found=candidate;rest=s.replace(re," ").trim().replace(/\s+/g," ");break;
  }
  if(!found){
    if(/(?:^| )بلدي(?= |$)/.test(s)&&context==="duck")found=4;
    else if(/(?:^| )بلدي(?= |$)/.test(s)&&context==="chicken")found=2;
    if(found)rest=s.replace(/(?:^| )بلدي(?= |$)/," ").trim();
    else for(const [candidate,re] of products){
      if(typeof candidate!=="string"||!re.test(s))continue;
      found=candidate;rest=s.replace(re," ").trim().replace(/\s+/g," ");break;
    }
  }
  if(found===1||found===2||found===3)rest=rest.replace(/(?:^| )(?:فراخ|كامله)(?= |$)/g," ").trim();
  if(found===4||found===5)rest=rest.replace(/(?:^| )(?:بط|منظف)(?= |$)/g," ").trim();
  if(typeof found==="string"&&mode!=="add"){
    const matches=cart.filter(i=>found==="duck"?[4,5].includes(i.id):[1,2,3].includes(i.id));
    if(matches.length===1)found=matches[0].id;
  }
  if(!found&&typeof context==="number")found=context;
  if(!found&&mode!=="add"&&cart.length===1&&!rest)found=cart[0].id;
  if(!found&&/(?:^| )بلدي(?= |$)/.test(rest)){found="baladi";rest=rest.replace(/(?:^| )بلدي(?= |$)/," ").trim()}
  const p=typeof found==="number"?getProduct(found):null;
  if(p&&!p.available)throw Error(p.name+" مش متاح دلوقتي.");
  const q=quantity(rest,p);
  if(!found&&!q&&mode!=="remove")throw Error("قول اسم الصنف اللي محتاجه.");
  return {id:found||null,mode,q:mode==="remove"&&!q?0:q,unit:/جوز|زوج|ازواج/.test(rest)?"جوز":/كيلو|جرام/.test(rest)?"كيلو":null};
}
function parseList(s) {
  s=s.replace(/(?:^| )(?:والا|و بعدين|وبعدين|وكمان|و كمان|زائد|بالاضافه الي) /g," و ").trim();
  const parts=spoken(s).replace(/(?:^| )و ?(?:كمان |عايز |عاوز )/g," و ")
    .split(/ (?:و(?!نص(?! كيلو)(?: |$)|احد|رك|راك|زن) *|ثم |بعد كده )/);
  return parts.map(part=>parse(part));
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
#choices{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#choices:empty{display:none}
#choices button{min-height:38px;padding:6px 12px;border:1px solid #c7d4c9;font-size:14px;background:#eff6ec;border-radius:20px}
#heard{font-size:13px;color:#625c53;overflow-wrap:anywhere}
#engine small{font-size:12px;line-height:1.5} #switchEngine{font-size:13px;color:var(--green-dark);background:#f4eedc;margin:4px 0;padding:6px 10px} #engine [hidden]{display:none}
#skipReply{width:100%;color:var(--green-dark);background:#f4eedc;min-height:44px;margin-top:8px}
#skipReply[hidden]{display:none}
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
<div id="engine" hidden><small>مع Whisper، صوتك بما فيه بيانات التوصيل بيتبعت لـ Cloudflare لتحويله لنص. تقدر تكتب في أي وقت.</small><button type="button" id="switchEngine">استخدم صوت المتصفح</button></div>
<button id="skipReply" hidden type="button">اتكلم دلوقتي</button>
<button id="listen">${mic}<span>ابدأ المحادثة</span></button>
<small id="notice">اضغط مرة واحدة. لما تظهر «بسمعك» اتكلم، وبعد كل رد الميكروفون هيفتح تلقائيًا. الصوت مولّد بالذكاء الاصطناعي. المتصفح ممكن يبعث الصوت لخدمة التعرّف على الكلام. تقدر تكتب بدل الصوت.</small>
<div id="choices"></div><form><input aria-label="اكتب ردك" placeholder="مثلاً كيلو ونص بانيه" autocomplete="off" maxlength="240"><button>تأكيد</button></form>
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
  el("#skipReply").hidden=true;
  generation++;clearTimeout(playbackTimer);
  player.onplaying=player.onended=player.onerror=player.onpause=null;
  player.pause();
}
function playPrompt(message){
  const key=message.startsWith("الكمية دي")?"which":message.startsWith("سعر ")?"price":message.startsWith("عدّلت")?"changed":message.startsWith("كمّل باقي")?"more":message.startsWith("هو ده")?"confirm":message.startsWith("اختار الصنف")||message.startsWith("تقصد فراخ")?"choose":message.startsWith("أهلًا")?"normal":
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
  if(running)el("#skipReply").hidden=false;
  if(running)status("المساعد بيرد… اضغط للإيقاف");
  player.onended=player.onerror=finish;
  player.onpause=()=>{if(player.paused&&player.currentTime>0)finish()};
  playbackTimer=setTimeout(finish,2500);
  player.onplaying=()=>{
    if(token!==generation)return;
    clearTimeout(playbackTimer);
    playbackTimer=setTimeout(finish,Math.min(10000,1000*(player.duration||7)+900));
  };
  player.playbackRate=1.07;
  player.src="data:audio/mpeg;base64,"+clip;
  try {player.play()?.catch(finish)} catch {finish()}
}
function options(list=[]){
  const box=el("#choices");
  box.replaceChildren();
  for(const title of list){
    const button=document.createElement("button");
    button.type="button";button.textContent=title;
    button.onclick=()=>submit(title);
    box.append(button);
  }
}
function shortcuts(){
  if(draftToCheck)return options(["أيوه","لا"]);
  if(stage==="type"){
    const group=pending.find(x=>typeof x.id==="string")?.id;
    return options(group==="duck"?["بط بلدي","بط مسكوفي"]:group==="baladi"?["فراخ بلدي","بط بلدي"]:["فراخ بيضاء","فراخ بلدي","ساسو"]);
  }
  if(stage==="weight"){
    const item=pending.find(x=>x.q===null);
    if(item)return options(getProduct(item.id)?.unit==="جوز"?["جوز","جوزين","٣ أجواز"]:["نص كيلو","كيلو","كيلو ونص","٢ كيلو"]);
  }
  if(stage==="product")return options(["بانيه","فراخ","بط","أوراك","صدور","أرانب","حمام"]);
  if(stage==="review")return options(["عدّل الاسم","عدّل الرقم","عدّل العنوان"]);
  return options();
}
function say(message){
  shortcuts();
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
  if(sound&&dialog.open)playPrompt(message);
  else resumeAfter();
}
function stop(){
  clearTimeout(restartTimer);
  clearTimeout(timer);
  const old=active;active=null;
  if(old){try{old.abort()}catch{}}
  if(!running)status(cloud?"ابدأ مع Whisper":"ابدأ المحادثة");
}
function dismiss(){
  options();
  pause();draftToCheck="";phonePart="";lastId=null;lastChange=null;dialog.close();input.value="";pending=[];stage="order";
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

let lastId=null, lastChange=null;
function resolve(){
  for(const a of pending){
    if(a.id===null){
      stage="product";
      return say("الكمية دي من أنهي صنف؟");
    }
  }
  for(const a of pending){
    if(typeof a.id==="string"){
      stage="type";
      if(a.id==="baladi")return say("تقصد فراخ بلدي ولا بط بلدي؟");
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
    const entry=pending.find(a=>a.id===id&&a.unit&&a.unit!==p.unit);
    if(entry)throw Error(p.name+" بيتباع بالـ"+p.unit+". راجع الكمية.");
    const value=mode==="remove"&&!q?0:mode==="set"?q:(mode==="less"||mode==="remove")?old-q:old+q;
    if(value<0||!Number.isSafeInteger(value/p.step))throw Error("راجع الكمية المطلوبة للصنف ده.");
    if(value)next.set(id,value);else next.delete(id);
  }
  const changed=new Set(pending.map(a=>a.id));
  const last=pending[pending.length-1];
  lastChange=pending.length===1&&last.mode==="add"?{...last}:null;
  lastId=next.has(last.id)?last.id:null;
  const label=pending.map(a=>getProduct(a.id).name+" · "+(next.has(a.id)?next.get(a.id)+" "+getProduct(a.id).unit:"اتشال")).join("، ");
  cart=Array.from(next,([id,qty])=>({id,qty}));
  for(const id of changed)saveCart(id);
  if(inCart())renderCartItems();
  pending=[];stage="order";
  say(cart.length?(last.mode==="add"?"تمام، ":"عدّلت الطلب، ")+label+". نكمّل؟":"السلة فاضية دلوقتي. تحب تطلب إيه؟");
}
let draftToCheck="";
function understands(text){
  try{return parseList(norm(text)).every(x=>x.id!==null)}catch{return false}
}
function menuSuggestion(text){
  // Suggest plausible Egyptian dictation errors only for an explicit confirmation.
  const pairs=[
    [/(^| )(?:ال)?(?:فراح|فراخخ|فراخا|فراخه|فراغ|فراخات|فراحي|فراخنا|فراخيه)(?= |$)/,"فراخ"],
    [/(^| )(?:ال)?(?:بنيه|بانيها|بني|بانيات|بانيو|بانيني|بانياء|بينيه|بانييه)(?= |$)/,"بانيه"],
    [/(^| )(?:ال)?(?:باط|بطط|بطل|بطن)(?= |$)/,"بط"],
    [/(^| )(?:ال)?(?:ورق|اوراق|ارواك|اوراكه)(?= |$)/,"أوراك"],
    [/(^| )(?:ال)?(?:مسقوفي|مسكوفيه|مسكوفى|مسقوف|مسكو في|موسكو في)(?= |$)/,"مسكوفي"]
  ];
  for(const [pattern,word] of pairs){
    const changed=norm(text).replace(pattern,"$1"+word);
    if(changed!==norm(text)&&understands(changed))return changed;
  }
  return "";
}
function isCommand(text){
  return /(?:سله|ارسل|ابعت|كمل|الحساب|الاجمالي|خلص|اقفل|توقف|رجوع|استلام|توصيل|شيل|عدل|زود|قلل|قصدي|بكام|^لا |تمام)/.test(norm(text));
}
function submit(raw){
  raw=raw.trim();
  if(!raw){pause();return;}
  options();
  stop();hush();input.value="";
  if(draftToCheck){
    const maybe=draftToCheck;draftToCheck="";
    if(/^(ايوه|اه|نعم|بالضبط|صح|تمام|اكد|تاكيد|مظبوط)$/.test(norm(raw)))raw=maybe;
    else if(/^(لا|غلط|مش صح)$/.test(norm(raw)))return say("تحب تطلب إيه؟");
  }
  let s=norm(raw).replace(/\s+/g," ");
  if(stage==="order"||stage==="review"){
    const split=raw.split(/[،,؛]+(?![٠-٩0-9])/).map(norm).filter(Boolean);
    if(split.length>1&&split.every(part=>products.some(([,re])=>re.test(clean(part.replace(/^و/,""))))))
      s=split.map(part=>part.replace(/^و(?!(?:رك|راك|احد))/,"")).join(" و ");
  }
  if(stage!=="phone")phonePart="";
  el("#heard").textContent=stage==="order"?raw:"";
  try{
    if(/^(?:اقفل|خروج|الغاء|الغي الامر|وقف|توقف|الغاء الامر)$/.test(s))return dismiss();
    if(/^(?:ارجع|رجوع|رجعني للمنيو|المنيو|رجوع للمنيو)$/.test(s)){pending=[];stage="order";return say("تحب تطلب إيه؟");}
    if(/^(?:افتح السله|افتح السله بتاعتي|وريني السله|كمل طلبي|كمل اوردر|خش علي السله|افتح السله لو سمحت|افتح سله المشتريات|السله|سله المشتريات|عرض السله|كمل|كمل الطلب|خلص الطلب|انهاء الطلب|اتمام الطلب|خلصنا|لا|لا شكرا|لا كده تمام|لا كدا تمام|كدا تمام|لا شكرا كمل|مش عايز حاجه تاني|لا خلاص كده|لا خلاص|خلاص|كده تمام|لا كمل الطلب|كمل الاوردر|خلص الاوردر|كده خلاص|تمام كده)$/.test(s))return checkout();
    if(/^(?:الحساب كام|بكام|كام الحساب|الاجمالي|الاجمالي كام|كله بكام|بكام كده|المجموع كام|بكام كله|حسابي كام)$/.test(s))return say(cart.length?summary().split("\n").pop():"السلة فاضية.");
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
    if(/^(?:اه|ايوه|نعم|عايز ازود|تمام عايز ازود)$/.test(s)&&stage==="order")return say("تحب تطلب إيه؟");
    const correction=/^(?:لا |قصدي |اقصد |بدل |غيره |غيرها )/.test(s);
    s=s.replace(/^(?:لا +)?(?:قصدي |اقصد |مش ده |غيره |غيرها |بدل )?/,"").replace(/^لا /,"");
    if(stage==="type"||stage==="product"||stage==="weight"){
      const a=pending.find(x=>stage==="product"?x.id===null:stage==="type"?typeof x.id==="string":x.q===null);
      const reply=parse(s,a.id);
      if(a.id==="baladi"&&reply.id==="duck")reply.id=4;
      if(a.id==="baladi"&&reply.id==="chicken")reply.id=2;
      if(stage==="type"&&reply.id===null){
        a.q=reply.q;a.unit=reply.unit;return resolve();
      }
      if(reply.id!==null)a.id=reply.id;
      if(reply.q!==null){a.q=reply.q;a.unit=reply.unit}
      return resolve();
    }
    if(/(?:^| )(?:بكام|سعر|سعره|سعرها|ثمن|عامل كام)(?: |$)/.test(s)){
      const phrase=clean(s.replace(/(?:عامل كام|بكام|سعرها|سعره|سعر|ثمن|كام|النهارده|اليوم)/g," "));
      const a=parse(phrase||"كيلو");
      const id=a.id||lastId;
      if(typeof id!=="number")return say("اختار الصنف اللي عايز تعرف سعره.");
      const p=getProduct(id);
      pending=[{id,q:null,mode:"add"}];stage="weight";
      return say("سعر "+p.name+" "+fmt(p.price)+" للـ"+p.unit+". تحب كام؟");
    }
    const current=cart.some(i=>i.id===lastId)?lastId:cart.length===1?cart[0].id:null;
    if(correction&&current){
      const group=[1,2,3].includes(current)?"chicken":[4,5].includes(current)?"duck":null;
      const reply=parse(s,group);
      if(reply.id===null||reply.id===current){
        if(reply.q===null)throw Error("محتاج كام؟");
        pending=[{...reply,id:current,mode:"set"}];
      }else{
        const oldQty=lastChange?.id===current?lastChange.q:cart.find(i=>i.id===current).qty;
        pending=[{id:current,mode:"less",q:oldQty},{...reply,mode:"add",q:reply.q??oldQty,unit:reply.unit||getProduct(current).unit}];
      }
    }else if(current&&/^(?:زود|زودي|زوده|زودها|زودلي|خليه|خليها|شيله|شيلها|قلله|قللها|نقص|نقصه|نقصها|خلي|قلل)(?: |$)/.test(s)){
      const cmd=s.replace(/^(زود|خلي|شيل|قلل|نقص)(?:ها|ه)(?= |$)/,"$1");
      pending=parseList(cmd);
      if(pending.length===1&&pending[0].id===null)pending[0].id=current;
    }else if(current&&/(?:^| )(?:كمان|تاني|زياده)$/.test(s)&&!products.some(([,re])=>re.test(clean(s)))){
      pending=[parse(s.replace(/ (?:تاني|زياده)$/,""),current)];
    }else pending=parseList(s);
    resolve();
  }catch(e){
    if(!["weight","product","type"].includes(stage)||!pending.some(a=>a.q===null||typeof a.id!=="number")){pending=[];stage="order";}
    input.value=raw;
    say(e instanceof TypeError?"حاول مرة تانية أو استخدم المنيو.":e.message);
    if(stage==="order")options(["بانيه","فراخ","بط","أوراك","صدور","أرانب","حمام"]);
  }
}

// Keep one session across turns. Never listen while a shop prompt is playing.
let useHints=true, running=false, retries=0, restartTimer, playbackTimer, generation=0, phonePart="";
function status(text){
  listen.classList.toggle("on",running);
  listen.setAttribute("aria-pressed",String(running));
  listen.querySelector("span").textContent=text;
}
let cloud=false,stream,ctx,session=0;
function releaseMic(){
 session++;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 ctx?.close().catch(()=>{});ctx=null;
}
function wav(parts,rate){
 const src=new Float32Array(parts.reduce((n,p)=>n+p.length,0));
 let off=0;
 for(const p of parts){src.set(p,off);off+=p.length}
 const samples=Math.floor(src.length*16000/rate);
 const buf=new ArrayBuffer(44+samples*2),v=new DataView(buf);
 v.setUint32(0,0x52494646);v.setUint32(4,buf.byteLength-8,true);v.setUint32(8,0x57415645);
 v.setUint32(12,0x666d7420);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 v.setUint32(36,0x64617461);v.setUint32(40,samples*2,true);
 for(let i=0;i<samples;i++){
  const a=Math.floor(i*rate/16000),b=Math.max(a+1,Math.floor((i+1)*rate/16000));
  let x=0;for(let j=a;j<b;j++)x+=src[j];
  v.setInt16(44+i*2,Math.max(-1,Math.min(1,x/(b-a)))*32767,true);
 }
 return buf;
}
class CloudTurn {
 abort(){
  this.closed=true;this.detach();this.controller?.abort();
 }
 detach(){
  if(this.node){this.node.onaudioprocess=null;this.node.disconnect();this.src.disconnect();this.node=null}
 }
 async start(){
  const id=session;
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   await ctx.resume();
   if(this.closed||session!==id)return;
   if(!stream?.getAudioTracks().some(t=>t.readyState==="live")){
    const micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(this.closed||session!==id){micStream.getTracks().forEach(t=>t.stop());return}
    stream=micStream;
   }
   this.src=ctx.createMediaStreamSource(stream);
   const node=this.node=ctx.createScriptProcessor(2048,1,1),rate=ctx.sampleRate,dt=2048/rate;
   let parts=[],quiet=0,talk=0,started=false,noise=.002,hot=0;
   node.onaudioprocess=e=>{
    if(this.closed||!this.node)return;
    const p=e.inputBuffer.getChannelData(0).slice();
    let rms=0;for(const x of p)rms+=x*x;
    rms=Math.sqrt(rms/p.length);
    parts.push(p);
    const voiced=rms>Math.max(.007,Math.min(.04,noise*3));
    if(!started){
     if(!voiced)noise=noise*.9+rms*.1;
     if(parts.length*dt>.42)parts.shift();
     hot=voiced?hot+dt:0;
     if(hot<.075)return;
     started=true;this.onspeechstart();
    }
    quiet=voiced?0:quiet+dt;if(voiced)talk+=dt;
    if(quiet>(stage==="address"||stage==="phone"?1.25:.88)){
     if(talk<.095){started=false;hot=talk=quiet=0;parts=[];return}
     this.detach();this.onspeechend();this.send(wav(parts,rate));
    }else if(parts.length*dt>22.8)this.onerror({error:"too-long"});
   };
   this.src.connect(node);node.connect(ctx.destination);this.onstart();
  }catch(e){if(!this.closed)this.onerror({error:e.name==="NotAllowedError"?"not-allowed":"audio-capture"})}
 }
 async send(body){
  this.controller=new AbortController();
  try{
   const res=await fetch("/api/voice/transcribe",{method:"POST",headers:{"Content-Type":"audio/wav","X-Voice-Consent":"yes","X-Menu":stage==="order"&&!draftToCheck?"1":"0"},body,signal:this.controller.signal});
   if(!res.ok)throw Error();
   const {text}=await res.json();
   if(this.closed)return;
   if(!text||/بيضا.*ولا بلدي.*ولا ساسو/.test(norm(text)))return this.onerror({error:"no-speech"});
   this.onresult({results:[Object.assign([{transcript:text}],{isFinal:true})]});
  }catch{if(!this.closed)this.onerror({error:"cloud-error"})}
 }
}
function pause(reason=""){
  releaseMic();
  running=false;retries=0;
  stop();hush();status(cloud?"ابدأ مع Whisper":"ابدأ المحادثة");
  if(reason)el("#heard").textContent=reason;
}
function resumeAfter(delay=90){
  clearTimeout(restartTimer);
  if(!running||!dialog.open||document.hidden)return;
  status("لحظة… اضغط للإيقاف");
  restartTimer=setTimeout(beginTurn,delay);
}
function beginTurn(){
  if(!running||active||!dialog.open||document.hidden)return;
  let rec;
  try {rec=cloud?new CloudTurn():new Recognition()} catch {return pause("الميكروفون غير متاح. تقدر تكتب طلبك.")}
  active=rec;
  rec.lang="ar-EG";
  rec.continuous=false;
  rec.interimResults=true;
  rec.maxAlternatives=5;
  // Browser hints are optional; never require an additional speech service.
  let hinted=false;
  if(useHints && "phrases" in rec && window.SpeechRecognitionPhrase && ["order","type","weight","product"].includes(stage)){
    try{
      const words=["بانيه","فراخ بيضا","فراخ بلدي","فراخ ساسو","بط مسكوفي","بط بلدي","أوراك","دبابيس","كبد وقوانص","أرانب","حمام","صدور","نص كيلو","كيلو ونص","اتنين كيلو","كمّل الطلب","شيل","زوّد"];
      rec.phrases=words.map(w=>new SpeechRecognitionPhrase(w,2));
      hinted=true;
    }catch{useHints=false}
  }
  let draft="",deadline=Date.now()+16000,heardSpeech=false;
  const startSpeech=()=>{
    if(!heardSpeech){heardSpeech=true;deadline=Date.now()+(stage==="address"?24000:16000)}
  };
  const valid=()=>active===rec&&running&&dialog.open&&!document.hidden;
  function retry(code){
    if(!valid())return;
    if(hinted&&["phrases-not-supported","language-not-supported","start","service-not-allowed"].includes(code)){
      useHints=false;stop();return resumeAfter(100);
    }
    // Some engines finish with a partial transcript. Confirm it instead of dropping it.
    if(draft&&["end","timeout","network","no-speech","aborted"].includes(code)){
      stop();retries=0;input.value=draft;
      if(stage==="review"||stage in fieldNames||draftToCheck){
        pause("الكلام ظهر من غير تأكيد. راجعه واضغط تأكيد أو شغّل الميكروفون.");
        return;
      }
      draftToCheck=draft;
      say("هو ده اللي تقصده؟ «"+draft+"» قول أيوه، أو صحّح الطلب.");
      return;
    }
    stop();
    if(cloud&&code==="timeout"&&heardSpeech)return pause("الرد اتأخّر. جرّب تاني أو اختار صوت المتصفح أو اكتب الطلب.");
    const errors={
      "cloud-error":"Whisper مش متاح دلوقتي. اختار صوت المتصفح أو كمّل كتابة.",
      "too-long":"الطلب طويل، قسّمه على مرتين.",
      "not-allowed":"اسمح للمتصفح باستخدام الميكروفون، أو اكتب ردّك.",
      "service-not-allowed":"خدمة الصوت غير متاحة. تقدر تكمّل بالكتابة.",
      "audio-capture":"تأكد إن الميكروفون متاح وجرّب تاني.",
      "language-not-supported":"المتصفح مش بيدعم التعرّف على العربي. استخدم الكتابة."
    };
    if(errors[code])return pause(errors[code]);
    if(code==="timeout"&&!heardSpeech)return pause("مفيش صوت واضح. اضغط للمتابعة أو اكتب طلبك.");
    if(++retries>2)return pause(code==="network"?"خدمة الصوت مش متصلة. جرّب تاني أو اكتب ردّك.":"وقّفنا الاستماع مؤقتًا. اضغط للمتابعة أو اكتب ردّك.");
    el("#heard").textContent=code==="network"?"بنعيد الاتصال بخدمة الصوت…":"ما سمعتش الرد. هسمعك تاني…";
    resumeAfter(code==="network"?900*retries:380);
  }
  const watchdog=ms=>{
    clearTimeout(timer);
    timer=setTimeout(()=>retry("timeout"),Math.max(0,Math.min(ms,deadline-Date.now())));
  };
  rec.onstart=()=>{
    if(!valid())return;
    status("بسمعك… اضغط للإيقاف");
    watchdog(10000);
  };
  rec.onspeechstart=()=>{if(valid()){startSpeech();watchdog(stage==="address"?22000:15000)}};
  rec.onspeechend=()=>{if(valid()){status("براجع كلامك… اضغط للإيقاف");deadline=Date.now()+(cloud?9100:4900);watchdog(cloud?9000:4800)}};
  rec.onresult=e=>{
    if(!valid())return;
    const results=Array.from(e.results);
    const text=results.map(r=>r[0].transcript).join(" ").trim();
    if(!text)return;
    startSpeech();
    el("#heard").textContent=text;
    if(!results.every(r=>r.isFinal)){
      if(text!==draft){draft=text;watchdog(stage==="address"||stage==="phone"?4900:3800)}
      return;
    }
    draft="";retries=0;

    if(stage==="order"&&results.length===1&&!draftToCheck){
      const alternatives=Array.from(results[0]).slice(1);
      // Never silently replace the first candidate with a different item or amount.
      if(!understands(text)&&!isCommand(text)){
        const option=alternatives.find(x=>!isCommand(x.transcript)&&understands(x.transcript))?.transcript||menuSuggestion(text);
        if(option){
          stop();draftToCheck=option.trim();input.value=draftToCheck;
          return say("هو ده اللي تقصده؟ «"+draftToCheck+"» قول أيوه أو صحّح الطلب.");
        }
      }
    }
    submit(text);
  };
  rec.onerror=e=>retry(e.error);
  rec.onend=()=>{if(valid()){clearTimeout(timer);timer=setTimeout(()=>retry("end"),240)}};
  status("بفتح الميكروفون… اضغط للإيقاف");
  watchdog(cloud?15000:5500);
  try{rec.start()}catch{retry("start")}
}
const nativeNotice=el("#notice").textContent;
function setEngine(enabled){
 cloud=enabled;
 listen.hidden=!Recognition&&!cloud;
 el("#switchEngine").hidden=!Recognition;
 el("#engine").querySelector("small").hidden=!cloud;
 el("#switchEngine").textContent=cloud?"استخدم صوت المتصفح":"استخدم Whisper";
 el("#notice").textContent=cloud?"اتكلم لما تظهر «بسمعك». صوت المساعد مولّد بالذكاء الاصطناعي.":nativeNotice;
 status(cloud?"ابدأ مع Whisper":"ابدأ المحادثة");
}
el("#switchEngine").onclick=()=>{pause();setEngine(!cloud)};
if(navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext)&&location.protocol==="https:"){
 fetch("/api/voice/status?v=1",{cache:"no-store"}).then(r=>r.json()).then(data=>{
  if(data.ready&&!running&&(!dialog.open||(!input.value&&stage==="order"&&!cart.length))){el("#engine").hidden=false;setEngine(true)}
 }).catch(()=>{});
}
listen.hidden=!Recognition;
if(!Recognition)el("#notice").textContent="الصوت غير مدعوم في المتصفح ده. اكتب طلبك هنا أو استخدم المنيو.";
el("#skipReply").onclick=()=>{if(running&&!active){hush();clearTimeout(restartTimer);beginTurn()}};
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
  stop();hush();draftToCheck="";input.value="";el("#heard").textContent="";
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