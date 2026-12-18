/* ============ SORIACO — CRM System ============ */

/* ---------- Auth ---------- */
function hash(str){ let h=0; for(let i=0;i<str.length;i++){ h=(h<<5)-h+str.charCodeAt(i); h|=0; } return 'h'+Math.abs(h); }
function getCreds(){
  let c = store.get('creds', null);
  if(!c){ c = { user:'admin', pass: hash('soriaco2025') }; store.set('creds', c); }
  return c;
}
function isLoggedIn(){ return sessionStorage.getItem('soriaco_admin') === '1'; }
function requireAuth(){ if(!isLoggedIn()){ location.href = 'admin-login.html'; return false; } return true; }

function initLogin(){
  const form = document.getElementById('loginForm');
  if(!form) return;
  if(isLoggedIn()){ location.href = 'admin.html'; return; }
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const creds = getCreds();
    const u = form.username.value.trim(), p = form.password.value;
    if(u === creds.user && hash(p) === creds.pass){
      sessionStorage.setItem('soriaco_admin','1');
      toast('👋 مرحبًا بك في لوحة تحكم SORIACO');
      setTimeout(()=> location.href = 'admin.html', 600);
    } else {
      document.getElementById('loginError').style.display = 'block';
    }
  });
}

/* ---------- Admin shell ---------- */
const STATUS = {
  new:{label:'جديد', cls:'st-new'},
  processing:{label:'قيد المعالجة', cls:'st-processing'},
  shipped:{label:'تم الشحن', cls:'st-shipped'},
  delivered:{label:'تم التوصيل', cls:'st-delivered'},
  cancelled:{label:'ملغي', cls:'st-cancelled'},
};

function adminShell(active){
  const orders = getOrders();
  const newCount = orders.filter(o=>o.status==='new').length;
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="admin-shell">
      <aside class="admin-side">
        <a class="logo" href="index.html">${logoSVG()}<span><b style="color:#29B6D8">SORI</b><span style="color:#2FBF71">ACO</span></span></a>
        <nav>
          <a href="admin.html" class="${active==='dash'?'active':''}">📊 لوحة المعلومات</a>
          <a href="admin.html#orders" class="${active==='orders'?'active':''}">🧾 الطلبات ${newCount?`<span class="badge">${newCount}</span>`:''}</a>
          <a href="admin.html#customers" class="${active==='customers'?'active':''}">👥 العملاء</a>
          <a href="admin.html#products" class="${active==='products'?'active':''}">📦 المنتجات</a>
          <a href="admin.html#messages" class="${active==='messages'?'active':''}">✉️ الرسائل</a>
          <a href="admin.html#settings" class="${active==='settings'?'active':''}">⚙️ الإعدادات</a>
          <a href="index.html">🏠 عرض المتجر</a>
          <a href="#" id="logoutBtn">🚪 تسجيل الخروج</a>
        </nav>
      </aside>
      <main class="admin-main" id="adminMain"></main>
    </div>`);
  document.getElementById('logoutBtn').addEventListener('click', e=>{
    e.preventDefault();
    sessionStorage.removeItem('soriaco_admin');
    location.href = 'admin-login.html';
  });
}

function showSection(name){
  document.querySelectorAll('.admin-section').forEach(s=>s.style.display='none');
  const el = document.getElementById('sec-'+name);
  if(el) el.style.display='block';
  document.querySelectorAll('.admin-side nav a').forEach(a=>{
    a.classList.toggle('active', a.getAttribute('href') === 'admin.html#'+name || (name==='dash' && a.getAttribute('href')==='admin.html'));
  });
}

/* ---------- Dashboard ---------- */
function renderDashboard(){
  const orders = getOrders();
  const products = getProducts();
  const revenue = orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+o.total,0);
  const customers = new Set(orders.map(o=>o.phone)).size;
  const lowStock = products.filter(p=>p.stock<=5).length;
  const main = document.getElementById('adminMain');
  main.innerHTML = `
    <div class="admin-top"><h1>📊 لوحة المعلومات</h1><span style="color:var(--muted)">${new Date().toLocaleDateString('ar-SY',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</span></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="ic">💰</div><b>${money(revenue)}</b><span>إجمالي المبيعات</span></div>
      <div class="stat-card"><div class="ic">🧾</div><b>${orders.length}</b><span>عدد الطلبات</span></div>
      <div class="stat-card"><div class="ic">👥</div><b>${customers}</b><span>عدد العملاء</span></div>
      <div class="stat-card"><div class="ic">📦</div><b>${products.length}</b><span>المنتجات ${lowStock?`• <span style="color:#E4572E;font-weight:700">${lowStock} منخفضة المخزون</span>`:''}</span></div>
    </div>
    <div class="panel"><h3>📈 مبيعات آخر 7 أيام</h3><div class="chart-wrap"><div class="chart" id="salesChart"></div></div></div>
    <div class="panel"><h3>🕐 أحدث الطلبات</h3>
      <table class="tbl"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>المدينة</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
      <tbody>${orders.slice(0,5).map(o=>`<tr><td><b>${o.id}</b></td><td>${o.customer}</td><td>${o.city}</td><td>${money(o.total)}</td><td><span class="status ${STATUS[o.status].cls}">${STATUS[o.status].label}</span></td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center;color:var(--muted)">لا توجد طلبات بعد</td></tr>'}</tbody></table>
    </div>`;
  // chart
  const days = [...Array(7)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i)); return d.toISOString().slice(0,10); });
  const vals = days.map(d=> orders.filter(o=>o.date===d && o.status!=='cancelled').reduce((s,o)=>s+o.total,0));
  const max = Math.max(...vals, 1);
  document.getElementById('salesChart').innerHTML = vals.map((v,i)=>
    `<div class="bar" style="height:${Math.max(4, v/max*100)}%" title="${money(v)}"><span>${days[i].slice(5)}</span></div>`).join('');
}

/* ---------- Orders ---------- */
function renderOrders(){
  const orders = getOrders();
  const main = document.getElementById('adminMain');
  main.innerHTML = `
    <div class="admin-top"><h1>🧾 إدارة الطلبات</h1>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap">
        <select id="orderFilter" style="padding:.55rem 1rem;border:2px solid var(--line);border-radius:12px;background:#fff;font-weight:600">
          <option value="all">كل الحالات</option>
          ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}
        </select>
        <button class="btn btn-ghost btn-sm" id="exportBtn">⬇️ تصدير CSV</button>
      </div>
    </div>
    <div class="panel"><table class="tbl"><thead><tr><th>رقم الطلب</th><th>التاريخ</th><th>العميل</th><th>الهاتف</th><th>المدينة</th><th>الإجمالي</th><th>الدفع</th><th>الحالة</th><th>إجراءات</th></tr></thead>
    <tbody id="ordersBody"></tbody></table></div>
    <div class="panel" id="orderDetail" style="display:none"></div>`;
  function draw(filter='all'){
    const list = orders.filter(o=>filter==='all'||o.status===filter);
    document.getElementById('ordersBody').innerHTML = list.map(o=>`<tr>
      <td><b>${o.id}</b></td><td>${o.date}</td><td>${o.customer}</td><td dir="ltr">${o.phone}</td><td>${o.city}</td>
      <td><b>${money(o.total)}</b></td><td>${o.pay==='card'?'💳 بطاقة':'💵 نقدي'}</td>
      <td><span class="status ${STATUS[o.status].cls}">${STATUS[o.status].label}</span></td>
      <td><button class="mini-btn" data-view="${o.id}">عرض</button> <button class="mini-btn danger" data-del="${o.id}">حذف</button></td>
    </tr>`).join('') || '<tr><td colspan="9" style="text-align:center;color:var(--muted)">لا توجد طلبات</td></tr>';
  }
  draw();
  document.getElementById('orderFilter').addEventListener('change', e=>draw(e.target.value));
  document.getElementById('ordersBody').addEventListener('click', e=>{
    const view = e.target.closest('[data-view]'), del = e.target.closest('[data-del]');
    if(view){
      const o = getOrders().find(x=>x.id===view.dataset.view);
      const box = document.getElementById('orderDetail');
      box.style.display='block';
      box.innerHTML = `<h3>🧾 تفاصيل الطلب ${o.id}</h3>
        <p style="color:var(--ink-soft);margin-bottom:1rem">${o.customer} • ${o.phone} • ${o.city}${o.address?' • '+o.address:''}</p>
        <table class="tbl"><thead><tr><th>المنتج</th><th>المقاس</th><th>الكمية</th><th>السعر</th></tr></thead>
        <tbody>${o.items.map(i=>`<tr><td>${i.name}</td><td>${i.size}</td><td>${i.qty}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}</tbody></table>
        <div style="display:flex;gap:.7rem;align-items:center;margin-top:1.2rem;flex-wrap:wrap">
          <b>تغيير الحالة:</b>
          <select id="statusSel" style="padding:.5rem 1rem;border:2px solid var(--line);border-radius:10px;background:#fff;font-weight:600">
            ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${o.status===k?'selected':''}>${v.label}</option>`).join('')}
          </select>
          <button class="btn btn-green btn-sm" id="saveStatus">حفظ</button>
          <span style="margin-inline-start:auto;font-weight:900;font-size:1.2rem;color:var(--green-dark)">الإجمالي: ${money(o.total)}</span>
        </div>`;
      document.getElementById('saveStatus').addEventListener('click', ()=>{
        const all = getOrders(); const t = all.find(x=>x.id===o.id);
        t.status = document.getElementById('statusSel').value;
        saveOrders(all); toast('✅ تم تحديث حالة الطلب'); draw(document.getElementById('orderFilter').value);
      });
      box.scrollIntoView({behavior:'smooth'});
    }
    if(del){
      if(confirm('هل أنت متأكد من حذف هذا الطلب؟')){
        saveOrders(getOrders().filter(x=>x.id!==del.dataset.del));
        toast('🗑️ تم حذف الطلب'); renderOrders();
      }
    }
  });
  document.getElementById('exportBtn').addEventListener('click', ()=>{
    const rows = [['رقم الطلب','التاريخ','العميل','الهاتف','المدينة','الإجمالي','الحالة']];
    getOrders().forEach(o=>rows.push([o.id,o.date,o.customer,o.phone,o.city,o.total,STATUS[o.status].label]));
    const csv = rows.map(r=>r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));
    a.download = 'soriaco-orders.csv'; a.click();
    toast('⬇️ تم تصدير الطلبات');
  });
}

/* ---------- Customers ---------- */
function renderCustomers(){
  const orders = getOrders();
  const map = {};
  orders.forEach(o=>{
    if(!map[o.phone]) map[o.phone] = {name:o.customer, phone:o.phone, city:o.city, count:0, spent:0};
    map[o.phone].count++; map[o.phone].spent += o.total;
  });
  const list = Object.values(map).sort((a,b)=>b.spent-a.spent);
  document.getElementById('adminMain').innerHTML = `
    <div class="admin-top"><h1>👥 العملاء</h1><span style="color:var(--muted)">${list.length} عميل</span></div>
    <div class="panel"><table class="tbl"><thead><tr><th>العميل</th><th>الهاتف</th><th>المدينة</th><th>عدد الطلبات</th><th>إجمالي المشتريات</th></tr></thead>
    <tbody>${list.map(c=>`<tr><td><b>${c.name}</b></td><td dir="ltr">${c.phone}</td><td>${c.city}</td><td>${c.count}</td><td><b style="color:var(--green-dark)">${money(c.spent)}</b></td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center;color:var(--muted)">لا يوجد عملاء بعد</td></tr>'}</tbody></table></div>`;
}

/* ---------- Products CRUD ---------- */
function renderProducts(){
  const products = getProducts();
  document.getElementById('adminMain').innerHTML = `
    <div class="admin-top"><h1>📦 إدارة المنتجات</h1><button class="btn btn-primary btn-sm" id="addProductBtn">➕ إضافة منتج</button></div>
    <div class="panel"><table class="tbl"><thead><tr><th>الصورة</th><th>المنتج</th><th>الفئة</th><th>السعر</th><th>المخزون</th><th>التقييم</th><th>إجراءات</th></tr></thead>
    <tbody>${products.map(p=>`<tr>
      <td><img src="${p.img}" style="width:52px;height:52px;object-fit:cover;border-radius:10px"></td>
      <td><b>${p.name}</b></td><td>${catName(p.cat)}</td><td>${money(p.price)}</td>
      <td><span style="color:${p.stock<=5?'#E4572E':'var(--green-dark)'};font-weight:700">${p.stock}</span></td>
      <td>⭐ ${p.rating}</td>
      <td><button class="mini-btn" data-edit="${p.id}">تعديل</button> <button class="mini-btn danger" data-del="${p.id}">حذف</button></td>
    </tr>`).join('')}</tbody></table></div>
    <div class="panel" id="productForm" style="display:none"></div>`;
  document.getElementById('addProductBtn').addEventListener('click', ()=> openProductForm(null));
  document.getElementById('adminMain').addEventListener('click', e=>{
    const edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
    if(edit) openProductForm(+edit.dataset.edit);
    if(del && confirm('حذف هذا المنتج نهائيًا؟')){
      saveProducts(getProducts().filter(p=>p.id!==+del.dataset.del));
      toast('🗑️ تم حذف المنتج'); renderProducts();
    }
  });
}
function openProductForm(id){
  const p = id ? getProducts().find(x=>x.id===id) : {name:'',cat:'hoodies',price:30,oldPrice:'',stock:20,rating:4.5,reviews:0,colors:['#29B6D8'],sizes:['M','L'],img:'assets/img/hoodie-cyan.jpg',desc:'',badge:''};
  const box = document.getElementById('productForm');
  box.style.display='block';
  box.innerHTML = `<h3>${id?'✏️ تعديل منتج':'➕ منتج جديد'}</h3>
    <form id="pf" class="form-grid" style="margin-top:1rem">
      <div class="field full"><label>اسم المنتج</label><input name="name" required value="${p.name}"></div>
      <div class="field"><label>الفئة</label><select name="cat">${CATEGORIES.map(c=>`<option value="${c.id}" ${p.cat===c.id?'selected':''}>${c.name}</option>`).join('')}</select></div>
      <div class="field"><label>السعر ($)</label><input name="price" type="number" min="1" required value="${p.price}"></div>
      <div class="field"><label>السعر قبل الخصم ($)</label><input name="oldPrice" type="number" min="0" value="${p.oldPrice||''}"></div>
      <div class="field"><label>المخزون</label><input name="stock" type="number" min="0" required value="${p.stock}"></div>
      <div class="field"><label>شارة (اختياري)</label><input name="badge" value="${p.badge||''}"></div>
      <div class="field"><label>رابط الصورة</label><input name="img" value="${p.img}"></div>
      <div class="field"><label>المقاسات (افصل بفاصلة)</label><input name="sizes" value="${p.sizes.join(', ')}"></div>
      <div class="field full"><label>الوصف</label><textarea name="desc" rows="3">${p.desc}</textarea></div>
      <div class="field full" style="display:flex;gap:.7rem">
        <button type="submit" class="btn btn-green">💾 حفظ المنتج</button>
        <button type="button" class="btn btn-ghost" id="cancelPf">إلغاء</button>
      </div>
    </form>`;
  document.getElementById('cancelPf').addEventListener('click', ()=> box.style.display='none');
  document.getElementById('pf').addEventListener('submit', e=>{
    e.preventDefault();
    const f = e.target;
    const list = getProducts();
    const data = {
      name:f.name.value.trim(), cat:f.cat.value, price:+f.price.value,
      oldPrice: f.oldPrice.value ? +f.oldPrice.value : null,
      stock:+f.stock.value, badge:f.badge.value.trim()||null,
      img:f.img.value.trim(), sizes:f.sizes.value.split(',').map(s=>s.trim()).filter(Boolean),
      desc:f.desc.value.trim()
    };
    if(id){ Object.assign(list.find(x=>x.id===id), data); }
    else { list.push({ id: Date.now(), rating:4.5, reviews:0, colors:['#29B6D8','#1E8E4E'], ...data }); }
    saveProducts(list);
    toast('✅ تم حفظ المنتج بنجاح');
    renderProducts();
  });
  box.scrollIntoView({behavior:'smooth'});
}

/* ---------- Messages ---------- */
function renderMessages(){
  const msgs = getMessages().slice().reverse();
  document.getElementById('adminMain').innerHTML = `
    <div class="admin-top"><h1>✉️ رسائل العملاء</h1><span style="color:var(--muted)">${msgs.length} رسالة</span></div>
    ${msgs.map(m=>`<div class="panel" style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem">
        <b>${m.name} <span style="color:var(--muted);font-weight:500;font-size:.85rem">(${m.email})</span></b>
        <span style="color:var(--muted);font-size:.85rem">${m.date}</span>
      </div>
      <div style="color:var(--cyan-dark);font-weight:700;margin:.3rem 0">${m.subject}</div>
      <p style="color:var(--ink-soft)">${m.body}</p>
      <div style="margin-top:.8rem;display:flex;gap:.6rem">
        <a class="mini-btn green" href="mailto:${m.email}">↩️ رد بالبريد</a>
        <button class="mini-btn danger" data-delmsg="${m.id}">حذف</button>
      </div>
    </div>`).join('') || '<div class="panel" style="text-align:center;color:var(--muted)">لا توجد رسائل</div>'}
  `;
  const am2 = document.getElementById('adminMain');
  if(am2._mb) return; am2._mb = true;
  am2.addEventListener('click', e=>{
    const del = e.target.closest('[data-delmsg]');
    if(del){ saveMessages(getMessages().filter(m=>m.id!==+del.dataset.delmsg)); toast('🗑️ تم حذف الرسالة'); renderMessages(); }
  });
}

/* ---------- Settings ---------- */
function renderSettings(){
  document.getElementById('adminMain').innerHTML = `
    <div class="admin-top"><h1>⚙️ الإعدادات</h1></div>
    <div class="panel" style="max-width:520px"><h3>🔑 تغيير كلمة المرور</h3>
      <form id="passForm" class="form-grid" style="margin-top:1rem">
        <div class="field full"><label>كلمة المرور الحالية</label><input type="password" name="cur" required></div>
        <div class="field full"><label>كلمة المرور الجديدة</label><input type="password" name="new" required minlength="6"></div>
        <div class="field full"><button class="btn btn-primary btn-block">حفظ كلمة المرور</button></div>
      </form>
      <p id="passMsg" style="margin-top:.8rem;font-weight:700"></p>
    </div>
    <div class="panel" style="max-width:520px"><h3>🗄️ البيانات</h3>
      <p style="color:var(--muted);margin-bottom:1rem">إعادة تعيين جميع البيانات (المنتجات والطلبات والرسائل) إلى الوضع الافتراضي.</p>
      <button class="btn btn-ghost" id="resetData">↺ إعادة تعيين البيانات</button>
    </div>`;
  document.getElementById('passForm').addEventListener('submit', e=>{
    e.preventDefault();
    const creds = getCreds();
    const msg = document.getElementById('passMsg');
    if(hash(e.target.cur.value) !== creds.pass){ msg.textContent='❌ كلمة المرور الحالية غير صحيحة'; msg.style.color='#C73E1D'; return; }
    creds.pass = hash(e.target.new.value); store.set('creds', creds);
    msg.textContent='✅ تم تغيير كلمة المرور بنجاح'; msg.style.color='var(--green-dark)';
    e.target.reset();
  });
  document.getElementById('resetData').addEventListener('click', ()=>{
    if(confirm('سيتم حذف كل التعديلات! هل أنت متأكد؟')){
      ['products','orders','messages','cart','newsletter'].forEach(k=>localStorage.removeItem('soriaco_'+k));
      toast('↺ تمت إعادة تعيين البيانات'); setTimeout(()=>location.reload(), 800);
    }
  });
}

/* ---------- Admin router ---------- */
function initAdmin(){
  if(!requireAuth()) return;
  adminShell('dash');
  const render = { dash:renderDashboard, orders:renderOrders, customers:renderCustomers, products:renderProducts, messages:renderMessages, settings:renderSettings };
  function route(){
    const h = location.hash.replace('#','');
    const name = render[h] ? h : 'dash';
    render[name]();
    document.querySelectorAll('.admin-side nav a').forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='admin.html#'+name || (name==='dash'&&a.getAttribute('href')==='admin.html')));
  }
  window.addEventListener('hashchange', route);
  route();
}
