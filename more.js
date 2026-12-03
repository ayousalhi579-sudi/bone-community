/* ---------- التعليقات والمحفوظات والبحث والإحصائيات ---------- */
let BM=new Set(),NW=[],lastC=0;
const EM={clap:'\u{1F44F}',heartbreak:'\u{1F494}',fist:'\u270A',laugh:'\u{1F602}'};
const TW={clap:'1f44f',heartbreak:'1f494',fist:'270a',laugh:'1f602'};
const LG='data:image/jpeg;base64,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';
function rxI(k){
  if(k==='logo')return `<img src="${LG}" width="26" height="26" alt="" style="border-radius:50%;display:block">`;
  return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${TW[k]}.svg" width="26" height="26" alt="" style="display:block" onerror="this.replaceWith(document.createTextNode('${EM[k]}'))">`;
}
async function loadBM(){
  if(!S.user){BM=new Set();return}
  const {data=[]}=await sb.from('bookmarks').select('news_id').eq('user_id',S.user.id);
  BM=new Set(data.map(x=>x.news_id));
}
const _go=go;
go=async function(t){
  const k=S.user?.id||'g';
  if(window.__bmU!==k){window.__bmU=k;await loadBM()}
  const r=await _go(t);startCd();return r;
};
function newsCard(n){
  const c=n.counts||{},sv=BM.has(n.id);
  return `<div class="card">${n.image_url?`<img class="cover" src="${esc(n.image_url)}" alt="">`:''}<div class="in">
  ${n.category?`<span class="tag">${esc(n.category)}</span>`:''}<span class="meta">${fmt(n.published_at)}</span>
  <h3 style="margin:6px 0">${esc(n.title)}</h3><div style="white-space:pre-wrap">${esc(n.body)}</div>
  <div class="rx">${RX.map(([k])=>`<button class="${n.mine===k?'on':''}" onclick="react('${n.id}','${k}','${n.mine||''}')">${rxI(k)}<span>${c[k]||''}</span></button>`).join('')}</div>
  <div class="rx"><button onclick="toggleC('${n.id}')">💬 التعليقات</button>
  <button class="${sv?'on':''}" onclick="toggleBM('${n.id}')">🔖 ${sv?'محفوظ':'حفظ'}</button>
  <button onclick="shareN('${encodeURIComponent(n.title).replace(/'/g,'%27')}')">↗ مشاركة</button></div>
  <div id="c-${n.id}" style="display:none;margin-top:8px"></div></div></div>`;
}
async function toggleBM(id){
  if(!S.user)return toast('سجّل الدخول لحفظ الأخبار');
  const q=BM.has(id)?sb.from('bookmarks').delete().eq('user_id',S.user.id).eq('news_id',id):sb.from('bookmarks').insert({user_id:S.user.id,news_id:id});
  const {error}=await q;if(error)return toast('تعذّر الحفظ');
  BM.has(id)?BM.delete(id):BM.add(id);go(S.tab);
}
function shareN(t){
  const title=decodeURIComponent(t),url=location.origin;
  if(navigator.share)navigator.share({title,text:title+' — Bône Community',url}).catch(()=>{});
  else{navigator.clipboard&&navigator.clipboard.writeText(url);toast('تم نسخ الرابط')}
}
async function toggleC(id){
  const d=$('#c-'+id);
  if(d.style.display==='block'){d.style.display='none';return}
  d.style.display='block';await loadC(id);
}
async function loadC(id){
  const d=$('#c-'+id);
  const {data:cs=[]}=await sb.from('comments').select('*,profiles(username)').eq('news_id',id).order('created_at');
  d.innerHTML=(cs.length?cs.map(c=>`<div style="border-top:1px solid var(--line);padding:6px 0"><b>${esc(c.profiles?.username||'مشجّع')}</b> <span class="meta">${D(c.created_at)}</span>
  <div style="white-space:pre-wrap">${esc(c.body)}</div><span class="meta">
  ${c.user_id===S.user?.id||staff()?`<button class="link" onclick="delC('${id}','${c.id}')">حذف</button>`:''}
  <button class="link" onclick="report('comment','${c.id}')">إبلاغ</button>
  ${staff()&&c.user_id!==S.user?.id?`<button class="link" onclick="banU('${c.user_id}')">حظر</button>`:''}</span></div>`).join(''):'<div class="meta">لا توجد تعليقات بعد</div>')
  +(S.user?`<textarea id="ci-${id}" rows="2" maxlength="500" placeholder="اكتب تعليقًا محترمًا"></textarea><button class="btn sm" onclick="sendC('${id}')">إرسال</button>`:'<div class="meta">سجّل الدخول للتعليق</div>');
}
async function sendC(id){
  const body=$('#ci-'+id).value.trim();
  if(!body)return toast('اكتب تعليقًا');
  if(Date.now()-lastC<10000)return toast('انتظر قليلًا بين التعليقات');
  const {error}=await sb.from('comments').insert({news_id:id,user_id:S.user.id,body});
  if(error)return toast('تعذّر الإرسال');
  lastC=Date.now();loadC(id);
}
async function delC(nid,id){
  if(!confirm('حذف التعليق؟'))return;
  const {error}=await sb.from('comments').delete().eq('id',id);
  if(error)return toast('تعذّر الحذف');loadC(nid);
}
async function banU(uid){
  if(!confirm('حظر هذا المستخدم؟'))return;
  const {error}=await sb.from('profiles').update({banned:true}).eq('id',uid);
  toast(error?'تعذّر الحظر':'تم حظر المستخدم');
}
async function newsView(){
  NW=await loadNews(50);
  return `<h2>الأخبار</h2><input id="sq" placeholder="🔍 ابحث في الأخبار" oninput="srch(this.value)"><div id="nl">${NW.length?NW.map(newsCard).join(''):'<div class="empty">لا توجد أخبار حالياً</div>'}</div>`;
}
function srch(q){
  q=q.trim();
  const l=NW.filter(n=>(n.title+' '+n.body+' '+(n.category||'')).includes(q));
  $('#nl').innerHTML=l.length?l.map(newsCard).join(''):'<div class="empty">لا توجد نتائج</div>';
}
const _me=me;
me=async function(){
  const h=await _me();
  if(!S.user)return h;
  const {data:bs=[]}=await sb.from('bookmarks').select('news(*)').eq('user_id',S.user.id);
  const ns=bs.map(b=>b.news).filter(Boolean);
  return h+`<h2>اقتراحات وملاحظات</h2><div class="card in"><select id="fk"><option value="idea">💡 فكرة أو اقتراح</option><option value="problem">🛠️ مشكلة تحتاج إصلاحًا</option><option value="abuse">🚫 شيء سيء يجب تغييره</option></select>
  <textarea id="fb" rows="3" maxlength="1000" placeholder="اكتب رأيك بصراحة، وسنقرأه"></textarea><button class="btn" onclick="sendFb()">إرسال للإدارة</button></div>
  <h2>المحفوظات</h2>${ns.length?ns.map(n=>newsCard({...n,counts:{}})).join(''):'<div class="empty">لا توجد أخبار محفوظة</div>'}`;
};

/* ---------- إحصائيات وبلاغات الإدارة ---------- */
async function statsHtml(){
  const cnt=async(t,f)=>{let q=sb.from(t).select('*',{count:'exact',head:true});if(f)q=f(q);const {count}=await q;return count??0};
  const wk=new Date(Date.now()-7*864e5).toISOString();
  const [u,uw,n,p,pp,r,c,m]=await Promise.all([cnt('profiles'),cnt('profiles',q=>q.gte('created_at',wk)),cnt('news'),
    cnt('products',q=>q.eq('status','approved')),cnt('products',q=>q.eq('status','pending')),cnt('reactions'),cnt('comments'),cnt('matches')]);
  const b=(l,v)=>`<div class="card in" style="flex:1 1 45%;text-align:center;margin:0"><div style="font-size:1.6rem;font-weight:700;color:var(--red)">${v}</div><div class="meta">${l}</div></div>`;
  return `<h2>الإحصائيات</h2><div style="display:flex;flex-wrap:wrap;gap:8px">${b('المستخدمون',u)}${b('جدد هذا الأسبوع',uw)}${b('الأخبار',n)}${b('منتجات منشورة',p)}${b('منتجات للمراجعة',pp)}${b('التفاعلات',r)}${b('التعليقات',c)}${b('المباريات',m)}</div>`;
}
async function reportsHtml(){
  const {data:rs=[]}=await sb.from('reports').select('*').order('created_at',{ascending:false}).limit(30);
  return `<h2>البلاغات (${rs.length})</h2>`+(rs.length?rs.map(r=>`<div class="card in"><span class="tag">${r.target_type==='comment'?'تعليق':'منتج'}</span>${esc(r.reason)}
  <div style="margin-top:6px"><button class="btn sm" onclick="actR('${r.id}','${r.target_type}','${r.target_id}',1)">حذف المحتوى</button> <button class="btn sm alt" onclick="actR('${r.id}','','',0)">تجاهل</button></div></div>`).join(''):'<div class="empty">لا توجد بلاغات</div>');
}
async function actR(id,type,tid,del){
  if(del)await sb.from(type==='comment'?'comments':'products').delete().eq('id',tid);
  await sb.from('reports').delete().eq('id',id);toast('تم');go('admin');
}
const _ae=adminExtra;
async function feedbackHtml(){
  const {data:fs=[]}=await sb.from('feedback').select('*,profiles(username)').order('created_at',{ascending:false}).limit(30);
  const K={idea:'💡 فكرة',problem:'🛠️ مشكلة',abuse:'🚫 شيء سيء'};
  return `<h2>اقتراحات المستخدمين (${fs.length})</h2>`+(fs.length?fs.map(f=>`<div class="card in"><span class="tag">${K[f.kind]}</span><b>${esc(f.profiles?.username||'مشجّع')}</b>
  <div style="white-space:pre-wrap">${esc(f.body)}</div><button class="btn sm alt" onclick="doneFb('${f.id}')">تمت المعالجة</button></div>`).join(''):'<div class="empty">لا توجد اقتراحات</div>');
}
async function doneFb(id){await sb.from('feedback').delete().eq('id',id);toast('تم');go('admin')}
async function sendFb(){
  const body=$('#fb').value.trim();
  if(body.length<5)return toast('اكتب رسالة أوضح');
  const {error}=await sb.from('feedback').insert({user_id:S.user.id,kind:$('#fk').value,body});
  if(error)return toast('تعذّر الإرسال');
  $('#fb').value='';toast('شكرًا لك، وصلت رسالتك للإدارة');
}
adminExtra=async function(){return (await statsHtml())+(await reportsHtml())+(await feedbackHtml())+(await _ae())};

/* ---------- دخول تلقائي بعد التسجيل ---------- */
async function signUp(){
  const pw=$('#pw').value;
  if(pw.length<8)return toast('كلمة المرور 8 أحرف على الأقل');
  if(pw!==$('#pw2').value)return toast('كلمتا المرور غير متطابقتين');
  const {data,error}=await sb.auth.signUp({email:$('#em').value.trim(),password:pw,options:{data:{full_name:$('#fn').value.trim(),username:$('#un').value.trim()}}});
  if(error)return toast(/Database error/i.test(error.message)?'اسم المستخدم مستعمل، جرّب اسمًا آخر':'تعذّر إنشاء الحساب: '+error.message);
  if(data.session)return boot();
  toast('تم إنشاء الحساب. سجّل الدخول الآن.');S.mode='login';authView();
}

/* ---------- عدّاد حيّ ومسابقة التوقعات ---------- */
let _t;
function startCd(){
  clearInterval(_t);const e=$('#lcd');if(!e)return;
  const f=()=>{
    const s=Math.floor((new Date(e.dataset.t)-Date.now())/1000);
    if(s<=0){e.textContent='حان موعد المباراة ⚽';clearInterval(_t);return}
    const p=n=>String(n).padStart(2,'0');
    e.textContent=`${Math.floor(s/86400)} يوم : ${p(Math.floor(s%86400/3600))} س : ${p(Math.floor(s%3600/60))} د : ${p(s%60)} ث`;
  };
  f();_t=setInterval(f,1000);
}
async function predHtml(){
  const {data:nm}=await sb.from('matches').select('*').eq('status','upcoming').gte('match_date',new Date().toISOString()).order('match_date').limit(1);
  const m=nm&&nm[0];
  let mine=null;
  if(m&&S.user){const r=await sb.from('predictions').select('*').eq('match_id',m.id).eq('user_id',S.user.id).maybeSingle();mine=r.data}
  const {data:lb=[]}=await sb.from('leaderboard').select('*').order('week_points',{ascending:false}).order('total_points',{ascending:false}).limit(10);
  const box=m?`<div class="card in" style="text-align:center"><div class="meta">تبدأ المباراة بعد</div><div id="lcd" data-t="${m.match_date}" style="font-size:1.35rem;font-weight:700;color:var(--red);margin:6px 0"></div>
  <h3 style="margin:10px 0 4px">توقّع النتيجة</h3>${S.user?`<div style="display:flex;gap:10px;align-items:center;justify-content:center">
  <div>اتحاد عنابة<input id="pa" type="number" min="0" max="20" value="${mine?mine.our_score:''}" style="text-align:center"></div><b>-</b>
  <div>${esc(m.opponent)}<input id="pb" type="number" min="0" max="20" value="${mine?mine.opp_score:''}" style="text-align:center"></div></div>
  <button class="btn" onclick="savePred('${m.id}')">${mine?'تعديل توقعي':'سجّل توقعي'}</button>`:'<div class="meta">سجّل الدخول لتشارك في المسابقة</div>'}
  <div class="meta" style="margin-top:6px">3 نقاط للنتيجة الدقيقة • نقطة لتوقع الفائز أو التعادل</div></div>`:'<div class="empty">لا توجد مباراة قادمة للتوقع</div>';
  const tb=lb.length?`<div class="card" style="overflow-x:auto"><table><tr><th>#</th><th>المشجّع</th><th>هذا الأسبوع</th><th>المجموع</th></tr>${lb.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.username)}</td><td><b>${x.week_points||0}</b></td><td>${x.total_points}</td></tr>`).join('')}</table></div>`:'<div class="empty">لا توجد نتائج بعد، ستظهر اللوحة بعد أول مباراة</div>';
  return `<h2>مسابقة التوقعات</h2>${box}<h2>لوحة الشرف</h2>${tb}`;
}
async function savePred(mid){
  const a=parseInt($('#pa').value),b=parseInt($('#pb').value);
  if(isNaN(a)||isNaN(b)||a<0||b<0||a>20||b>20)return toast('اكتب نتيجة صحيحة');
  const {error}=await sb.from('predictions').upsert({match_id:mid,user_id:S.user.id,our_score:a,opp_score:b},{onConflict:'match_id,user_id'});
  if(error)return toast('انتهى وقت التوقع أو تعذّر الحفظ');
  toast('تم تسجيل توقعك');go('home');
}
const _home=home;
home=async function(){
  const h=(await _home()).replace(/<div class="meta" style="text-align:center">[^<]*<\/div>/,'');
  return h+await predHtml();
};
  
