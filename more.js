/* ---------- التعليقات والمحفوظات والبحث والإحصائيات ---------- */
let BM=new Set(),NW=[],lastC=0;
async function loadBM(){
  if(!S.user){BM=new Set();return}
  const {data=[]}=await sb.from('bookmarks').select('news_id').eq('user_id',S.user.id);
  BM=new Set(data.map(x=>x.news_id));
}
const _go=go;
go=async function(t){
  const k=S.user?.id||'g';
  if(window.__bmU!==k){window.__bmU=k;await loadBM()}
  return _go(t);
};
function newsCard(n){
  const c=n.counts||{},sv=BM.has(n.id);
  return `<div class="card">${n.image_url?`<img class="cover" src="${esc(n.image_url)}" alt="">`:''}<div class="in">
  ${n.category?`<span class="tag">${esc(n.category)}</span>`:''}<span class="meta">${fmt(n.published_at)}</span>
  <h3 style="margin:6px 0">${esc(n.title)}</h3><div style="white-space:pre-wrap">${esc(n.body)}</div>
  <div class="rx">${RX.map(([k])=>`<button class="${n.mine===k?'on':''}" onclick="react('${n.id}','${k}','${n.mine||''}')">${rxIcon(k)}<span>${c[k]||''}</span></button>`).join('')}</div>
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
  return h+`<h2>المحفوظات</h2>${ns.length?ns.map(n=>newsCard({...n,counts:{}})).join(''):'<div class="empty">لا توجد أخبار محفوظة</div>'}`;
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
adminExtra=async function(){return (await statsHtml())+(await reportsHtml())+(await _ae())};
