const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>"q"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COLORS=["#2f6f8f","#8a3b5c","#b9841c","#3d7a4f"];
const KEY="doorquiz:v1";
let saved=[],noStore=false,G=null,D=null,cur=null;
try{saved=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(saved))saved=[]}catch(e){saved=[]}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));return true}catch(e){noStore=true;return false}}
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2300)}

const R=(q,a,c)=>({q,a,c});
const DEMO={id:"demo",title:"Загальні знання",qs:[
R("Яке місто є столицею України?",["Київ","Львів","Одеса","Харків"],0),
R("Скільки планет у Сонячній системі?",["7","8","9","10"],1),
R("Який океан найбільший?",["Атлантичний","Індійський","Тихий","Північний Льодовитий"],2),
R("Хто автор збірки «Кобзар»?",["Іван Франко","Тарас Шевченко","Леся Українка","Григорій Сковорода"],1),
R("Який хімічний символ у золота?",["Ag","Fe","Au","Gd"],2),
R("Яка найвища гора України?",["Говерла","Піп Іван","Бребенескул","Петрос"],0),
R("Скільки сторін у шестикутника?",["5","6","7","8"],1),
R("Яка велика річка протікає через Київ?",["Дністер","Дніпро","Південний Буг","Сіверський Донець"],1),
R("Яка планета найбільша в Сонячній системі?",["Сатурн","Нептун","Юпітер","Земля"],2)]};
const find=id=>id==="demo"?DEMO:saved.find(z=>z.id===id);

function show(v){
 ["lib","game","res","edit","inv","cls","join"].forEach(n=>$("#v-"+n).hidden=n!==v);
 document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.v===(v==="edit"||v==="cls"?v:"lib")));
 scrollTo(0,0);
}
function renderLib(){
 const L=locked(),T=P.role==="teacher";
 $("#list").innerHTML=[DEMO,...saved].map(z=>{const d=z.id==="demo";return `<article class="card"><h3>${esc(z.title)}</h3><p class="muted" style="margin-bottom:0">Питань: ${z.qs.length}${d?", вбудований тест":""}</p><div class="row"><button class="btn pri" data-a="play" data-id="${z.id}">▶ Грати</button>${L?"":`<button class="btn" data-a="edit" data-id="${z.id}">${d?"Копія в редактор":"Редагувати"}</button><button class="btn" data-a="share" data-id="${z.id}">🔗 Поділитись</button>`}${T?`<button class="btn" data-a="assign" data-id="${z.id}">📣 До класу</button>`:""}${d||L?"":`<button class="btn danger" data-a="del" data-id="${z.id}">Видалити</button>`}</div></article>`}).join("");
}

/* game */
function play(z){G={z,i:0,score:0,tries:0,done:false};show("game");room()}
const fmt=x=>String(Math.round(x*100)/100).replace(".",",");
function pts(){$("#pts").textContent=`Бали: ${fmt(G.score*12/G.z.qs.length)} з 12`}
function room(){
 const q=G.z.qs[G.i],n=G.z.qs.length;G.tries=0;G.done=false;
 $("#prog").textContent=`Кімната ${G.i+1} з ${n}`;
 $("#bar").style.width=(G.i/n*100)+"%";pts();
 $("#qtext").textContent=q.q;$("#fb").textContent="";
 const d=$("#doors");
 d.innerHTML=shuffle([0,1,2,3]).map((k,p)=>`<div class="slot"><div class="hole"><div class="behind">✨</div><button class="door" data-k="${k}" style="--dc:${COLORS[p]}"><span class="plate">${esc(q.a[k])}</span></button></div></div>`).join("");
 d.classList.remove("in");void d.offsetWidth;d.classList.add("in");
}
$("#doors").addEventListener("click",e=>{
 const b=e.target.closest(".door");if(!b||G.done||b.disabled)return;
 const q=G.z.qs[G.i],k=+b.dataset.k;
 if(k===q.c){
  G.done=true;if(G.tries===0)G.score++;pts();
  b.classList.add("open");$("#fb").textContent="Двері відчинено!";
  document.querySelectorAll(".door").forEach(x=>{if(x!==b)x.disabled=true});
  setTimeout(()=>{G.i++;G.i>=G.z.qs.length?end(true):room()},1100);
 }else{
  G.tries++;b.classList.add("locked");b.disabled=true;
  $("#fb").textContent=G.tries===1?"Зачинено! За це питання балів не буде, але можна шукати далі.":"Зачинено! Шукай далі.";
 }
});
function end(){
 const n=G.z.qs.length,r=G.score/n;show("res");$("#bar").style.width="100%";
 $("#remoji").textContent=r>=.9?"🏆":r>=.6?"🎉":"🚪";
 $("#rtitle").textContent=`Оцінка: ${fmt(G.score*12/n)} з 12`;
 $("#rtext").textContent=`З першої спроби відчинено дверей: ${G.score} з ${n}. Один правильний тест — ${fmt(12/n)} бала.`;
}

/* editor */
function newDraft(z){
 const qs=[];for(let i=0;i<24;i++){const s=z&&z.qs[i];qs.push(s?{q:s.q,a:[...s.a],c:s.c}:{q:"",a:["","","",""],c:0})}
 const d=z&&z.id==="demo";
 return {id:z&&!d?z.id:null,title:z?z.title+(d?" (копія)":""):"",n:z?z.qs.length:9,qs};
}
function renderCards(){
 $("#nval").textContent=D.n;$("#n").value=D.n;$("#ppq").textContent=`Кожне правильне питання — ${fmt(12/D.n)} бала, разом максимум 12 балів.`;
 $("#cards").innerHTML=D.qs.slice(0,D.n).map((s,i)=>`<div class="card qcard" data-i="${i}"><b>Кімната ${i+1}</b><input class="in" style="margin-top:6px" data-f="q" maxlength="140" placeholder="Питання" aria-label="Питання ${i+1}" value="${esc(s.q)}">${[0,1,2,3].map(k=>`<label class="ans"><input type="radio" name="c${i}" data-f="c" data-k="${k}" aria-label="Правильна відповідь" ${s.c===k?"checked":""}><input class="in" data-f="a" data-k="${k}" maxlength="60" placeholder="Відповідь ${k+1}" aria-label="Відповідь ${k+1} до питання ${i+1}" value="${esc(s.a[k])}"></label>`).join("")}</div>`).join("");
}
function renderEd(){
 $("#etitle").value=D.title;$("#emsg").textContent="";renderCards();
 document.querySelectorAll(".acts").forEach(r=>r.innerHTML=`<button class="btn pri" data-a="save">💾 Зберегти</button><button class="btn" data-a="test">▶ Спробувати</button><button class="btn" data-a="reset">Новий тест</button>`);
}
function openEditor(z){D=newDraft(z);renderEd();show("edit")}
$("#etitle").addEventListener("input",e=>{D.title=e.target.value});
$("#n").addEventListener("input",e=>{D.n=+e.target.value;renderCards()});
function onField(e){
 const t=e.target,f=t.dataset.f;if(!f)return;
 const s=D.qs[+t.closest(".qcard").dataset.i];
 if(f==="q")s.q=t.value;else if(f==="a")s.a[+t.dataset.k]=t.value;else if(f==="c"&&t.checked)s.c=+t.dataset.k;
 t.closest(".qcard").classList.remove("bad");
}
$("#cards").addEventListener("input",onField);$("#cards").addEventListener("change",onField);
function build(){
 D.title=$("#etitle").value;
 for(let i=0;i<D.n;i++){const s=D.qs[i];
  if(!s.q.trim()||s.a.some(x=>!x.trim())){
   const c=document.querySelector(`.qcard[data-i="${i}"]`);c.classList.add("bad");c.scrollIntoView({block:"center",behavior:"smooth"});
   $("#emsg").textContent=`Заповни питання й усі чотири відповіді в кімнаті ${i+1}.`;return null}}
 $("#emsg").textContent="";
 return {id:D.id||uid(),title:D.title.trim()||"Мій тест",qs:D.qs.slice(0,D.n).map(s=>({q:s.q.trim(),a:s.a.map(x=>x.trim()),c:s.c}))};
}

/* share */
function enc(z){
 const b=new TextEncoder().encode(JSON.stringify({t:z.title,q:z.qs.map(s=>[s.q,...s.a,s.c])}));
 let bin="";b.forEach(x=>bin+=String.fromCharCode(x));
 return "DQ1."+btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function dec(text){
 const m=String(text).match(/DQ1\.[A-Za-z0-9_-]+/);if(!m)throw 0;
 let s=m[0].slice(4).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";
 const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))));
 if(typeof o.t!=="string"||!Array.isArray(o.q)||o.q.length<9||o.q.length>24)throw 0;
 const qs=o.q.map(r=>{
  if(!Array.isArray(r)||r.length!==6)throw 0;
  const a=r.slice(1,5),c=r[5];
  if(typeof r[0]!=="string"||a.some(x=>typeof x!=="string")||!Number.isInteger(c)||c<0||c>3)throw 0;
  return {q:r[0].slice(0,140),a:a.map(x=>x.slice(0,60)),c};
 });
 return {id:uid(),title:o.t.slice(0,60)||"Імпортований тест",qs};
}
async function copyCode(){
 const ta=$("#code");
 try{await navigator.clipboard.writeText(ta.value);toast("Скопійовано")}
 catch(e){ta.focus();ta.select();try{document.execCommand("copy");toast("Скопійовано")}catch(_){toast("Виділи код і скопіюй вручну")}}
}

/* actions */
document.addEventListener("click",e=>{
 const tab=e.target.closest(".tab");
 if(tab){if(tab.dataset.v==="edit"){if(!D){D=newDraft(null);renderEd()}show("edit")}else if(tab.dataset.v==="cls"){renderCls();show("cls")}else{clearHash();renderLib();show("lib")}return}
 const t=e.target.closest("[data-a]");if(!t)return;
 const a=t.dataset.a,id=t.dataset.id;
 if(a==="play")play(find(id));
 else if(a==="edit")openEditor(find(id));
 else if(a==="share"){cur=find(id);asCode=false;$("#code").value=link(cur);$("#togg").textContent="Показати лише код";$("#sendBtn").hidden=!navigator.share;$("#modal").hidden=false}
 else if(a==="close")$("#modal").hidden=true;
 else if(a==="copy")copyCode();
 else if(a==="send"){const d={title:cur.title,text:`Тест «${cur.title}» у грі «Двері знань»`};if(asCode)d.text+=`. Код для імпорту:\n${enc(cur)}`;else d.url=link(cur);navigator.share(d).catch(()=>{})}
 else if(a==="togglecode"){asCode=!asCode;$("#code").value=shareVal();t.textContent=asCode?"Показати посилання":"Показати лише код"}
 else if(a==="invplay"){clearHash();play(inv)}
 else if(a==="invsave"){clearHash();if(saved.some(z=>enc(z)===enc(inv)))toast("Цей тест уже є у твоїх");else{saved.push(inv);toast(persist()?"Тест збережено":"Браузер не дозволяє зберігати: тест живе до закриття сторінки")}renderLib();show("lib")}
 else if(a==="del"){
  if(t.dataset.armed){saved=saved.filter(z=>z.id!==id);persist();renderLib();toast("Тест видалено")}
  else{t.dataset.armed=1;t.textContent="Точно видалити?";setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent="Видалити"}},3000)}
 }
 else if(a==="import"){
  try{const z=dec($("#imp").value);saved.push(z);persist();$("#imp").value="";$("#impmsg").textContent="";renderLib();toast(`Додано тест «${z.title}»`)}
  catch(_){$("#impmsg").textContent="Не вдалося прочитати код. Скопіюй його повністю, разом із початком «DQ1.»."}
 }
 else if(a==="save"){
  const z=build();if(!z)return;
  const i=saved.findIndex(x=>x.id===z.id);i>=0?saved[i]=z:saved.push(z);D.id=z.id;
  toast(persist()?"Тест збережено":"Браузер не дозволяє зберігати: тест живе до закриття сторінки");
 }
 else if(a==="test"){const z=build();if(z)play(z)}
 else if(a==="reset"){D=newDraft(null);renderEd();scrollTo(0,0)}
 else if(a==="quit"||a==="home"){clearHash();renderLib();show("lib")}
 else if(a==="again")play(G.z);
 else if(a==="snap"){const u=snapLink(),o=$("#invout");o.value=u;o.hidden=false;o.select();copyText(u).then(ok=>toast(ok?`Оновлення скопійовано (${Math.round(u.length/1000)} КБ)`:"Скопіюй посилання вручну"))}
 else if(a==="snapmail")mailStudents(`Оновлення класу «${C.name}»`,`Привіт! Вчитель оновив клас «${C.name}». Відкрий посилання, щоб побачити нові тести й список учнів:\n${snapLink()}\n\n— ${P.teacher.login}`);
 else if(a==="snapin")applySnap($("#snapin").value);
 else if(a==="cplay"){const q=M[+t.dataset.m].snap.q[+t.dataset.i];play({id:"c"+uid(),title:q.title,qs:q.qs})}
 else if(a==="saveprof"){const l=$("#pl").value.trim(),mm=$("#pe").value.trim();if(!l)return toast("Введи логін");if(!okMail(mm))return toast("Перевір email");P[P.role]={login:l.slice(0,30),email:mm.slice(0,80)};saveP();toast("Профіль збережено")}
 else if(a==="mkclass"){const n=$("#cn").value.trim();if(!P.teacher.login||!okMail(P.teacher.email))return toast("Спершу збережи профіль вчителя");if(!n)return toast("Введи назву класу");C={id:uid(),name:n.slice(0,40),teachers:[{login:P.teacher.login,email:P.teacher.email,owner:true}],students:[],tests:[]};saveC();renderCls();applyRole()}
 else if(a==="invite"){if(!P.teacher.login||!okMail(P.teacher.email))return toast("Спершу збережи профіль вчителя");const k=t.dataset.k;if(k==="s"?C.students.length>=MAXS:C.teachers.length>=MAXT)return toast("Місць у класі більше немає");const u=location.href.split("#")[0]+"#CL1."+b64e({c:C.id,n:C.name,t:P.teacher.login,e:P.teacher.email,k});const o=$("#invout");o.value=u;o.hidden=false;o.select();copyText(u).then(ok=>toast(ok?"Посилання-запрошення скопійовано":"Скопіюй посилання вручну"))}
 else if(a==="addmember")addMember();
 else if(a==="rm")arm(t,()=>{(t.dataset.k==="t"?C.teachers:C.students).splice(+t.dataset.i,1);saveC();renderCls()});
 else if(a==="untest")arm(t,()=>{C.tests.splice(+t.dataset.i,1);saveC();renderCls()});
 else if(a==="delclass")arm(t,()=>{C=null;saveC();renderCls();applyRole()});
 else if(a==="leave")arm(t,()=>{M.splice(+t.dataset.i,1);saveM();applyRole();renderCls()});
 else if(a==="notify")notify(+t.dataset.i);
 else if(a==="assign"){if(!C)return toast("Спершу створи клас на вкладці «Клас»");const z=find(id);if(C.tests.some(x=>enc(x)===enc(z)))return toast("Цей тест уже в класі");C.tests.push({id:uid(),title:z.title,qs:z.qs});saveC();toast("Тест додано до класу")}
 else if(a==="joinno"){JP=null;clearHash();renderLib();show("lib")}
 else if(a==="joinok")joinOk();
 else if(a==="jcopy")copyText($("#jcode").value).then(ok=>toast(ok?"Код скопійовано":"Виділи й скопіюй код"));
 else if(a==="jmail")location.href=`mailto:${JP.e}?subject=${encodeURIComponent("Підтвердження вступу до класу")}&body=${encodeURIComponent(JP.code)}`;
});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")$("#modal").hidden=true});
/* invitation link */
let inv=null,asCode=false;
const link=z=>location.href.split("#")[0]+"#"+enc(z);
function shareVal(){return asCode?enc(cur):link(cur)}
function clearHash(){try{history.replaceState(null,"",location.href.split("#")[0])}catch(e){}}
function checkInvite(){
 const mc=location.hash.match(/CL1\.[A-Za-z0-9_-]+/);
 if(mc){try{const p=b64d(mc[0].slice(4));
  if(!["c","n","t","e"].every(f=>typeof p[f]==="string")||(p.k!=="s"&&p.k!=="t")||!okMail(p.e))throw 0;
  JP={c:p.c.slice(0,40),n:p.n.slice(0,40),t:p.t.slice(0,30),e:p.e.slice(0,80),k:p.k};renderJoin();show("join")}
  catch(_){toast("Запрошення пошкоджене або неповне")}return}
 const ms=location.hash.match(/CS1\.[A-Za-z0-9_-]+/);
 if(ms){const ok=applySnap(ms[0]);clearHash();if(ok)show("cls");return}
 const m=location.hash.match(/DQ1\.[A-Za-z0-9_-]+/);if(!m)return;
 try{inv=dec(m[0]);$("#invinfo").textContent=`«${inv.title}» — питань: ${inv.qs.length}. За правильні двері з першої спроби можна отримати до 12 балів.`;show("inv")}
 catch(_){toast("Посилання пошкоджене або неповне")}
}
addEventListener("hashchange",checkInvite);
/* roles and class (stored in this browser only) */
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){noStore=true}};
let P=Object.assign({role:"student",student:{login:"",email:""},teacher:{login:"",email:""}},ld("doorquiz:profile:v1",{}));
let C=ld("doorquiz:class:v1",null),M=ld("doorquiz:member:v1",[]),JP=null;
const MAXT=20,MAXS=50;
const prof=()=>P[P.role];
const fixedRole=()=>C?"teacher":M.some(m=>m.k==="s")?"student":M.some(m=>m.k==="t")?"teacher":null;
const locked=()=>P.role==="student"&&M.some(m=>m.k==="s");
const saveP=()=>sv("doorquiz:profile:v1",P),saveC=()=>sv("doorquiz:class:v1",C),saveM=()=>sv("doorquiz:member:v1",M);
const okMail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const b64e=o=>{const b=new TextEncoder().encode(JSON.stringify(o));let s="";b.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64d=t=>{t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0))))};
const copyText=async s=>{try{await navigator.clipboard.writeText(s);return true}catch(e){return false}};
function arm(t,fn){if(t.dataset.armed)return fn();t.dataset.armed=1;const o=t.textContent;t.textContent="Точно?";setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},3000)}
function applyRole(){
 const f=fixedRole();if(f&&P.role!==f){P.role=f;saveP()}
 $(".roles").hidden=!!f;
 document.querySelector('.tab[data-v="cls"]').textContent=f?"Мій клас":"Профіль";
 document.querySelectorAll(".rb").forEach(b=>b.classList.toggle("on",b.dataset.role===P.role));
 const L=locked();
 document.querySelector('.tab[data-v="edit"]').hidden=L;
 $("#imp").closest(".card").hidden=L;
 if(L&&!$("#v-edit").hidden)show("lib");
 renderLib();
 if(!$("#v-cls").hidden)renderCls();
 if(!$("#v-join").hidden)renderJoin();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-role]");if(b){P.role=b.dataset.role;saveP();applyRole()}});
function profForm(){const p=prof(),s=P.role==="student";return `<div class="card"><h3>Профіль ${s?"учня":"вчителя"}</h3><label class="lbl" for="pl">Логін</label><input class="in" id="pl" maxlength="30" value="${esc(p.login)}"><label class="lbl" for="pe">Email${s?", куди вчитель надсилатиме повідомлення про нові тести":""}</label><input class="in" id="pe" type="email" maxlength="80" value="${esc(p.email)}"><div class="row"><button class="btn pri" data-a="saveprof">Зберегти профіль</button></div></div>`}
function snapBox(){return `<div class="card"><h3>Оновлення від вчителя</h3><p class="muted">Встав посилання або код оновлення, який надіслав вчитель.</p><textarea id="snapin" rows="2" placeholder="CS1.…" aria-label="Посилання або код оновлення"></textarea><div class="row"><button class="btn pri" data-a="snapin">Оновити клас</button></div></div>`}
function classCards(kk){
 const mine=M.map((m,i)=>({m,i})).filter(x=>x.m.k===kk);
 if(!mine.length)return '<div class="card"><p class="muted">Ти ще не в класі. Відкрий посилання-запрошення від вчителя.</p></div>';
 return mine.map(({m,i})=>{const s=m.snap;return `<div class="card"><h3>Клас «${esc(m.n)}»</h3><p class="muted">Вчитель: ${esc(m.t)}${s&&s.t.length>1?` · вчителів: ${s.t.length}`:""}</p><h3 style="margin-top:10px">Тести класу</h3>${s&&s.q.length?s.q.map((q,qi)=>`<p style="margin:6px 0"><b>${esc(q.title)}</b> · питань: ${q.qs.length} <button class="btn pri" data-a="cplay" data-m="${i}" data-i="${qi}">▶ Грати</button></p>`).join(""):'<p class="muted">Поки немає. Вчитель надішле оновлення класу.</p>'}<h3 style="margin-top:10px">Учні${s?` (${s.s.length} з ${MAXS})`:""}</h3>${s?(s.s.length?`<p>${s.s.map(esc).join(", ")}</p>`:'<p class="muted">Поки нікого.</p>'):'<p class="muted">Список з’явиться після оновлення від вчителя.</p>'}${s?`<p class="muted">Оновлено: ${esc(s.at)}</p>`:""}<p class="muted">Після вступу до класу редактор і керування тестами закриті: ними керує вчитель.</p><div class="row"><button class="btn danger" data-a="leave" data-i="${i}">Вийти з класу</button></div></div>`}).join("");
}
function snapLink(){return location.href.split("#")[0]+"#CS1."+b64e({c:C.id,n:C.name,t:C.teachers.map(x=>x.login),s:C.students.map(x=>x.login),q:C.tests.map(t=>({title:t.title,qs:t.qs.map(s=>[s.q,...s.a,s.c])}))})}
function applySnap(text){
 const m=String(text).match(/CS1\.[A-Za-z0-9_-]+/);if(!m){toast("Встав посилання або код оновлення (CS1.…)");return false}
 let p,q;
 try{
  p=b64d(m[0].slice(4));
  const strs=a=>Array.isArray(a)&&a.length<=MAXS&&a.every(x=>typeof x==="string");
  if(typeof p.c!=="string"||!strs(p.t)||!strs(p.s)||!Array.isArray(p.q)||p.q.length>30)throw 0;
  q=p.q.map(t=>{const z=dec("DQ1."+b64e({t:t.title,q:t.qs}));return{title:z.title,qs:z.qs}});
 }catch(_){toast("Код оновлення пошкоджений або неповний");return false}
 const i=M.findIndex(x=>x.c===p.c);
 if(i<0){toast("Ти не в цьому класі");return false}
 M[i].snap={t:p.t.map(x=>x.slice(0,30)),s:p.s.map(x=>x.slice(0,30)),q,at:new Date().toLocaleString("uk-UA")};
 saveM();renderCls();toast("Клас оновлено");return true;
}
function renderCls(){
 const b=$("#clsbody");
 if(P.role==="student"){b.innerHTML=classCards("s")+(M.some(x=>x.k==="s")?snapBox():"")+profForm();return}
 if(!C){b.innerHTML=(M.some(x=>x.k==="t")?classCards("t")+snapBox():"")+profForm()+`<div class="card"><h3>Створити клас</h3><label class="lbl" for="cn">Назва класу</label><input class="in" id="cn" maxlength="40" placeholder="Наприклад, 9-А"><div class="row"><button class="btn pri" data-a="mkclass">Створити клас</button></div><p class="muted">До ${MAXT} вчителів і до ${MAXS} учнів.</p></div>`;return}
 const mem=(arr,k)=>arr.map((x,i)=>`<p style="margin:6px 0">${esc(x.login)} · <span class="muted">${esc(x.email)}</span>${x.owner?" (власник)":` <button class="btn danger" data-a="rm" data-k="${k}" data-i="${i}">Прибрати</button>`}</p>`).join("")||'<p class="muted">Поки нікого.</p>';
 b.innerHTML=profForm()+`<div class="card"><h3>Клас «${esc(C.name)}»</h3><p class="muted">Вчителів: ${C.teachers.length} з ${MAXT} · Учнів: ${C.students.length} з ${MAXS}</p><div class="row"><button class="btn pri" data-a="invite" data-k="s">🔗 Запросити учня</button><button class="btn" data-a="invite" data-k="t">🔗 Запросити вчителя</button></div><div class="row"><button class="btn" data-a="snap">🔄 Посилання з оновленням класу</button><button class="btn" data-a="snapmail">✉️ Надіслати оновлення учням</button></div><p class="muted">Учні бачать тести й логіни однокласників, лише коли відкриють твоє оновлення.</p><textarea id="invout" class="in" readonly rows="3" hidden aria-label="Посилання-запрошення" style="margin-top:10px"></textarea><label class="lbl" for="cf">Код підтвердження від учня або вчителя</label><textarea id="cf" rows="2" placeholder="JN1.…"></textarea><div class="row"><button class="btn" data-a="addmember">Додати до класу</button></div><p class="muted">Людина потрапляє до класу лише після того, як сама відкрила твоє запрошення й дозволила додати себе.</p></div>
 <div class="card"><h3>Вчителі</h3>${mem(C.teachers,"t")}</div><div class="card"><h3>Учні</h3>${mem(C.students,"s")}</div>
 <div class="card"><h3>Тести класу</h3>${C.tests.map((t,i)=>`<p style="margin:6px 0"><b>${esc(t.title)}</b> · питань: ${t.qs.length}</p><div class="row" style="margin:0 0 10px"><button class="btn pri" data-a="notify" data-i="${i}">✉️ Повідомити учнів</button><button class="btn danger" data-a="untest" data-i="${i}">Прибрати</button></div>`).join("")||'<p class="muted">Додай тест на вкладці «Тести» кнопкою «До класу».</p>'}</div>
 <div class="card"><button class="btn danger" data-a="delclass">Видалити клас</button></div>`;
}
function addMember(){
 const m=$("#cf").value.match(/JN1\.[A-Za-z0-9_-]+/);if(!m)return toast("Встав код підтвердження, що починається з JN1.");
 let p;try{p=b64d(m[0].slice(4))}catch(_){return toast("Код пошкоджений")}
 if(!p||p.c!==C.id)return toast("Цей код від іншого класу");
 if(typeof p.l!=="string"||!p.l.trim()||typeof p.e!=="string"||!okMail(p.e)||(p.k!=="s"&&p.k!=="t"))return toast("Код пошкоджений");
 const list=p.k==="t"?C.teachers:C.students,max=p.k==="t"?MAXT:MAXS;
 if(list.length>=max)return toast(`У класі вже ${max} ${p.k==="t"?"вчителів":"учнів"}`);
 const lg=p.l.trim().slice(0,30),em=p.e.slice(0,80).toLowerCase();
 if([...C.teachers,...C.students].some(x=>x.email.toLowerCase()===em||x.login.toLowerCase()===lg.toLowerCase()))return toast("Цей логін або email уже є в класі");
 list.push({login:lg,email:em});saveC();renderCls();toast("Додано до класу");
}
function mailStudents(subj,body){
 const em=C.students.map(s=>s.email);
 if(!em.length)return toast("У класі ще немає учнів");
 const b=encodeURIComponent(em.join(",")),sj=encodeURIComponent(subj);
 const u=`mailto:?bcc=${b}&subject=${sj}&body=${encodeURIComponent(body)}`;
 if(u.length<1900)location.href=u;
 else{copyText(body);toast("Текст листа скопійовано, встав його в лист");location.href=`mailto:?bcc=${b}&subject=${sj}`}
}
function notify(i){const t=C.tests[i];mailStudents(`Новий тест: ${t.title}`,`Привіт! У класі «${C.name}» новий тест «${t.title}».\nПройти: ${link(t)}\n\n— ${P.teacher.login}`)}
function renderJoin(){
 const p=JP;if(!p)return;const s=p.k==="s",need=s?"student":"teacher",pr=prof(),w=s?"учня":"вчителя";
 let h=`<div class="card center"><div style="font-size:3.2rem">🏫</div><h2>Клас «${esc(p.n)}»</h2>`;
 if(p.code)h+=`<p class="muted">Готово! Тепер надішли цей код вчителю (${esc(p.t)}): лише після цього він додасть тебе до класу.</p><textarea id="jcode" readonly rows="3" aria-label="Код підтвердження">${esc(p.code)}</textarea><div class="row" style="justify-content:center"><button class="btn pri" data-a="jcopy">Копіювати код</button><button class="btn" data-a="jmail">✉️ Надіслати вчителю</button><button class="btn" data-a="home">До тестів</button></div>`;
 else if(P.role!==need&&fixedRole())h+=`<p class="muted">Це запрошення ${s?"для учня":"для вчителя"}, а твою роль закріплено класом.</p><div class="row" style="justify-content:center"><button class="btn" data-a="home">До тестів</button></div>`;
 else if(P.role!==need)h+=`<p class="muted">Вчитель ${esc(p.t)} запрошує тебе як ${w}.</p><p class="err">Перемкни роль угорі справа.</p><div class="row" style="justify-content:center"><button class="btn pri" data-role="${need}">Я ${s?"учень":"вчитель"}</button></div>`;
 else h+=`<p class="muted">Вчитель ${esc(p.t)} запрошує тебе як ${w}. Якщо погодишся, твої логін та email потраплять до списку класу${s?", а вчитель надсилатиме тобі повідомлення про нові тести":""}.</p><label class="lbl" for="jl">Логін</label><input class="in" id="jl" maxlength="30" value="${esc(pr.login)}"><label class="lbl" for="je">Email</label><input class="in" id="je" type="email" maxlength="80" value="${esc(pr.email)}"><div class="row" style="justify-content:center"><button class="btn pri" data-a="joinok">✔ Дозволяю, приєднатись</button><button class="btn" data-a="joinno">Відхилити</button></div>`;
 $("#joinbody").innerHTML=h+"</div>";
}
function joinOk(){
 const l=$("#jl").value.trim(),m=$("#je").value.trim();
 if(!l)return toast("Введи логін");if(!okMail(m))return toast("Перевір email");
 P[P.role]={login:l.slice(0,30),email:m.slice(0,80)};saveP();
 if(!M.some(x=>x.c===JP.c&&x.k===JP.k)){M.push({c:JP.c,n:JP.n,t:JP.t,k:JP.k});saveM()}
 JP.code="JN1."+b64e({c:JP.c,k:JP.k,l:P[P.role].login,e:P[P.role].email});
 clearHash();applyRole();
}
applyRole();checkInvite();
