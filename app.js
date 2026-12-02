const SB_URL='https://cpssmkfnahhpyjdcnnyd.supabase.co';
const SB_KEY='sb_publishable_g2Dsj5qrYQ524VBrlnlMvg_nN5wFm60';
const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>new Date(d).toLocaleDateString('ar-DZ',{year:'numeric',month:'long',day:'numeric'});
const LOGO='<img src="logo.png" alt="" onerror="this.style.display=\'none\'">';
const RX=[['clap','👏'],['heartbreak','💔'],['fist','✊'],['laugh','😂'],['logo','']];
const rxIcon=k=>k==='logo'?'<img src="logo.png" width="20" height="20" alt="" onerror="this.replaceWith(\'🔴\')">':RX.find(r=>r[0]===k)[1];
let S={user:null,p:null,tab:'home',guest:false,mode:'login'};
const staff=()=>['admin','owner'].includes(S.p?.role);
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',3500)}

/* ---------- المصادقة ---------- */
function authView(){
  const su=S.mode==='signup';
  $('#app').innerHTML=`<div class="auth">${LOGO}<h1>Bône Community</h1>
  <p class="meta">تطبيق غير رسمي لجماهير اتحاد عنابة</p>
  ${su?`<input id="fn" placeholder="الاسم الكامل"><input id="un" placeholder="اسم المستخدم">`:''}
  <input id="em" type="email" placeholder="البريد الإلكتروني" dir="ltr">
  <input id="pw" type="password" placeholder="كلمة المرور" dir="ltr">
  ${su?`<input id="pw2" type="password" placeholder="تأكيد كلمة المرور" dir="ltr">`:''}
  <button class="btn" onclick="${su?'signUp()':'signIn()'}">${su?'إنشاء حساب':'تسجيل الدخول'}</button>
  <button class="btn alt" onclick="S.mode='${su?'login':'signup'}';authView()">${su?'لدي حساب':'إنشاء حساب جديد'}</button>
  ${su?'':'<button class="link" onclick="resetPw()">نسيت كلمة المرور؟</button><br>'}
  <button class="link" onclick="S.guest=true;main()">الدخول كزائر</button></div>`;
}
async function signIn(){
  const {error}=await sb.auth.signInWithPassword({email:$('#em').value.trim(),password:$('#pw').value});
  if(error)return toast('تعذّر الدخول: تأكد من البريد وكلمة المرور');
  boot();
}
async function signUp(){
  const pw=$('#pw').value;
  if(pw.length<8)return toast('كلمة المرور 8 أحرف على الأقل');
  if(pw!==$('#pw2').value)return toast('كلمتا المرور غير متطابقتين');
  const {error}=await sb.auth.signUp({email:$('#em').value.trim(),password:pw,options:{data:{full_name:$('#fn').value.trim(),username:$('#un').value.trim()}}});
  if(error)return toast('تعذّر إنشاء الحساب: '+error.message);
  toast('تم إنشاء الحساب. افتح بريدك لتأكيده ثم سجّل الدخول.');S.mode='login';authView();
}
async function resetPw(){
  const e=$('#em').value.trim();if(!e)return toast('اكتب بريدك أولًا');
  await sb.auth.resetPasswordForEmail(e);toast('إذا كان البريد مسجّلًا فستصلك رسالة الاستعادة');
}
async function logout(){await sb.auth.signOut();S={user:null,p:null,tab:'home',guest:false,mode:'login'};authView()}

/* ---------- البيانات ---------- */
async function loadNews(limit){
  const {data:news=[]}=await sb.from('news').select('*').eq('published',true).order('published_at',{ascending:false}).limit(limit);
  if(!news.length)return[];
  const ids=news.map(n=>n.id);
  const {data:cnt=[]}=await sb.from('reaction_counts').select('*').in('news_id',ids);
  let mine=[];
  if(S.user){const r=await sb.from('reactions').select('news_id,type').eq('user_id',S.user.id).in('news_id',ids);mine=r.data||[]}
  return news.map(n=>({...n,counts:Object.fromEntries(cnt.filter(c=>c.news_id===n.id).map(c=>[c.type,c.total])),mine:mine.find(m=>m.news_id===n.id)?.type}));
}
function newsCard(n){
  return `<div class="card">${n.image_url?`<img class="cover" src="${esc(n.image_url)}" alt="">`:''}<div class="in">
  ${n.category?`<span class="tag">${esc(n.category)}</span>`:''}<span class="meta">${fmt(n.published_at)}</span>
  <h3 style="margin:6px 0">${esc(n.title)}</h3>
  <div style="white-space:pre-wrap">${esc(n.body)}</div>
  <div class="rx">${RX.map(([k])=>`<button class="${n.mine===k?'on':''}" onclick="react('${n.id}','${k}','${n.mine||''}')">${rxIcon(k)}<span>${n.counts[k]||''}</span></button>`).join('')}</div>
  </div></div>`;
}
async function react(nid,type,cur){
  if(!S.user)return toast('سجّل الدخول للتفاعل');
  const q=cur===type?sb.from('reactions').delete().eq('news_id',nid).eq('user_id',S.user.id)
    :sb.from('reactions').upsert({news_id:nid,user_id:S.user.id,type});
  const {error}=await q;if(error)return toast('تعذّر التفاعل');
  go(S.tab);
}

/* ---------- الواجهة ---------- */
function main(){
  const tabs=[['home','🏠','الرئيسية'],['news','📰','الأخبار'],['matches','⚽','المباريات'],['store','🛍️','المتجر'],['me','👤','حسابي']];
  if(staff())tabs.push(['admin','⚙️','الإدارة']);
  $('#app').innerHTML=`<header>${LOGO}<span>Bône Community</span></header><main id="v"></main>
  <nav>${tabs.map(t=>`<button id="t-${t[0]}" onclick="go('${t[0]}')"><b>${t[1]}</b>${t[2]}</button>`).join('')}</nav>`;
  go(S.tab);
}
async function go(tab){
  S.tab=tab;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.id==='t-'+tab));
  const v=$('#v');v.innerHTML='<p class="meta" style="text-align:center">جارٍ التحميل…</p>';
  v.innerHTML=await ({home,news:newsView,matches:matchesView,store:storeView,sell:sellView,mine:mineView,me,admin}[tab])();
}
async function home(){
  const {data:an=[]}=await sb.from('announcements').select('*').order('pinned',{ascending:false}).order('published_at',{ascending:false}).limit(3);
  const nw=await loadNews(5);
  const {data:nm}=await sb.from('matches').select('*').eq('status','upcoming').gte('match_date',new Date().toISOString()).order('match_date').limit(1);
  return `<h2>الإعلانات</h2>${an.length?an.map(a=>`<div class="card in ${a.pinned?'pin':''}">${a.pinned?'<span class="tag">مثبّت</span>':''}<b>${esc(a.title)}</b>
   ${a.image_url?`<img class="cover" src="${esc(a.image_url)}" alt="">`:''}<div style="white-space:pre-wrap">${esc(a.body)}</div></div>`).join(''):'<div class="empty">لا توجد إعلانات حالياً</div>'}
  <h2>آخر الأخبار</h2>${nw.length?nw.map(newsCard).join(''):'<div class="empty">لا توجد أخبار حالياً</div>'}
  <h2>المباراة القادمة</h2>${nm?.length?matchCard(nm[0])+`<div class="meta" style="text-align:center">${cd(nm[0].match_date)}</div>`:'<div class="empty">لا توجد مباريات حالياً</div>'}`;
}
async function newsView(){
  const nw=await loadNews(50);
  return `<h2>الأخبار</h2>${nw.length?nw.map(newsCard).join(''):'<div class="empty">لا توجد أخبار حالياً</div>'}`;
}
async function me(){
  if(!S.user)return `<div class="empty">أنت تتصفح كزائر.</div><button class="btn" style="margin-top:12px" onclick="S.guest=false;authView()">تسجيل الدخول / إنشاء حساب</button>`;
  const rl={owner:'المالك',admin:'مدير مساعد',user:'مشجّع'}[S.p?.role]||'مشجّع';
  return `<h2>حسابي</h2><div class="card in"><span class="tag">${rl}</span><div class="meta" dir="ltr" style="text-align:start">${esc(S.user.email)}</div>
  <label>الاسم الكامل<input id="fn" value="${esc(S.p?.full_name)}"></label>
  <label>اسم المستخدم<input id="un" value="${esc(S.p?.username)}"></label>
  <button class="btn" onclick="saveProfile()">حفظ التعديلات</button>
  <button class="btn alt" onclick="logout()">تسجيل الخروج</button></div>`;
}
async function saveProfile(){
  const {error}=await sb.from('profiles').update({full_name:$('#fn').value.trim(),username:$('#un').value.trim()}).eq('id',S.user.id);
  if(error)return toast('تعذّر الحفظ (قد يكون اسم المستخدم مستعملًا)');
  S.p.full_name=$('#fn').value.trim();S.p.username=$('#un').value.trim();toast('تم الحفظ');
}

/* ---------- لوحة الإدارة ---------- */
async function up(file,pre=''){
  if(!file)return null;
  const path=pre+Date.now()+'-'+file.name.replace(/[^\w.]/g,'_');
  const {error}=await sb.storage.from('images').upload(path,file);
  if(error)throw error;
  return sb.storage.from('images').getPublicUrl(path).data.publicUrl;
}
async function admin(){
  if(!staff())return '<div class="empty">غير مسموح</div>';
  const {data:nw=[]}=await sb.from('news').select('id,title,published_at').order('published_at',{ascending:false}).limit(30);
  const {data:an=[]}=await sb.from('announcements').select('id,title').order('published_at',{ascending:false}).limit(30);
  const row=(t,id,tbl)=>`<div class="card in" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>${esc(t)}</span><button class="btn sm" onclick="del('${tbl}','${id}')">حذف</button></div>`;
  return await adminExtra()+`<h2>نشر خبر</h2><div class="card in">
  <input id="nt" placeholder="عنوان الخبر"><input id="nc" placeholder="التصنيف (مثال: الفريق الأول)">
  <textarea id="nb" rows="5" placeholder="نص الخبر"></textarea><label>صورة الخبر<input id="ni" type="file" accept="image/*"></label>
  <button class="btn" onclick="pubNews()">نشر الخبر</button></div>
  <h2>نشر إعلان</h2><div class="card in"><input id="at" placeholder="عنوان الإعلان"><textarea id="ab" rows="3" placeholder="نص الإعلان"></textarea>
  <label><input id="ap" type="checkbox" style="width:auto"> تثبيت الإعلان</label><button class="btn" onclick="pubAnn()">نشر الإعلان</button></div>
  <h2>الأخبار المنشورة</h2>${nw.length?nw.map(n=>row(n.title,n.id,'news')).join(''):'<div class="empty">لا توجد أخبار</div>'}
  <h2>الإعلانات المنشورة</h2>${an.length?an.map(a=>row(a.title,a.id,'announcements')).join(''):'<div class="empty">لا توجد إعلانات</div>'}`;
}
async function pubNews(){
  const title=$('#nt').value.trim(),body=$('#nb').value.trim();
  if(!title||!body)return toast('اكتب العنوان والنص');
  try{const image_url=await up($('#ni').files[0]);
    const {error}=await sb.from('news').insert({title,body,category:$('#nc').value.trim()||null,image_url,author_id:S.user.id});
    if(error)throw error;toast('تم نشر الخبر');go('admin');
  }catch(e){toast('تعذّر النشر: '+(e.message||''))}
}
async function pubAnn(){
  const title=$('#at').value.trim(),body=$('#ab').value.trim();
  if(!title||!body)return toast('اكتب العنوان والنص');
  const {error}=await sb.from('announcements').insert({title,body,pinned:$('#ap').checked,author_id:S.user.id});
  if(error)return toast('تعذّر النشر');toast('تم نشر الإعلان');go('admin');
}
async function del(tbl,id){
  if(!confirm('هل تريد الحذف نهائيًا؟'))return;
  const {error}=await sb.from(tbl).delete().eq('id',id);
  if(error)return toast('تعذّر الحذف');toast('تم الحذف');go(S.tab);
}

/* ---------- البدء ---------- */
async function boot(){
  const {data:{session}}=await sb.auth.getSession();
  if(session){
    S.user=session.user;
    const {data}=await sb.from('profiles').select('*').eq('id',S.user.id).single();
    S.p=data;
    if(S.p?.banned){await sb.auth.signOut();S.user=null;S.p=null;toast('هذا الحساب محظور');return authView()}
    return main();
  }
  S.guest?main():authView();
}
