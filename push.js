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

/* ---------- المشاركون وتسجيل النتائج ---------- */
async function boardHtml(){
  const {data:ms=[]}=await sb.from('matches').select('id,opponent,status,match_date,our_score,opp_score').order('match_date',{ascending:false}).limit(3);
  if(!ms.length)return '';
  const {data:ps=[]}=await sb.from('prediction_board').select('*').in('match_id',ms.map(m=>m.id));
  const pts=(p,m)=>p.our_score==null?null:(p.our_score===m.our_score&&p.opp_score===m.opp_score?3:Math.sign(p.our_score-p.opp_score)===Math.sign(m.our_score-m.opp_score)?1:0);
  const sec=ms.map(m=>{
    const l=ps.filter(p=>p.match_id===m.id),done=m.status==='finished';
    const rows=l.map(p=>`<tr><td>${esc(p.username)}</td><td>${p.our_score==null?'🔒 مسجَّل':p.our_score+' - '+p.opp_score}</td>${done?`<td><b>${pts(p,m)}</b></td>`:''}</tr>`).join('');
    return `<div class="card in"><b>اتحاد عنابة ${done?m.our_score+' - '+m.opp_score:'ضد'} ${esc(m.opponent)}</b><div class="meta">${l.length} مشارك${done?'':' • تظهر التوقعات عند بداية المباراة'}</div>
    ${l.length?`<div style="overflow-x:auto"><table><tr><th>المشجّع</th><th>التوقع</th>${done?'<th>النقاط</th>':''}</tr>${rows}</table></div>`:''}</div>`;
  }).join('');
  return `<h2>المشاركون في التوقعات</h2>${sec}`;
}
const _pred=predHtml;
predHtml=async function(){return (await _pred())+(await boardHtml())};
async function resultsHtml(){
  const {data:ms=[]}=await sb.from('matches').select('id,opponent,match_date').eq('status','upcoming').order('match_date');
  return '<h2>تسجيل نتيجة مباراة</h2>'+(ms.length?ms.map(m=>`<div class="card in"><b>${esc(m.opponent)}</b> <span class="meta">${fmt(m.match_date)}</span>
  <div style="display:flex;gap:8px"><input id="ra-${m.id}" type="number" min="0" placeholder="اتحاد عنابة"><input id="rb-${m.id}" type="number" min="0" placeholder="${esc(m.opponent)}"></div>
  <button class="btn sm" onclick="setRes('${m.id}')">حفظ النتيجة وإنهاء المباراة</button></div>`).join(''):'<div class="empty">لا توجد مباراة قادمة لتسجيل نتيجتها</div>');
}
async function setRes(id){
  const a=parseInt($('#ra-'+id).value),b=parseInt($('#rb-'+id).value);
  if(isNaN(a)||isNaN(b)||a<0||b<0)return toast('اكتب النتيجة');
  if(!confirm('تأكيد النتيجة '+a+' - '+b+'؟'))return;
  const {error}=await sb.from('matches').update({status:'finished',our_score:a,opp_score:b}).eq('id',id);
  if(error)return toast('تعذّر الحفظ');
  toast('تم حفظ النتيجة وحُسبت النقاط');go('admin');
}
const _ae3=adminExtra;
adminExtra=async function(){return (await resultsHtml())+(await _ae3())};

/* ---------- الدعوات ومشاركة التوقع ---------- */
try{const r=new URLSearchParams(location.search).get('ref');if(r)localStorage.setItem('ref',r.slice(0,30))}catch(e){}
const getRef=()=>{try{return localStorage.getItem('ref')||''}catch(e){return ''}};
const inviteUrl=()=>location.origin+(S.p?.username?'?ref='+encodeURIComponent(S.p.username):'');
function shareText(t){
  const u=inviteUrl();
  if(navigator.share)navigator.share({text:t,url:u}).catch(()=>{});
  else open('https://wa.me/?text='+encodeURIComponent(t+'\n'+u),'_blank');
}
function invite(){shareText('🔴⚪ انضم إلى مجتمع جماهير اتحاد عنابة: أخبار ونتائج ومسابقة توقعات، والتطبيق مجاني!')}
function sharePred(){
  const a=$('#pa'),b=$('#pb');
  if(!a||!a.value||!b.value)return toast('سجّل توقعك أولًا ثم شاركه');
  shareText(`🔮 توقّعي لمباراة الاتحاد: اتحاد عنابة ${a.value} - ${b.value} ${b.parentNode.firstChild.textContent.trim()} 🔴⚪\nهل توافقني؟ تحدَّني وسجّل توقعك في التطبيق 👇`);
}
async function invitersHtml(){
  const {data=[]}=await sb.from('invite_board').select('*').order('invited',{ascending:false}).limit(5);
  return '<h2>أفضل المدعوين 🏅</h2>'+(data.length?`<div class="card"><table><tr><th>#</th><th>المشجّع</th><th>دعا</th></tr>${data.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.username)}</td><td><b>${x.invited}</b></td></tr>`).join('')}</table></div>`:'<div class="empty">كن أول من يدعو أصدقاءه</div>')+'<button class="btn" onclick="invite()">📣 ادعُ أصدقاءك</button>';
}
const _pred2=predHtml;
predHtml=async function(){
  const h=(await _pred2()).replace('<h2>لوحة الشرف</h2>','<button class="btn alt" style="margin:0 0 12px" onclick="sharePred()">📣 شارك توقعي وتحدَّ أصدقاءك</button><h2>لوحة الشرف</h2>');
  return h+await invitersHtml();
};
async function signUp(){
  const pw=$('#pw').value;
  if(pw.length<8)return toast('كلمة المرور 8 أحرف على الأقل');
  if(pw!==$('#pw2').value)return toast('كلمتا المرور غير متطابقتين');
  const {data,error}=await sb.auth.signUp({email:$('#em').value.trim(),password:pw,options:{data:{full_name:$('#fn').value.trim(),username:$('#un').value.trim(),ref:getRef()}}});
  if(error)return toast(/Database error/i.test(error.message)?'اسم المستخدم مستعمل، جرّب اسمًا آخر':'تعذّر إنشاء الحساب: '+error.message);
  if(data.session)return boot();
  toast('تم إنشاء الحساب. سجّل الدخول الآن.');S.mode='login';authView();
}
  
