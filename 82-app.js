"use strict";
const $=s=>document.querySelector(s);
const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const RECS=[
 ["Alafasy_128kbps","مشاري العفاسي"],["Husary_128kbps","محمود خليل الحصري (مرتل)"],["Minshawy_Murattal_128kbps","محمد صديق المنشاوي (مرتل)"],
 ["Abdul_Basit_Murattal_192kbps","عبد الباسط عبد الصمد (مرتل)"],["Abdurrahmaan_As-Sudais_192kbps","عبد الرحمن السديس"],["Saood_ash-Shuraym_128kbps","سعود الشريم"],
 ["MaherAlMuaiqly128kbps","ماهر المعيقلي"],["Hudhaify_128kbps","علي الحذيفي"],["Salah_Al_Budair_128kbps","صلاح البدير"],["Ghamadi_40kbps","سعد الغامدي"],
 ["Abdullah_Basfar_192kbps","عبد الله بصفر"],["Muhammad_Ayyoub_128kbps","محمد أيوب"]];
const KEY="mushaf.v1";
let S=Object.assign({page:1,theme:"light",fs:28,rec:RECS[0][0],rep:1,follow:true,marks:[],read:[],khatma:{start:Date.now(),days:30,done:0}},JSON.parse(localStorage.getItem(KEY)||"{}"));
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
let D,flat=[],idx={},pgFirst=[];
const toast=m=>{const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)};
const JUZ_NAMES=n=>"الجزء "+AR(n);
function juzOf(s,a){let j=1;for(let i=0;i<D.juz.length;i++){if(s>D.juz[i][0]||(s==D.juz[i][0]&&a>=D.juz[i][1]))j=i+1}return j}
function applyTheme(){document.body.className=S.theme==="light"?"":S.theme;document.documentElement.style.setProperty("--fs",S.fs+"px");document.querySelector('meta[name=theme-color]').content=S.theme==="light"?"#1f6f54":S.theme==="dark"?"#14120d":"#000"}
async function init(){
  applyTheme();
  const PARTS=["60-data0.json", "73-data1.json", "62-data2.json", "63-data3.json", "64-data4.json", "66-data5.json", "79-data6.json", "68-data7.json", "69-data8.json", "77-data9.json"];const _p=await Promise.all(PARTS.map(u=>fetch(u).then(r=>r.json())));D={surahs:_p[0].surahs,juz:_p[0].juz,pages:[].concat(..._p.map(x=>x.pages))};
  D.pages.forEach((p,i)=>p.forEach(v=>{idx[v[0]+":"+v[1]]=flat.length;flat.push([v[0],v[1],i+1,v[2]])}));
  D.pages.forEach((p,i)=>pgFirst[i+1]=p[0]);
  const h=parseInt((location.hash.match(/p\/(\d+)/)||[])[1]);
  go(h>=1&&h<=604?h:S.page,true);
  }
let selKey=null,playKey=null;
function render(){
  const p=S.page,pg=D.pages[p-1],marks=new Set(S.marks);
  let h="",open=false,cur=null,first=pg[0];
  const flush=()=>{if(open){h+="</div>";open=false}};
  const center=p<=2;
  const start=()=>{if(!open){h+=`<div class="txt${center?" c":""}">`;open=true}};
  pg.forEach(([s,a,t])=>{
    if(a===1){flush();const su=D.surahs[s-1];h+=`<div class="sura">سُورَةُ ${su[1]}</div>`;
      if(su[5]&&s!==1)h+=`<div class="bsm">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>`}
    start();
    const k=s+":"+a;
    h+=`<span class="v${marks.has(k)?" mk":""}${k===selKey?" sel":""}${k===playKey?" play":""}" data-k="${k}">${t} <span class="end">${AR(a)}</span></span> `;
  });
  flush();
  const j=juzOf(first[0],first[1]);
  h+=`<div class="foot"><span>${JUZ_NAMES(j)}</span><span>${AR(p)}</span></div>`;
  $("#page").innerHTML=h;
  const su=D.surahs[first[0]-1];
  $("#tSurah").textContent=su[1];
  $("#tMeta").textContent=`${JUZ_NAMES(j)} • صفحة ${AR(p)}`;
  $("#pageNum").textContent=AR(p)+" / "+AR(604);
  const rd=new Set(S.read).has(p);
  const rb=$("#readBtn");rb.textContent=rd?"✓ تمت قراءتها":"تمت قراءة الصفحة";rb.className=rd?"done":"";
  $("#stage").scrollTop=0;
}
function go(p,noHash){p=Math.max(1,Math.min(604,p));S.page=p;save();if(!noHash)history.replaceState(null,"","#/p/"+p);render()}
function showView(v){
  document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));
  const el=$("#view");
  if(v==="read"){el.hidden=true;return}
  el.hidden=false;el.innerHTML="";views[v](el);el.scrollTop=0;
}
const views={
  index(el){
    let mode=views._im||"s";
    const draw=()=>{
      let h=`<div class="list"><h2>الفهرس</h2><div class="seg"><button data-m="s" class="${mode=="s"?"on":""}">السور</button><button data-m="j" class="${mode=="j"?"on":""}">الأجزاء</button></div>`;
      if(mode==="s")D.surahs.forEach(s=>{h+=`<button class="item" data-p="${s[4]}"><span class="n">${AR(s[0])}</span><span class="m"><b>${s[1]}</b><small>${s[3]==="makkah"?"مكية":"مدنية"} • ${AR(s[2])} آية</small></span><small>ص ${AR(s[4])}</small></button>`});
      else D.juz.forEach((j,i)=>{const p=flat[idx[j[0]+":"+j[1]]][2];h+=`<button class="item" data-p="${p}"><span class="n">${AR(i+1)}</span><span class="m"><b>${JUZ_NAMES(i+1)}</b><small>${D.surahs[j[0]-1][1]} آية ${AR(j[1])}</small></span><small>ص ${AR(p)}</small></button>`});
      el.innerHTML=h+"</div>";
      el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{views._im=mode=b.dataset.m;draw()});
      el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{go(+b.dataset.p);showView("read")});
    };draw();
  },
  marks(el){
    let h=`<div class="list"><h2>العلامات</h2>`;
    if(!S.marks.length)h+=`<div class="empty">لا توجد علامات بعد.<br>اضغط على أي آية في المصحف ثم «علامة».</div>`;
    S.marks.slice().reverse().forEach(k=>{const f=flat[idx[k]];h+=`<div class="row" style="align-items:stretch"><button class="item" style="margin:0;border:0;padding:0;background:none" data-k="${k}"><span class="m"><b>${D.surahs[f[0]-1][1]} • آية ${AR(f[1])}</b><span class="ar">${f[3]}</span><small>صفحة ${AR(f[2])}</small></span></button><button data-d="${k}" style="color:#a8402e;font-size:20px">🗑</button></div>`});
    el.innerHTML=h+"</div>";
    el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{selKey=b.dataset.k;go(flat[idx[selKey]][2]);showView("read")});
    el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{S.marks=S.marks.filter(x=>x!==b.dataset.d);save();views.marks(el);render()});
  },
  khatma(el){
    const K=S.khatma,rd=new Set(S.read),n=rd.size;
    const days=Math.max(1,K.days),elapsed=Math.floor((Date.now()-K.start)/864e5)+1;
    const per=Math.ceil(604/days),target=Math.min(604,Math.ceil(604*Math.min(days,elapsed)/days));
    const firstUnread=(()=>{for(let i=1;i<=604;i++)if(!rd.has(i))return i;return 0})();
    const diff=n-target;
    el.innerHTML=`<div class="list"><h2>متابعة الختمة</h2>
    <div class="card"><div class="mute">الختمة رقم ${AR((K.done||0)+1)}</div><div class="big">${AR(n)} / ${AR(604)} صفحة</div><div class="bar"><i style="width:${(n/604*100).toFixed(1)}%"></i></div>
    <div class="mute">${AR(Math.round(n/604*100))}٪ • أنهيت ${AR(K.done||0)} ختمة سابقة</div></div>
    <div class="card"><h3>ورد اليوم</h3>
    <div>الهدف: ختمة في ${AR(days)} يوم، أي ${AR(per)} صفحة كل يوم تقريبا.</div>
    <div class="mute" style="margin-top:6px">اليوم ${AR(Math.min(days,elapsed))} من ${AR(days)}. المفروض تكون وصلت ${AR(target)} صفحة.${diff>=0?` أنت متقدم بـ ${AR(diff)} صفحة.`:` متأخر ${AR(-diff)} صفحة.`}</div>
    ${firstUnread?`<div style="margin-top:10px"><button class="btn" id="kcont">أكمل من صفحة ${AR(firstUnread)}</button></div>`:`<div class="big">ما شاء الله، ختمت!</div>`}</div>
    <div class="card"><h3>مدة الختمة بالأيام</h3><input type="number" id="kdays" min="1" max="365" value="${days}"><button class="btn alt" id="ksave">حفظ المدة</button></div>
    <div class="card"><button class="btn alt" id="knew">${n>=604?"ابدأ ختمة جديدة":"أعد الختمة من الصفر"}</button></div></div>`;
    const c=$("#kcont");if(c)c.onclick=()=>{go(firstUnread);showView("read")};
    $("#ksave").onclick=()=>{S.khatma.days=Math.max(1,Math.min(365,+$("#kdays").value||30));save();views.khatma(el);toast("تم الحفظ")};
    $("#knew").onclick=function(){
      if(this.dataset.s!=="1"){this.dataset.s="1";this.textContent="اضغط مرة ثانية للتأكيد";this.classList.add("warn");return}
      if(n>=604)S.khatma.done=(K.done||0)+1;S.read=[];S.khatma.start=Date.now();save();views.khatma(el);render();
    };
  },
  settings(el){
    el.innerHTML=`<div class="list"><h2>الإعدادات</h2>
    <div class="row"><label>القارئ</label></div><select id="srec">${RECS.map(r=>`<option value="${r[0]}"${r[0]===S.rec?" selected":""}>${r[1]}</option>`).join("")}</select>
    <div class="row"><label>تكرار كل آية</label><select id="srep" style="width:90px;margin:0">${[1,2,3,5,10].map(n=>`<option${n===S.rep?" selected":""}>${n}</option>`).join("")}</select></div>
    <div class="row"><label>قلب الصفحة مع التلاوة</label><input type="checkbox" id="sfol" ${S.follow?"checked":""}></div>
    <div class="row"><label>حجم الخط</label><input type="range" id="sfs" min="20" max="48" value="${S.fs}"></div>
    <div class="seg"><button data-t="light" class="${S.theme=="light"?"on":""}">فاتح</button><button data-t="dark" class="${S.theme=="dark"?"on":""}">داكن</button><button data-t="black" class="${S.theme=="black"?"on":""}">أسود</button></div>
    <div class="card mute">نص القرآن: رواية حفص عن عاصم، برسم المصحف العثماني حسب مجمع الملك فهد لطباعة المصحف الشريف (خط KFGQPC Uthmanic Hafs). الصوت من موقع everyayah.com ويحتاج إنترنت. العلامات والختمة تُحفظ في هذا الجهاز فقط.</div></div>`;
    $("#srec").onchange=e=>{S.rec=e.target.value;save()};
    $("#srep").onchange=e=>{S.rep=+e.target.value;save()};
    $("#sfol").onchange=e=>{S.follow=e.target.checked;save()};
    $("#sfs").oninput=e=>{S.fs=+e.target.value;save();applyTheme()};
    el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{S.theme=b.dataset.t;save();applyTheme();views.settings(el)});
  },
  search(el){
    el.innerHTML=`<div class="list"><h2>بحث</h2><input type="search" id="q" placeholder="اكتب كلمة أو جزءا من آية (بدون تشكيل)" autocomplete="off"><div id="res"></div></div>`;
    const q=$("#q");q.focus();
    let tm;q.oninput=()=>{clearTimeout(tm);tm=setTimeout(run,180)};
    function run(){
      const t=norm(q.value);const r=$("#res");
      if(t.length<2){r.innerHTML=`<div class="empty">اكتب حرفين على الأقل</div>`;return}
      if(!norm.idx)norm.idx=flat.map(f=>norm(f[3]));
      const hits=[];for(let i=0;i<norm.idx.length&&hits.length<150;i++)if(norm.idx[i].includes(t))hits.push(i);
      if(!hits.length){r.innerHTML=`<div class="empty">لا توجد نتائج</div>`;return}
      r.innerHTML=`<div class="mute" style="margin-bottom:8px">${AR(hits.length)}${hits.length>=150?"+":""} نتيجة</div>`+hits.map(i=>{const f=flat[i];return `<button class="item" data-i="${i}"><span class="m"><small>${D.surahs[f[0]-1][1]} • آية ${AR(f[1])} • صفحة ${AR(f[2])}</small><span class="ar">${f[3]}</span></span></button>`}).join("");
      r.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{const f=flat[+b.dataset.i];selKey=f[0]+":"+f[1];go(f[2]);showView("read")});
    }
  }
};
function norm(t){
  t=t.normalize("NFD").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"");
  return t.replace(/[ٱأإآ]/g,"ا").replace(/ى|ی/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/\s+/g," ").trim();
}
/* verse sheet */
function openSheet(k){
  selKey=k;render();
  const f=flat[idx[k]],has=S.marks.includes(k);
  const sh=$("#sheet");sh.hidden=false;
  sh.innerHTML=`<div class="in"><div class="mute" style="text-align:center">${D.surahs[f[0]-1][1]} • آية ${AR(f[1])} • صفحة ${AR(f[2])}</div><div class="vt">${f[3]}</div><div class="acts"><button id="sPlay">▶ استماع من هنا</button><button id="sMark">${has?"حذف العلامة":"🔖 علامة"}</button><button id="sCopy">نسخ الآية</button><button id="sClose">إغلاق</button></div></div>`;
  const close=()=>{sh.hidden=true;selKey=null;render()};
  sh.onclick=e=>{if(e.target===sh)close()};
  $("#sClose").onclick=close;
  $("#sPlay").onclick=()=>{sh.hidden=true;selKey=null;playFrom(idx[k])};
  $("#sMark").onclick=()=>{S.marks=has?S.marks.filter(x=>x!==k):[...S.marks,k];save();sh.hidden=true;selKey=null;render();toast(has?"تم حذف العلامة":"تمت إضافة العلامة")};
  $("#sCopy").onclick=async()=>{const tx=f[3]+" ﴿"+AR(f[1])+"﴾ ["+D.surahs[f[0]-1][1]+"]";try{await navigator.clipboard.writeText(tx);toast("تم النسخ")}catch(e){toast("تعذر النسخ")}close()};
}
/* audio */
const au=new Audio();au.preload="auto";let ai=-1,rep=0,bsm=false,playing=false;
const pre=new Audio();pre.preload="auto";
const url=(s,a)=>`https://everyayah.com/data/${S.rec}/${String(s).padStart(3,"0")}${String(a).padStart(3,"0")}.mp3`;
function playFrom(i){ai=i;rep=0;bsm=false;startCur()}
function startCur(){
  const f=flat[ai];if(!f){stop();return}
  const needB=f[1]===1&&f[0]!==1&&f[0]!==9&&!bsm&&rep===0;
  au.src=needB?url(1,1):url(f[0],f[1]);
  au.playbackRate=1;
  au.play().then(()=>{playing=true;ui()}).catch(()=>{toast("تعذر تشغيل الصوت، تأكد من الإنترنت");playing=false;ui()});
  if(needB){bsm=false;au.dataset.b="1"}else au.dataset.b="";
  playKey=f[0]+":"+f[1];
  if(S.follow&&f[2]!==S.page&&!(needB&&false)){go(f[2])}else render();
  const n=flat[ai+1];if(n){pre.src=url(n[0],n[1])}
  ui();
  if("mediaSession"in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:D.surahs[f[0]-1][1]+" - آية "+AR(f[1]),artist:RECS.find(r=>r[0]===S.rec)[1],album:"مصحفي"})}
}
au.onended=()=>{
  if(au.dataset.b==="1"){au.dataset.b="";bsm=true;rep=0;au.src=url(flat[ai][0],flat[ai][1]);au.play();return}
  if(++rep<S.rep){bsm=true;au.src=url(flat[ai][0],flat[ai][1]);au.play();return}
  rep=0;bsm=false;ai++;startCur();
};
au.onerror=()=>{if(playing){toast("انقطع الصوت، تحقق من الاتصال");playing=false;ui()}};
function stop(){au.pause();au.removeAttribute("src");playing=false;ai=-1;playKey=null;$("#player").hidden=true;render()}
function ui(){
  const pl=$("#player");pl.hidden=ai<0;if(ai<0)return;
  const f=flat[ai];$("#aInfo").textContent=D.surahs[f[0]-1][1]+" • آية "+AR(f[1])+(S.rep>1?" • ×"+AR(S.rep):"");
  $("#aPlay").textContent=playing?"⏸":"▶";
}
$("#aPlay").onclick=()=>{if(ai<0)return;if(au.paused){au.play();playing=true}else{au.pause();playing=false}ui()};
$("#aNext").onclick=()=>{if(ai>=0&&ai<flat.length-1)playFrom(ai+1)};
$("#aPrev").onclick=()=>{if(ai>0)playFrom(ai-1)};
$("#aStop").onclick=stop;
if("mediaSession"in navigator){const m=navigator.mediaSession;m.setActionHandler("play",()=>$("#aPlay").click());m.setActionHandler("pause",()=>$("#aPlay").click());m.setActionHandler("nexttrack",()=>$("#aNext").click());m.setActionHandler("previoustrack",()=>$("#aPrev").click())}
/* events */
$("#page").addEventListener("click",e=>{const v=e.target.closest(".v");if(v)openSheet(v.dataset.k)});
$("#nextP").onclick=()=>go(S.page+1);
$("#prevP").onclick=()=>go(S.page-1);
$("#pageNum").onclick=()=>{const v=prompt("رقم الصفحة (١-٦٠٤)",S.page);const n=parseInt(String(v||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)));if(n)go(n)};
$("#readBtn").onclick=()=>{const r=new Set(S.read);const p=S.page;if(r.has(p))r.delete(p);else r.add(p);S.read=[...r];save();render();if(r.size>=604)toast("ما شاء الله، أتممت الختمة! افتح تبويب الختمة")};
$("#btnMenu").onclick=()=>showView("index");
$("#btnSearch").onclick=()=>{document.querySelectorAll("#tabs button").forEach(b=>b.classList.remove("on"));const el=$("#view");el.hidden=false;views.search(el)};
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>showView(b.dataset.v));
/* swipe */
let tx=null,ty=null;const st=$("#stage");
st.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
st.addEventListener("touchend",e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;
  if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8){dx<0?go(S.page+1):go(S.page-1)}},{passive:true});
document.addEventListener("keydown",e=>{if(e.target.tagName==="INPUT")return;if(e.key==="ArrowLeft")go(S.page+1);if(e.key==="ArrowRight")go(S.page-1)});
init();
