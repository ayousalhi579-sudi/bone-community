/* ---------- التثبيت والإشعارات وروابط الصفحات ---------- */
let CFG={},_ip=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();_ip=e});
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent);
async function loadCfg(){
  const {data=[]}=await sb.from('app_settings').select('*');
  CFG=Object.fromEntries(data.map(x=>[x.key,x.value]));
  initPush();
}
function initPush(){
  if(!CFG.onesignal_app_id||window.__os)return;
  window.__os=1;
  window.OneSignalDeferred=window.OneSignalDeferred||[];
  const s=document.createElement('script');
  s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;document.head.appendChild(s);
  OneSignalDeferred.push(async OS=>{await OS.init({appId:CFG.onesignal_app_id});if(S.user)OS.login(S.user.id)});
}
function enablePush(){
  if(!CFG.onesignal_app_id)return toast('الإشعارات غير مفعّلة بعد');
  if(!('Notification' in window))return toast(isIOS()?'على الآيفون: ثبّت التطبيق على الشاشة الرئيسية أولًا':'متصفحك لا يدعم الإشعارات');
  OneSignalDeferred.push(async OS=>{await OS.Notifications.requestPermission();toast(OS.Notifications.permission?'تم تفعيل الإشعارات ✅':'لم يتم السماح بالإشعارات')});
}
const inApp=()=>/FBAN|FBAV|Instagram|FB_IAB|Line\//.test(navigator.userAgent);
async function doInstall(){
  if(_ip){_ip.prompt();await _ip.userChoice;_ip=null;go(S.tab);return}
  let t;
  if(inApp())t=['أنت تتصفح من داخل فيسبوك أو إنستغرام، ولا يمكن التثبيت من هنا.','اضغط ⋮ أو ⋯ أعلى الشاشة','اختر «فتح في المتصفح» (Open in browser)','ثم اضغط زر «حمّل التطبيق» مرة أخرى'];
  else if(isIOS())t=['التثبيت على الآيفون (سفاري):','اضغط زر المشاركة ⬆️ أسفل الشاشة','اختر «إضافة إلى الشاشة الرئيسية»','اضغط «إضافة»'];
  else t=['التثبيت على الأندرويد (كروم):','اضغط ⋮ أعلى اليمين','اختر «تثبيت التطبيق» (Install app)','اضغط «تثبيت»'];
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20;display:flex;align-items:center;justify-content:center;padding:20px';
  o.innerHTML=`<div class="card in" style="max-width:380px;width:100%"><h3 style="margin:0 0 8px">📲 حمّل التطبيق</h3><p>${t[0]}</p>
  <ol style="padding-inline-start:22px;line-height:2"><li>${t[1]}</li><li>${t[2]}</li><li>${t[3]}</li></ol>
  <button class="btn" onclick="this.closest('.card').parentNode.remove()">فهمت</button></div>`;
  document.body.appendChild(o);
}
function injectBtn(){
  const h=document.querySelector('header');
  if(!h||h.querySelector('#ib')||isApp())return;
  const b=document.createElement('button');b.id='ib';b.textContent='📲 حمّل التطبيق';
  b.style.cssText='margin-inline-start:auto;background:#c9a24a;color:#2b1d00;border:0;border-radius:20px;padding:6px 12px;font-weight:700;font-size:.8rem;cursor:pointer';
  b.onclick=doInstall;h.appendChild(b);
}
function topBox(){
  if(isApp()||S.hb)return '';
  return `<div class="card in pin" style="display:flex;gap:8px;align-items:center;justify-content:space-between"><span>📲 ثبّت التطبيق على هاتفك لتصلك الأخبار والمباريات بسرعة</span>
  <span style="display:flex;gap:6px"><button class="btn sm" onclick="doInstall()">تثبيت</button><button class="btn sm alt" style="margin:0" onclick="S.hb=1;go(S.tab)">✕</button></span></div>`;
}
function pushBtn(){return CFG.onesignal_app_id?`<button class="btn alt" style="margin:0 0 12px" onclick="enablePush()">🔔 فعّل إشعارات الأخبار</button>`:''}
function socialHtml(){
  const b=(u,t)=>u?`<a class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:'';
  return (CFG.instagram||CFG.facebook?'<h2>تابعنا</h2>':'')+b(CFG.instagram,'📷 صفحتنا على إنستغرام')+b(CFG.facebook,'👍 صفحتنا على فيسبوك');
}
async function cfgHtml(){
  if(S.p?.role!=='owner')return '';
  const f=(k,l,p)=>`<label>${l}<input id="cf-${k}" value="${esc(CFG[k]||'')}" placeholder="${p}" dir="ltr"></label>`;
  return `<h2>إعدادات التطبيق</h2><div class="card in">${f('instagram','رابط إنستغرام','https://instagram.com/...')}${f('facebook','رابط فيسبوك','https://facebook.com/...')}${f('onesignal_app_id','OneSignal App ID','xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx')}<button class="btn" onclick="saveCfg()">حفظ</button></div>`;
}
async function saveCfg(){
  const ks=['instagram','facebook','onesignal_app_id'],rows=ks.map(k=>({key:k,value:$('#cf-'+k).value.trim()}));
  if(rows.slice(0,2).some(r=>r.value&&!/^https:\/\//.test(r.value)))return toast('الرابط يجب أن يبدأ بـ https://');
  const {error}=await sb.from('app_settings').upsert(rows,{onConflict:'key'});
  if(error)return toast('تعذّر الحفظ');
  await loadCfg();toast('تم الحفظ');go('admin');
}
const _go2=go;
go=async function(t){
  if(!window.__cfg){window.__cfg=1;await loadCfg()}
  const k=S.user?.id||'g';
  if(window.__osU!==k){window.__osU=k;if(S.user&&window.OneSignalDeferred)OneSignalDeferred.push(OS=>OS.login(S.user.id))}
  const r=await _go2(t);injectBtn();return r;
};
const _home2=home;
home=async function(){return topBox()+pushBtn()+await _home2()+socialHtml()};
const _me2=me;
me=async function(){const h=await _me2();return S.user?h+pushBtn()+socialHtml():h};
const _ae2=adminExtra;
adminExtra=async function(){return (await cfgHtml())+(await _ae2())};
