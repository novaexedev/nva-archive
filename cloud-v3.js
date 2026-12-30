(()=>{
if(!window.supabase||window.nvaLoaded)return;
window.nvaLoaded=true;
const URL_='https://nkufrajmbdcnvfddncbu.supabase.co',KEY_='sb_publishable_YhXh0WO6SXiRRXr8AV6aww_UHKEZA9t';
const sb=window.supabase.createClient(URL_,KEY_);
const files=()=>sb.storage.from('archives');
const clone=o=>JSON.parse(JSON.stringify(o),(k,x)=>(k==='id'||k==='cur')&&typeof x==='string'?x.replace(/\W/g,''):['sd','face','full'].includes(k)&&typeof x==='string'&&!x.startsWith('data:image/')?'':x);
const shareId=new URLSearchParams(location.search).get('s');
if(shareId){
save=function(){};
let shared,msg='불러오는 중…';
render=function(){theme();const app=document.querySelector('#app');
if(!shared){app.innerHTML=`<p>${msg}</p>`;return}
const k=['dream','char','au','story','time'].includes(shared.kind)?shared.kind:'story';
const font=FONTS.some(f=>f[0]===shared.font)?shared.font:FONTS[0][0];
db={theme:db.theme,cur:'s',pairs:[{id:'s',title:String(shared.pair),[k]:k==='time'?shared.item:[shared.item]}]};home=false;
app.innerHTML=`<h1>${esc(shared.pair)}</h1><small>NVA Archive 공유 · 읽기 전용</small><div style="${k==='time'?`font-family:'${font}'`:''}">${section(k)}</div>`;
app.querySelectorAll('button[data-a]').forEach(b=>{if(b.dataset.a!=='copy')b.remove()});
app.querySelectorAll('article>details').forEach(d=>d.open=true)};
sb.rpc('get_share',{share_id:shareId}).then(({data,error})=>{if(data)shared=clone(data);else msg=error?'불러오지 못했어요. 잠시 후 다시 열어 주세요.':'공유가 중지됐거나 없는 링크예요.';render()});
return}
async function share(kind,id){
if(!user)return say('홈에서 로그인한 뒤 공유할 수 있어요.');
const p=pair(),item=kind==='time'?p.time||[]:(p[kind]||[]).find(x=>x.id===id),key=p.id+'-'+(id||kind);
if(!item||(kind==='time'&&!item.length))return say('공유할 내용이 없어요.');
const d=document.querySelector('#dlg');
const open=h=>{d.onclick=null;d.oncancel=null;d.innerHTML=h;if(!d.open)d.showModal()};
const close='<button data-a="close">닫기</button>';
const find=()=>sb.from('shares').select('id').eq('owner',user.id).eq('content->>key',key).limit(1);
open(`<p>이 항목에 적은 글(설정 포함)과 사진을 링크를 아는 누구나 볼 수 있어요.</p><div class="row"><button class="on" id="go">링크 만들기·갱신</button>${close}</div>`);
d.querySelector('#go').onclick=async e=>{e.target.disabled=true;
try{const content={key,kind,pair:p.title,font:p.tfont,item:clone(item)};
const old=await find();if(old.error)throw old.error;
const r=old.data.length?await sb.from('shares').update({content}).eq('id',old.data[0].id).select('id').single():await sb.from('shares').insert({content}).select('id').single();
if(r.error)throw r.error;
const url=location.origin+location.pathname+'?s='+r.data.id;
open(`<p>링크가 준비됐어요. 내용을 고치면 다시 '공유'를 눌러야 반영돼요.</p><input readonly value="${url}"><div class="row" style="margin-top:8px"><button class="on" id="cp">링크 복사</button><button id="stop">공유 중지</button>${close}</div>`);
d.querySelector('#cp').onclick=()=>navigator.clipboard.writeText(url).then(()=>say('복사했어요'),()=>say('링크를 길게 눌러 복사해 주세요.'));
d.querySelector('#stop').onclick=async()=>{const x=await sb.from('shares').delete().eq('id',r.data.id);if(x.error)return say('중지하지 못했어요.');d.close();say('공유를 중지했어요.')};
}catch(x){d.close();say('공유하지 못했어요.')}}}
function shareButtons(){
const add=(ref,kind,id,label)=>{const b=document.createElement('button');b.className='mini';b.textContent=label;b.onclick=()=>share(kind,id);ref.before(b)};
document.querySelectorAll('#app [data-a="edit"][data-k]').forEach(e=>{if(e.dataset.k!=='time')add(e,e.dataset.k,e.dataset.id,'공유')});
const t=document.querySelector('#app [data-a="shot"]');if(t)add(t,'time','','타임라인 공유')}
let user=null,ready=false,busy=false,again=false,timer,status='';
const rec=()=>{try{return JSON.parse(localStorage.getItem('nva-sync'))||{}}catch(e){return{}}};
const setRec=o=>{try{localStorage.setItem('nva-sync',JSON.stringify({...rec(),...o}))}catch(e){}};
const localSave=save,draw=render,shared=new URLSearchParams(location.search).get('s');
let loaded;
save=function(){localSave();setRec({dirty:true,n:Date.now()});clearTimeout(timer);timer=setTimeout(sync,2500)};
render=function(){if(shared!==null)return view().catch(e=>{document.querySelector('#app').innerHTML='<p>화면을 그리지 못했어요.<br><small>'+esc(e.message)+'</small></p>'});draw();decorate();box();shareButtons();if(!ready){ready=true;sync()}};
function box(){
if(!(home||!pair()))return;
const d=document.createElement('article');d.style.marginTop='16px';d.style.textAlign='center';
d.innerHTML=user?`<small>${esc(user.email||'로그인됨')}<br>${esc(status)}</small><br><button class="btn">로그아웃</button>`:'<small>로그인하면 다른 기기에서도 볼 수 있어요.</small><br><button class="btn">Google로 로그인</button>';
d.querySelector('button').onclick=async()=>{
if(user){await sb.auth.signOut();return}
const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
if(error)say('로그인하지 못했어요.')};
d.insertAdjacentHTML('beforeend','<br><small>버전 3</small>');document.querySelector('#app').append(d)}
function note(t){status=t;if(home&&!document.querySelector('#dlg').open)render()}
async function version(){const {data,error}=await files().list(user.id,{search:'db.json'});if(error)throw error;return data.find(f=>f.name==='db.json')?.updated_at||''}
async function push(){const n=rec().n;
const {error}=await files().upload(user.id+'/db.json',new Blob([JSON.stringify(db)],{type:'application/json'}),{upsert:true,contentType:'application/json'});
if(error)throw error;const v=await version();setRec({uid:user.id,v,dirty:rec().n!==n})}
async function pull(v){const {data,error}=await files().download(user.id+'/db.json?t='+Date.now());if(error)throw error;
db=JSON.parse(await data.text(),(k,x)=>(k==='id'||k==='cur')&&typeof x==='string'?x.replace(/\W/g,''):x);
home=true;localSave();setRec({uid:user.id,v,dirty:false})}
function ask(){return new Promise(ok=>{const d=document.querySelector('#dlg');
d.innerHTML='<p>이 기기와 계정에 저장된 내용이 서로 달라요. 고르지 않은 쪽은 덮어써져요.</p><div class="row"><button data-v="pull">계정 내용 가져오기</button><button data-v="push">이 기기 내용 올리기</button><button data-v="">나중에</button></div>';
d.onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;d.onclick=null;d.close();ok(v)};
d.oncancel=()=>{d.onclick=null;ok('')};d.showModal()})}
async function sync(){
if(!user||!ready)return;
if(busy){again=true;return}
if(document.querySelector('#dlg').open){clearTimeout(timer);timer=setTimeout(sync,5000);return}
busy=true;
try{const v=await version(),r=rec(),same=r.uid===user.id;
if(!v)await push();
else if(same&&r.v===v){if(r.dirty)await push()}
else if(same?!r.dirty:!db.pairs.length)await pull(v);
else{const c=await ask();if(c==='pull')await pull(v);else if(c==='push')await push();else throw 0}
note('계정에 저장됨')}
catch(e){note('아직 동기화되지 않았어요')}
busy=false;if(again){again=false;sync()}}
sb.auth.onAuthStateChange((ev,s)=>{const next=s?.user||null;if(next?.id===user?.id)return;user=next;status='';setTimeout(()=>{if(ready){render();sync()}},0)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
window.addEventListener('online',sync);

const dlg=()=>document.querySelector('#dlg');
function el(text,fn,cls='mini'){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=fn;return b}
function modal(html,...buttons){const d=dlg();d.onclick=null;d.innerHTML=html;const r=document.createElement('div');r.className='row end';r.append(...buttons,el('닫기',()=>d.close()));d.append(r);if(!d.open)d.showModal()}
function decorate(){const p=pair();
document.querySelectorAll('#app .nva-share').forEach(x=>x.remove());
const near=document.querySelector(home||!p?'#app [data-a=theme]':'#app [data-a=home]');
if(near&&user){let w=near.parentNode;if(!w.classList.contains('nva-nav')){w=document.createElement('div');w.className='row nva-nav';near.before(w);w.append(near)}const l=el('공유 링크',manage);l.className='nva-share';w.append(l)}
if(home||!p)return;
document.querySelectorAll('#app button[data-a=edit]').forEach(b=>{const {k,id}=b.dataset;if(['dream','char','au','story'].includes(k))b.parentNode.querySelectorAll('button').forEach(x=>{if(x.textContent==='공유')x.remove()});b.parentNode.append(el('공유',()=>choose(k,id),'mini nva-share'))});
const t=document.querySelector('#app button[data-a=add][data-k=time]');if(t)t.before(el('타임라인 공유',()=>choose('time'),'mini nva-share'));
if(tab==='gal'&&(p.imgs||[]).length){const g=document.querySelector('#app .grid');if(g)g.before(el('갤러리 공유',()=>choose('gallery'),'mini nva-share'))}}
function choose(k,id){if(!user)return say('홈에서 먼저 로그인해 주세요.');
const who=['dream','char','au'].includes(k),opts=who?[['setting','설정'],['prompt','캐릭터 프롬프트'],['outfit','의상 프롬프트'],['extra','추가 항목'],['img','이미지']].concat(k==='au'?[['story','서사']]:[]):[];
modal('<p>링크를 아는 사람은 누구나 볼 수 있어요.</p>'+opts.map(o=>`<label style="display:block"><input type="checkbox" data-o="${o[0]}" checked> ${o[1]}</label>`).join(''),el('링크 만들기',()=>make(k,id,new Set([...dlg().querySelectorAll('[data-o]:checked')].map(x=>x.dataset.o)))))}
function trim(o,use){const r={title:o.title||o.name||''};for(const f of ['setting','prompt','outfit'])if(use.has(f))r[f]=o[f];if(use.has('extra'))r.extra=o.extra;if(use.has('img')&&o.view!=='text')for(const f of ['full','sd','face'])r[f]=o[f];return r}
async function make(k,id,use){const p=pair(),it=(p[k]||[]).find(x=>x.id===id),key=[p.id,k,id||''].join(':');
const c={key,t:k,name:p.title+' · '+(it?it.title:k==='time'?'타임라인':'갤러리')};
if(k==='dream'||k==='char')c.people=[trim(it,use)];
if(k==='au'){c.people=[trim(it.a||{},use),trim(it.b||{},use)];if(use.has('story'))c.story=it.story}
if(k==='story')c.story_item=it;
if(k==='time'){c.time=p.time;c.font=p.tfont}
if(k==='gallery')c.imgs=p.imgs;
modal('<p>링크를 만드는 중이에요…</p>');
try{const t=()=>sb.from('shares');let {data,error}=await t().select('id').eq('content->>key',key).limit(1);if(error)throw error;
const res=data.length?await t().update({content:c}).eq('id',data[0].id).select('id').single():await t().insert({content:c}).select('id').single();if(res.error)throw res.error;
const url=location.origin+location.pathname+'?s='+res.data.id;
modal(`<p>공유 링크예요. 내용을 고친 뒤 다시 공유하면 같은 링크가 갱신돼요.</p><input readonly value="${esc(url)}">`,el('링크 복사',()=>navigator.clipboard.writeText(url).then(()=>say('복사했어요'),()=>say('주소를 길게 눌러 복사해 주세요.'))))}
catch(e){modal('<p>링크를 만들지 못했어요. 잠시 뒤 다시 해 주세요.</p>')}}
async function manage(){const {data,error}=await sb.from('shares').select('id,name:content->>name').order('created_at',{ascending:false});
if(error)return say('목록을 불러오지 못했어요.');
modal(data.length?'<p>삭제하면 그 링크는 더 열리지 않아요.</p>':'<p>만든 공유 링크가 없어요.</p>');
for(const x of data){const r=document.createElement('div');r.className='lab';const n=document.createElement('span');n.textContent=x.name;
const u=location.origin+location.pathname+'?s='+x.id,g=document.createElement('div');g.className='row';
g.append(el('복사',()=>navigator.clipboard.writeText(u).then(()=>say('복사했어요'),()=>say('복사하지 못했어요.'))),el('열기',()=>location.href=u),el('삭제',async()=>{const {error}=await sb.from('shares').delete().eq('id',x.id);if(error)say('삭제하지 못했어요.');else r.remove()}));r.append(n,g);dlg().lastChild.before(r)}}
async function view(){theme();const app=document.querySelector('#app');
if(loaded===undefined){loaded=null;app.innerHTML='<p>불러오는 중…</p>';
let data;
try{const stop=new AbortController();setTimeout(()=>stop.abort(),45000);
const res=await fetch(URL_+'/rest/v1/rpc/get_share',{method:'POST',headers:{apikey:KEY_,'Content-Type':'application/json'},body:JSON.stringify({share_id:shared}),signal:stop.signal});
if(!res.ok)throw new Error('서버 오류 '+res.status);data=await res.json()}
catch(e){app.innerHTML='<p>불러오지 못했어요. 새로고침해 주세요.<br><small>'+esc(e.message)+'</small></p>';return}
if(!data){app.innerHTML='<p>삭제됐거나 없는 링크예요.</p>';return}
const pic=v=>typeof v==='string'&&v.startsWith('data:image/')?v:'';
loaded=JSON.parse(JSON.stringify(data),(k,v)=>k==='id'?String(v).replace(/\W/g,''):['face','full','sd'].includes(k)?pic(v):k==='imgs'?(v||[]).map(pic).filter(Boolean):v)}
if(!loaded)return;
const c=loaded,texts=[];
const block=(label,text)=>text?`<details><summary><small>${esc(label)}</small><div class="row"><button class="mini" data-copy="${texts.push(text)-1}">복사</button></div></summary><p>${esc(text)}</p></details>`:'';
const img=(o,f)=>o[f]?`<img class="${f}" src="${esc(o[f])}" data-a="zoom" alt="캐릭터 이미지">`:'';
let h=`<h2>${esc(c.name)}</h2>`;
if(c.story)h+=`<article><p>${esc(c.story)}</p></article>`;
for(const o of c.people||[])h+=`<article><h2>${esc(o.title)}</h2>${o.full||o.sd||o.face?`<div class="pics"><div>${img(o,'full')}</div><div>${img(o,'sd')}${img(o,'face')}</div></div>`:''}${block('SETTING',o.setting)}${block('CHARACTER',o.prompt)}${block('OUTFIT',o.outfit)}${(o.extra||[]).map(x=>block(x.type+(x.name?' · '+x.name:''),x.text)).join('')}</article>`;
if(c.story_item){const x=c.story_item;h+=`<article><h2>${esc(x.title)}</h2><p>${esc(x.body)}</p>${(x.subs||[]).map(y=>`<div class="sub"><h3>${esc(y.title)}</h3><p>${esc(y.body)}</p></div>`).join('')}</article>`}
if(c.time)h+=`<div style="margin-top:16px;font-family:'${esc(c.font||'Gowun Batang')}'">${c.time.map(t=>`<div class="tl" style="--c:${esc(t.color||'#f2994a')}"><div><b>${esc(t.date)}</b><div class="rt">${rich(t,'memo')}</div></div><div class="bar"></div><div><b>${esc(t.title)}</b><div class="rt">${rich(t,'body')}</div></div></div>`).join('')}</div>`;
if(c.imgs)h+=`<div class="grid">${c.imgs.map(u=>`<img src="${esc(u)}" data-a="zoom" alt="갤러리 사진">`).join('')}</div>`;
app.innerHTML=h+`<p style="text-align:center"><a href="${location.pathname}" style="color:var(--acc)">NVA Archive 열기</a></p>`;
app.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(texts[b.dataset.copy]).then(()=>say('복사했어요'),()=>say('글을 길게 눌러 복사해 주세요.')))}
})();
