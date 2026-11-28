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
 ["lib","game","res","edit"].forEach(n=>$("#v-"+n).hidden=n!==v);
 document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.v===(v==="edit"?"edit":"lib")));
 scrollTo(0,0);
}
function renderLib(){
 $("#list").innerHTML=[DEMO,...saved].map(z=>{const d=z.id==="demo";return `<article class="card"><h3>${esc(z.title)}</h3><p class="muted" style="margin-bottom:0">Питань: ${z.qs.length}${d?", вбудований тест":""}</p><div class="row"><button class="btn pri" data-a="play" data-id="${z.id}">▶ Грати</button><button class="btn" data-a="edit" data-id="${z.id}">${d?"Копія в редактор":"Редагувати"}</button><button class="btn" data-a="share" data-id="${z.id}">🔗 Поділитись</button>${d?"":`<button class="btn danger" data-a="del" data-id="${z.id}">Видалити</button>`}</div></article>`}).join("");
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
 try{await navigator.clipboard.writeText(ta.value);toast("Код скопійовано")}
 catch(e){ta.focus();ta.select();try{document.execCommand("copy");toast("Код скопійовано")}catch(_){toast("Виділи код і скопіюй вручну")}}
}

/* actions */
document.addEventListener("click",e=>{
 const tab=e.target.closest(".tab");
 if(tab){if(tab.dataset.v==="edit"){if(!D){D=newDraft(null);renderEd()}show("edit")}else{renderLib();show("lib")}return}
 const t=e.target.closest("[data-a]");if(!t)return;
 const a=t.dataset.a,id=t.dataset.id;
 if(a==="play")play(find(id));
 else if(a==="edit")openEditor(find(id));
 else if(a==="share"){cur=find(id);$("#code").value=enc(cur);$("#sendBtn").hidden=!navigator.share;$("#modal").hidden=false}
 else if(a==="close")$("#modal").hidden=true;
 else if(a==="copy")copyCode();
 else if(a==="send"){navigator.share({title:cur.title,text:`Тест «${cur.title}» для гри «Двері знань». Код для імпорту:\n${$("#code").value}`}).catch(()=>{})}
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
 else if(a==="quit"||a==="home"){renderLib();show("lib")}
 else if(a==="again")play(G.z);
});
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")$("#modal").hidden=true});
renderLib();
