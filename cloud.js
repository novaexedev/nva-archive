(()=>{
if(!window.supabase)return;
const sb=window.supabase.createClient('https://nkufrajmbdcnvfddncbu.supabase.co','sb_publishable_YhXh0WO6SXiRRXr8AV6aww_UHKEZA9t');
const files=()=>sb.storage.from('archives');
let user=null,ready=false,busy=false,again=false,timer,status='';
const rec=()=>{try{return JSON.parse(localStorage.getItem('nva-sync'))||{}}catch(e){return{}}};
const setRec=o=>{try{localStorage.setItem('nva-sync',JSON.stringify({...rec(),...o}))}catch(e){}};
const localSave=save,draw=render;
save=function(){localSave();setRec({dirty:true,n:Date.now()});clearTimeout(timer);timer=setTimeout(sync,2500)};
render=function(){draw();box();if(!ready){ready=true;sync()}};
function box(){
if(!(home||!pair()))return;
const d=document.createElement('article');d.style.marginTop='16px';d.style.textAlign='center';
d.innerHTML=user?`<small>${esc(user.email||'로그인됨')}<br>${esc(status)}</small><br><button class="btn">로그아웃</button>`:'<small>로그인하면 다른 기기에서도 볼 수 있어요.</small><br><button class="btn">Google로 로그인</button>';
d.querySelector('button').onclick=async()=>{
if(user){await sb.auth.signOut();return}
const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
if(error)say('로그인하지 못했어요.')};
document.querySelector('#app').append(d)}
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
})();
