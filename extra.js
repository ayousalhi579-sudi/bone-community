/* ---------- المباريات ---------- */
const D=d=>new Date(d).toLocaleString('ar-DZ',{dateStyle:'medium',timeStyle:'short'});
const dz=n=>Number(n).toLocaleString('ar-DZ')+' دج';
function cd(d){const m=Math.floor((new Date(d)-Date.now())/60000);if(m<=0)return 'حان موعد المباراة';return 'تبدأ بعد '+Math.floor(m/1440)+' يوم و'+Math.floor(m%1440/60)+' ساعة'}
function matchCard(m){
  return `<div class="card in"><b>اتحاد عنابة ${m.status==='finished'?m.our_score+' - '+m.opp_score:'ضد'} ${esc(m.opponent)}</b>
  <div class="meta">${D(m.match_date)}${m.venue?' • '+esc(m.venue):''}${m.competition?' • '+esc(m.competition):''}${m.round?' • '+esc(m.round):''}</div>${m.details?`<div>${esc(m.details)}</div>`:''}</div>`;
}
async function matchesView(){
  const {data:ms=[]}=await sb.from('matches').select('*').order('match_date');
  const {data:st=[]}=await sb.from('standings').select('*').order('points',{ascending:false}).order('goal_diff',{ascending:false});
  const up=ms.filter(m=>m.status==='upcoming'),fin=ms.filter(m=>m.status==='finished').reverse();
  return `<h2>المباريات القادمة</h2>${up.length?up.map(matchCard).join(''):'<div class="empty">لا توجد مباريات قادمة حالياً</div>'}
  <h2>المباريات السابقة</h2>${fin.length?fin.map(matchCard).join(''):'<div class="empty">لا توجد نتائج حالياً</div>'}
  <h2>ترتيب البطولة</h2>${st.length?`<div class="card" style="overflow-x:auto"><table><tr><th>#</th><th>الفريق</th><th>لعب</th><th>ف</th><th>ت</th><th>خ</th><th>فارق</th><th>نقاط</th></tr>
  ${st.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t.team_name)}</td><td>${t.played}</td><td>${t.wins}</td><td>${t.draws}</td><td>${t.losses}</td><td>${t.goal_diff}</td><td><b>${t.points}</b></td></tr>`).join('')}</table></div>`:'<div class="empty">لا توجد بيانات ترتيب حالياً</div>'}`;
}

/* ---------- المتجر ---------- */
function prodCard(p){
  let n=(p.contact||'').replace(/\D/g,'');if(n.startsWith('0'))n='213'+n.slice(1);
  const im=p.images||[];
  return `<div class="card">${im[0]?`<img class="cover" src="${esc(im[0])}" alt="">`:''}
  ${im.length>1?`<div style="display:flex;gap:4px;padding:4px">${im.slice(1).map(u=>`<img src="${esc(u)}" alt="" style="width:23%;height:60px;object-fit:cover;border-radius:6px">`).join('')}</div>`:''}
  <div class="in"><h3 style="margin:0">${esc(p.name)}</h3><div style="color:var(--red);font-weight:700">${dz(p.price_dzd)}</div>
  <div style="white-space:pre-wrap">${esc(p.description)}</div>
  <div class="meta">${p.sizes?'المقاسات: '+esc(p.sizes)+' • ':''}المتوفر: ${p.quantity}</div>
  ${p.status==='approved'?`<a class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="https://wa.me/${n}" target="_blank" rel="noopener">تواصل مع البائع (واتساب)</a>
  <button class="link" onclick="report('product','${p.id}')">إبلاغ عن المنتج</button>`:''}</div></div>`;
}
async function storeView(){
  const {data:ps=[]}=await sb.from('products').select('*').eq('status','approved').order('created_at',{ascending:false});
  return `<h2>المتجر</h2><p class="meta">التطبيق وسيط للإعلان فقط، والاتفاق والدفع بين البائع والمشتري، ولا يتحمل التطبيق مسؤولية الصفقات.</p>
  <button class="btn" onclick="go('sell')">+ أضف منتجك</button>${S.user?'<button class="btn alt" onclick="go(\'mine\')">منتجاتي</button>':''}
  <div style="margin-top:12px">${ps.length?ps.map(prodCard).join(''):'<div class="empty">لا توجد منتجات حالياً</div>'}</div>`;
}
async function sellView(){
  if(!S.user)return `<div class="empty">سجّل الدخول لإضافة منتج.</div><button class="btn" style="margin-top:12px" onclick="S.guest=false;authView()">تسجيل الدخول</button>`;
  return `<h2>أضف منتجك</h2><div class="card in"><input id="pn" placeholder="اسم المنتج"><textarea id="pd" rows="4" placeholder="المواصفات"></textarea>
  <input id="pp" type="number" placeholder="السعر بالدينار الجزائري"><input id="ps" placeholder="المقاسات (اختياري) مثال: S, M, L">
  <input id="pq" type="number" placeholder="الكمية المتوفرة"><input id="pc" type="tel" placeholder="رقم الهاتف / واتساب" dir="ltr">
  <label>الصور (حتى 4)<input id="pi" type="file" accept="image/*" multiple></label>
  <button class="btn" onclick="sendProduct()">إرسال للمراجعة</button><p class="meta">لن يظهر منتجك قبل موافقة المدير.</p></div>`;
}
async function sendProduct(){
  const name=$('#pn').value.trim(),price=parseInt($('#pp').value),contact=$('#pc').value.trim(),files=[...$('#pi').files].slice(0,4);
  if(!name||!(price>0)||!contact)return toast('اكتب الاسم والسعر ورقم التواصل');
  if(!files.length)return toast('أضف صورة واحدة على الأقل');
  try{const images=[];for(const f of files)images.push(await up(f,'products/'));
    const {error}=await sb.from('products').insert({seller_id:S.user.id,name,description:$('#pd').value.trim(),price_dzd:price,sizes:$('#ps').value.trim()||null,quantity:parseInt($('#pq').value)||1,contact,images});
    if(error)throw error;toast('أُرسل للمراجعة');go('mine');
  }catch(e){toast('تعذّر الإرسال: '+(e.message||''))}
}
async function mineView(){
  if(!S.user)return await sellView();
  const {data:ps=[]}=await sb.from('products').select('*').eq('seller_id',S.user.id).order('created_at',{ascending:false});
  const L={pending:'قيد المراجعة',approved:'مقبول',rejected:'مرفوض'};
  return `<h2>منتجاتي</h2>${ps.length?ps.map(p=>`<div class="card in"><span class="tag">${L[p.status]}</span><b>${esc(p.name)}</b> — ${dz(p.price_dzd)}
  <button class="btn sm" style="margin-inline-start:8px" onclick="del('products','${p.id}')">حذف</button></div>`).join(''):'<div class="empty">لا توجد منتجات</div>'}`;
}
async function report(type,id){
  if(!S.user)return toast('سجّل الدخول للإبلاغ');
  const reason=prompt('سبب البلاغ؟');if(!reason)return;
  const {error}=await sb.from('reports').insert({reporter_id:S.user.id,target_type:type,target_id:id,reason});
  toast(error?'تعذّر الإرسال':'تم إرسال البلاغ');
}

/* ---------- إدارة المباريات والمتجر ---------- */
async function adminExtra(){
  const {data:pp=[]}=await sb.from('products').select('*').eq('status','pending').order('created_at');
  const {data:ms=[]}=await sb.from('matches').select('id,opponent,match_date').order('match_date',{ascending:false}).limit(30);
  const {data:st=[]}=await sb.from('standings').select('id,team_name,points').order('points',{ascending:false});
  const row=(t,id,tbl)=>`<div class="card in" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>${esc(t)}</span><button class="btn sm" onclick="del('${tbl}','${id}')">حذف</button></div>`;
  return `<h2>مراجعة المنتجات (${pp.length})</h2>${pp.length?pp.map(p=>prodCard(p)+`<div style="display:flex;gap:8px;margin:-4px 0 12px"><button class="btn sm" onclick="setStatus('${p.id}','approved')">موافقة</button><button class="btn sm alt" onclick="setStatus('${p.id}','rejected')">رفض</button></div>`).join(''):'<div class="empty">لا توجد منتجات بانتظار المراجعة</div>'}
  <h2>إضافة مباراة / نتيجة</h2><div class="card in"><input id="mo" placeholder="اسم المنافس"><input id="md" type="datetime-local">
  <input id="mv" placeholder="الملعب"><input id="mc" placeholder="البطولة"><input id="mr" placeholder="الجولة">
  <select id="ms"><option value="upcoming">قادمة</option><option value="finished">منتهية (أدخل النتيجة)</option></select>
  <input id="ma" type="number" placeholder="أهداف اتحاد عنابة"><input id="mb" type="number" placeholder="أهداف المنافس">
  <button class="btn" onclick="pubMatch()">حفظ المباراة</button></div>
  <h2>تحديث الترتيب</h2><div class="card in"><input id="sn" placeholder="اسم الفريق"><input id="sp" type="number" placeholder="لعب"><input id="sw" type="number" placeholder="فوز">
  <input id="sd" type="number" placeholder="تعادل"><input id="sl" type="number" placeholder="خسارة"><input id="sg" type="number" placeholder="فارق الأهداف"><input id="spt" type="number" placeholder="النقاط">
  <button class="btn" onclick="pubStand()">حفظ الفريق (يحدّث إن وُجد)</button></div>
  <h2>المباريات</h2>${ms.length?ms.map(m=>row(m.opponent+' — '+fmt(m.match_date),m.id,'matches')).join(''):'<div class="empty">لا توجد مباريات</div>'}
  <h2>فرق الترتيب</h2>${st.length?st.map(t=>row(t.team_name+' ('+t.points+')',t.id,'standings')).join(''):'<div class="empty">لا توجد فرق</div>'}`;
}
async function setStatus(id,status){
  const {error}=await sb.from('products').update({status}).eq('id',id);
  if(error)return toast('تعذّر التحديث');toast(status==='approved'?'تمت الموافقة':'تم الرفض');go('admin');
}
async function pubMatch(){
  const opponent=$('#mo').value.trim(),dt=$('#md').value;
  if(!opponent||!dt)return toast('اكتب المنافس والتاريخ');
  const fin=$('#ms').value==='finished';
  const o={opponent,match_date:new Date(dt).toISOString(),venue:$('#mv').value.trim()||null,competition:$('#mc').value.trim()||null,round:$('#mr').value.trim()||null,status:fin?'finished':'upcoming'};
  if(fin){const a=parseInt($('#ma').value),b=parseInt($('#mb').value);if(isNaN(a)||isNaN(b))return toast('اكتب النتيجة');o.our_score=a;o.opp_score=b}
  const {error}=await sb.from('matches').insert(o);
  if(error)return toast('تعذّر الحفظ');toast('تم الحفظ');go('admin');
}
async function pubStand(){
  const team_name=$('#sn').value.trim();if(!team_name)return toast('اكتب اسم الفريق');
  const n=id=>parseInt($(id).value)||0;
  const {error}=await sb.from('standings').upsert({team_name,played:n('#sp'),wins:n('#sw'),draws:n('#sd'),losses:n('#sl'),goal_diff:n('#sg'),points:n('#spt')},{onConflict:'competition,team_name'});
  if(error)return toast('تعذّر الحفظ');toast('تم الحفظ');go('admin');
}

