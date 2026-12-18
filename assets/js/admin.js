/* ============ SORIACO — CRM / wholesale requests ============ */
function hash(str){ let h=0; for(let i=0;i<str.length;i++){h=(h<<5)-h+str.charCodeAt(i);h|=0;} return 'h'+Math.abs(h); }
function getCreds(){
  let credentials=store.get('creds',null);
  if(!credentials){credentials={user:'admin',pass:hash('soriaco2025')};store.set('creds',credentials);}
  return credentials;
}
function isLoggedIn(){return sessionStorage.getItem('soriaco_admin')==='1';}
function requireAuth(){if(!isLoggedIn()){location.href='admin-login.html';return false;}return true;}

function initLogin(){
  const form=document.getElementById('loginForm');if(!form)return;
  if(isLoggedIn()){location.href='admin.html';return;}
  form.addEventListener('submit',event=>{
    event.preventDefault();const credentials=getCreds();
    if(form.username.value.trim()===credentials.user && hash(form.password.value)===credentials.pass){
      sessionStorage.setItem('soriaco_admin','1');location.href='admin.html';
    }else{document.getElementById('loginError').style.display='block';}
  });
}

const STATUS={
  new:{label:'استفسار جديد',cls:'st-new'},
  processing:{label:'قيد التواصل',cls:'st-processing'},
  shipped:{label:'أُرسل عرض السعر',cls:'st-shipped'},
  delivered:{label:'تمت المتابعة',cls:'st-delivered'},
  cancelled:{label:'مغلق',cls:'st-cancelled'},
};
function orderStatus(order){return STATUS[order.status]||STATUS.new;}
function adminShell(){
  document.body.insertAdjacentHTML('afterbegin',`<div class="admin-shell">
    <aside class="admin-side">
      <a class="logo" href="index.html">${logoSVG()}<span class="logo-word"><span><b style="color:#29B6D8">SORI</b><strong style="color:#2FBF71">ACO</strong></span><small>نظام سورياكو</small></span></a>
      <nav>
        <a href="admin.html">📊 نظرة عامة</a>
        <a href="admin.html#orders">🧾 طلبات الأسعار <span class="badge" id="newOrderCount">0</span></a>
        <a href="admin.html#customers">👥 العملاء والمتاجر</a>
        <a href="admin.html#products">📦 المنتجات</a>
        <a href="admin.html#messages">✉️ الرسائل</a>
        <a href="admin.html#settings">⚙️ الإعدادات</a>
        <a href="index.html">🏠 عرض المتجر</a>
        <a href="#" id="logoutBtn">🚪 تسجيل الخروج</a>
      </nav>
    </aside>
    <main class="admin-main" id="adminMain"></main>
  </div>`);
  const count=getOrders().filter(order=>order.status==='new').length;
  const badge=document.getElementById('newOrderCount');if(count)badge.textContent=count;else badge.remove();
  document.getElementById('logoutBtn').addEventListener('click',event=>{
    event.preventDefault();sessionStorage.removeItem('soriaco_admin');location.href='admin-login.html';
  });
}

function renderDashboard(){
  const orders=getOrders(), products=getProducts();
  const newOrders=orders.filter(order=>order.status==='new').length;
  const customers=new Set(orders.map(order=>order.phone).filter(Boolean)).size;
  const lowStock=products.filter(product=>product.stock!==null && product.stock!==undefined && Number(product.stock)<=5).length;
  const main=document.getElementById('adminMain');
  main.innerHTML=`
    <div class="admin-top"><h1>📊 نظرة عامة</h1><span style="color:var(--muted)">${new Date().toLocaleDateString('ar-SY',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</span></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="ic">🧾</div><b>${orders.length}</b><span>طلبات عروض الأسعار</span></div>
      <div class="stat-card"><div class="ic">🔔</div><b>${newOrders}</b><span>طلبات جديدة تحتاج متابعة</span></div>
      <div class="stat-card"><div class="ic">👥</div><b>${customers}</b><span>عملاء ومتاجر مسجلة</span></div>
      <div class="stat-card"><div class="ic">📦</div><b>${products.length}</b><span>صنف في الكتالوج${lowStock?` · ${lowStock} منخفض المخزون`:''}</span></div>
    </div>
    <div class="panel"><h3>📈 طلبات الاستفسار خلال آخر 7 أيام</h3><div class="chart-wrap"><div class="chart" id="requestChart"></div></div></div>
    <div class="panel"><h3>🕐 أحدث الاستفسارات</h3>
      <div class="table-scroll"><table class="tbl"><thead><tr><th>رقم الطلب</th><th>العميل / المتجر</th><th>المدينة</th><th>الأصناف</th><th>الحالة</th></tr></thead>
      <tbody>${orders.slice(0,5).map(order=>`<tr><td><b>${escapeHTML(order.id)}</b></td><td>${escapeHTML(order.business||order.customer)}</td><td>${escapeHTML(order.city||'—')}</td><td>${(order.items||[]).length}</td><td><span class="status ${orderStatus(order).cls}">${orderStatus(order).label}</span></td></tr>`).join('')||'<tr><td colspan="5" class="table-empty">لا توجد طلبات بعد</td></tr>'}</tbody></table></div>
    </div>
    <div class="notice-box">ℹ️ نسخة العرض تحفظ طلبات الموقع داخل هذا المتصفح. لاستقبال الطلبات من أجهزة العملاء فعليًا، يلزم ربط المتجر بخادم وقاعدة بيانات.</div>`;
  const days=[...Array(7)].map((_,index)=>{const day=new Date();day.setDate(day.getDate()-(6-index));return day.toISOString().slice(0,10);});
  const values=days.map(date=>orders.filter(order=>order.date===date).length), max=Math.max(...values,1);
  document.getElementById('requestChart').innerHTML=values.map((value,index)=>`<div class="bar" style="height:${Math.max(5,value/max*100)}%" title="${value} طلب"><span>${days[index].slice(5)}</span></div>`).join('');
}

function renderOrders(){
  const main=document.getElementById('adminMain');
  main.innerHTML=`<div class="admin-top"><h1>🧾 طلبات عروض الأسعار</h1><div class="admin-tools">
    <select id="orderFilter"><option value="all">كل الحالات</option>${Object.entries(STATUS).map(([key,value])=>`<option value="${key}">${value.label}</option>`).join('')}</select>
    <button class="btn btn-ghost btn-sm" id="exportBtn">⬇️ تصدير CSV</button></div></div>
    <div class="panel table-scroll"><table class="tbl"><thead><tr><th>رقم الطلب</th><th>التاريخ</th><th>العميل / المتجر</th><th>الهاتف</th><th>المدينة</th><th>الأصناف</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody id="ordersBody"></tbody></table></div>
    <div class="panel" id="orderDetail" hidden></div>`;
  function draw(filter='all'){
    const orders=getOrders().filter(order=>filter==='all'||order.status===filter);
    document.getElementById('ordersBody').innerHTML=orders.map(order=>`<tr>
      <td><b>${escapeHTML(order.id)}</b></td><td>${escapeHTML(order.date||'—')}</td><td>${escapeHTML(order.business||order.customer||'—')}</td>
      <td dir="ltr">${escapeHTML(order.phone||'—')}</td><td>${escapeHTML(order.city||'—')}</td><td>${(order.items||[]).length}</td>
      <td><span class="status ${orderStatus(order).cls}">${orderStatus(order).label}</span></td>
      <td><button class="mini-btn" data-view="${escapeHTML(order.id)}">التفاصيل</button> <button class="mini-btn danger" data-del="${escapeHTML(order.id)}">حذف</button></td>
    </tr>`).join('')||'<tr><td colspan="8" class="table-empty">لا توجد طلبات بهذه الحالة</td></tr>';
  }
  draw();
  document.getElementById('orderFilter').addEventListener('change',event=>draw(event.target.value));
  document.getElementById('ordersBody').addEventListener('click',event=>{
    const view=event.target.closest('[data-view]'), remove=event.target.closest('[data-del]');
    if(view){
      const order=getOrders().find(item=>item.id===view.dataset.view);if(!order)return;
      const detail=document.getElementById('orderDetail');detail.hidden=false;
      const phoneDigits=String(order.phone||'').replace(/\D/g,'');
      detail.innerHTML=`<div class="detail-heading"><div><h3>طلب ${escapeHTML(order.id)}</h3><p>${escapeHTML(order.customer||'')} ${order.business?'· '+escapeHTML(order.business):''}</p></div>
        ${phoneDigits?`<a class="mini-btn green" href="https://wa.me/${phoneDigits}" target="_blank" rel="noopener">مراسلة على واتساب ↗</a>`:''}</div>
        <p class="detail-meta">📱 ${escapeHTML(order.phone||'—')} · 📍 ${escapeHTML(order.city||'—')} ${order.address?'· '+escapeHTML(order.address):''}</p>
        <div class="table-scroll"><table class="tbl"><thead><tr><th>الصنف</th><th>العلامة</th><th>نوع العبوة</th><th>الكمية</th></tr></thead>
        <tbody>${(order.items||[]).map(item=>`<tr><td>${escapeHTML(item.name)}</td><td>${escapeHTML(item.brand||'—')}</td><td>${escapeHTML(item.size||'—')}</td><td>${Number(item.qty)||0}</td></tr>`).join('')}</tbody></table></div>
        ${order.notes?`<p class="detail-notes"><b>ملاحظات العميل:</b> ${escapeHTML(order.notes)}</p>`:''}
        <div class="status-update"><b>حالة المتابعة:</b><select id="statusSel">${Object.entries(STATUS).map(([key,value])=>`<option value="${key}" ${order.status===key?'selected':''}>${value.label}</option>`).join('')}</select>
        <button class="btn btn-green btn-sm" id="saveStatus">حفظ الحالة</button><span class="quote-value">القيمة: تحدد بعد التسعير</span></div>`;
      document.getElementById('saveStatus').addEventListener('click',()=>{
        const all=getOrders(),target=all.find(item=>item.id===order.id);if(!target)return;
        target.status=document.getElementById('statusSel').value;saveOrders(all);toast('تم تحديث حالة الطلب');draw(document.getElementById('orderFilter').value);
      });
      detail.scrollIntoView({behavior:'smooth',block:'start'});
    }
    if(remove && confirm('هل تريد حذف طلب عرض السعر؟')){
      saveOrders(getOrders().filter(item=>item.id!==remove.dataset.del));toast('تم حذف الطلب');renderOrders();
    }
  });
  document.getElementById('exportBtn').addEventListener('click',()=>{
    const rows=[['رقم الطلب','التاريخ','العميل','المتجر','الهاتف','المدينة','الأصناف','الحالة']];
    getOrders().forEach(order=>rows.push([order.id,order.date,order.customer,order.business,order.phone,order.city,(order.items||[]).map(item=>`${item.name} x${item.qty} (${item.size})`).join(' | '),orderStatus(order).label]));
    const csv=rows.map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.download='soriaco-quote-requests.csv';link.click();URL.revokeObjectURL(link.href);
  });
}

function renderCustomers(){
  const grouped={};
  getOrders().forEach(order=>{
    const key=order.phone||order.customer||order.id;
    if(!grouped[key])grouped[key]={name:order.customer||'—',business:order.business||'—',phone:order.phone||'—',city:order.city||'—',count:0};
    grouped[key].count++;
  });
  const customers=Object.values(grouped).sort((a,b)=>b.count-a.count);
  document.getElementById('adminMain').innerHTML=`<div class="admin-top"><h1>👥 العملاء والمتاجر</h1><span style="color:var(--muted)">${customers.length} جهة تواصل</span></div>
    <div class="panel table-scroll"><table class="tbl"><thead><tr><th>جهة التواصل</th><th>المتجر / الشركة</th><th>الهاتف</th><th>المدينة</th><th>طلبات الأسعار</th></tr></thead>
    <tbody>${customers.map(customer=>`<tr><td><b>${escapeHTML(customer.name)}</b></td><td>${escapeHTML(customer.business)}</td><td dir="ltr">${escapeHTML(customer.phone)}</td><td>${escapeHTML(customer.city)}</td><td>${customer.count}</td></tr>`).join('')||'<tr><td colspan="5" class="table-empty">سيظهر العملاء هنا بعد ورود طلباتهم</td></tr>'}</tbody></table></div>`;
}

function renderProducts(){
  const products=getProducts();
  document.getElementById('adminMain').innerHTML=`<div class="admin-top"><h1>📦 إدارة الكتالوج</h1><button class="btn btn-primary btn-sm" id="addProductBtn">＋ إضافة صنف</button></div>
    <div class="panel table-scroll"><table class="tbl"><thead><tr><th>الصورة</th><th>الصنف</th><th>العلامة</th><th>الفئة</th><th>السعر</th><th>المخزون</th><th>إجراءات</th></tr></thead>
    <tbody>${products.map(product=>`<tr><td><img src="${escapeHTML(product.img)}" alt="" class="admin-product-img"></td><td><b>${escapeHTML(product.name)}</b></td>
      <td>${escapeHTML(product.brand||'—')}</td><td>${escapeHTML(catName(product.cat))}</td><td>${money(product.price)}</td>
      <td>${product.stock===null||product.stock===undefined?'يؤكد عند الطلب':Number(product.stock)}</td>
      <td><button class="mini-btn" data-pedit="${product.id}">تعديل</button> <button class="mini-btn danger" data-pdel="${product.id}">حذف</button></td></tr>`).join('')}</tbody></table></div>
    <div class="panel" id="productForm" hidden></div>`;
  document.getElementById('addProductBtn').addEventListener('click',()=>openProductForm(null));
  const main=document.getElementById('adminMain');
  if(main.dataset.productsBound) return;main.dataset.productsBound='1';
  main.addEventListener('click',event=>{
    const edit=event.target.closest('[data-pedit]'),remove=event.target.closest('[data-pdel]');
    if(edit)openProductForm(Number(edit.dataset.pedit));
    if(remove && confirm('حذف هذا الصنف من الكتالوج؟')){saveProducts(getProducts().filter(product=>product.id!==Number(remove.dataset.pdel)));toast('تم حذف الصنف');renderProducts();}
  });
}
function openProductForm(id){
  const current=id?getProducts().find(product=>product.id===id):null;
  const product=current||{name:'',brand:'',cat:'chips',origin:'مستورد',price:null,stock:null,badge:'',newArrival:false,sizes:[],img:'assets/img/chips-bag.jpg',desc:''};
  const box=document.getElementById('productForm');box.hidden=false;
  box.innerHTML=`<h3>${id?'✏️ تعديل صنف':'＋ صنف جديد'}</h3>
    <form id="pf" class="form-grid" style="margin-top:1rem">
      <div class="field"><label>اسم الصنف *</label><input name="name" required value="${escapeHTML(product.name)}"></div>
      <div class="field"><label>العلامة التجارية</label><input name="brand" value="${escapeHTML(product.brand||'')}"></div>
      <div class="field"><label>الفئة</label><select name="cat">${CATEGORIES.map(category=>`<option value="${escapeHTML(category.id)}" ${product.cat===category.id?'selected':''}>${escapeHTML(category.name)}</option>`).join('')}</select></div>
      <div class="field"><label>المنشأ / التشكيلة</label><input name="origin" value="${escapeHTML(product.origin||'')}"></div>
      <div class="field"><label>السعر بالليرة السورية (اختياري)</label><input name="price" type="number" min="0" step="1" value="${product.price??''}" placeholder="اتركه فارغًا للسعر عند الطلب"></div>
      <div class="field"><label>المخزون (اختياري)</label><input name="stock" type="number" min="0" step="1" value="${product.stock??''}" placeholder="اتركه فارغًا للتأكيد عند الطلب"></div>
      <div class="field"><label>شارة قصيرة (اختياري)</label><input name="badge" value="${escapeHTML(product.badge||'')}"></div>
      <div class="field"><label>رابط الصورة</label><input name="img" value="${escapeHTML(product.img||'')}"></div>
      <div class="field full"><label>العبوات / الأحجام المتاحة (اختياري، افصل بينها بفاصلة)</label><input name="sizes" value="${escapeHTML((product.sizes||[]).join(', '))}" placeholder="أضفها بعد تأكيدها من سورياكو"></div>
      <div class="field full"><label>وصف الصنف</label><textarea name="desc" rows="3">${escapeHTML(product.desc||'')}</textarea></div>
      <div class="field full check-field"><label><input name="newArrival" type="checkbox" ${product.newArrival?'checked':''}> صنف وصل حديثًا</label></div>
      <div class="field full form-actions"><button type="submit" class="btn btn-green">حفظ الصنف</button><button type="button" class="btn btn-ghost" id="cancelPf">إلغاء</button></div>
    </form>`;
  document.getElementById('cancelPf').addEventListener('click',()=>box.hidden=true);
  document.getElementById('pf').addEventListener('submit',event=>{
    event.preventDefault();const form=event.currentTarget, list=getProducts();
    const data={
      name:form.name.value.trim(),brand:form.brand.value.trim()||'تشكيلة سورياكو',cat:form.cat.value,origin:form.origin.value.trim()||'حسب التوفر',
      price:form.price.value===''?null:Number(form.price.value),stock:form.stock.value===''?null:Number(form.stock.value),
      badge:form.badge.value.trim()||null,newArrival:form.newArrival.checked,img:form.img.value.trim()||'assets/img/chips-bag.jpg',
      sizes:form.sizes.value.split(',').map(value=>value.trim()).filter(Boolean),desc:form.desc.value.trim(),rating:0,reviews:0
    };
    if(id){Object.assign(list.find(item=>item.id===id),data);}
    else list.push({id:Date.now(),...data});
    saveProducts(list);toast('تم حفظ بيانات الصنف');renderProducts();
  });
  box.scrollIntoView({behavior:'smooth',block:'start'});
}

function renderMessages(){
  const messages=getMessages().slice().reverse(), main=document.getElementById('adminMain');
  main.innerHTML=`<div class="admin-top"><h1>✉️ رسائل العملاء</h1><span style="color:var(--muted)">${messages.length} رسالة</span></div>
    ${messages.map(message=>`<article class="panel message-card"><div class="message-head"><b>${escapeHTML(message.name||'—')}</b><time>${escapeHTML(message.date||'')}</time></div>
      <p class="message-meta">${message.phone?`📱 ${escapeHTML(message.phone)}`:''} ${message.email?`· ${escapeHTML(message.email)}`:''}</p>
      <b class="message-subject">${escapeHTML(message.subject||'استفسار')}</b><p>${escapeHTML(message.body||'')}</p>
      <div class="form-actions">${message.phone?`<a class="mini-btn green" href="https://wa.me/${String(message.phone).replace(/\D/g,'')}" target="_blank" rel="noopener">رد عبر واتساب ↗</a>`:''}<button class="mini-btn danger" data-delmsg="${message.id}">حذف</button></div>
    </article>`).join('')||'<div class="panel table-empty">لا توجد رسائل حتى الآن</div>'}`;
  if(main.dataset.messagesBound)return;main.dataset.messagesBound='1';
  main.addEventListener('click',event=>{
    const remove=event.target.closest('[data-delmsg]');if(remove){saveMessages(getMessages().filter(message=>message.id!==Number(remove.dataset.delmsg)));toast('تم حذف الرسالة');renderMessages();}
  });
}

function renderSettings(){
  document.getElementById('adminMain').innerHTML=`<div class="admin-top"><h1>⚙️ الإعدادات</h1></div>
    <div class="panel settings-panel"><h3>🔑 تغيير كلمة المرور</h3><form id="passForm" class="form-grid">
      <div class="field full"><label>كلمة المرور الحالية</label><input type="password" name="current" required autocomplete="current-password"></div>
      <div class="field full"><label>كلمة المرور الجديدة</label><input type="password" name="next" required minlength="8" autocomplete="new-password"></div>
      <div class="field full"><button class="btn btn-primary">حفظ كلمة المرور</button></div></form><p id="passMsg"></p></div>
    <div class="panel settings-panel"><h3>🗄️ بيانات المتجر</h3><p>إعادة المنتجات والطلبات والرسائل إلى بيانات البداية. لا يمكن التراجع عن ذلك.</p><button class="btn btn-ghost" id="resetData">إعادة تعيين بيانات المتجر</button>
      <p class="settings-note">ملاحظة: هذه نسخة واجهة أولية؛ البيانات مخزنة محليًا في المتصفح وليست قاعدة بيانات مشتركة.</p></div>`;
  document.getElementById('passForm').addEventListener('submit',event=>{
    event.preventDefault();const form=event.currentTarget,credentials=getCreds(),message=document.getElementById('passMsg');
    if(hash(form.current.value)!==credentials.pass){message.textContent='كلمة المرور الحالية غير صحيحة';message.className='error-text';return;}
    credentials.pass=hash(form.next.value);store.set('creds',credentials);message.textContent='تم تغيير كلمة المرور بنجاح';message.className='success-text';form.reset();
  });
  document.getElementById('resetData').addEventListener('click',()=>{
    if(!confirm('هل تريد حذف تعديلات المنتجات والطلبات والرسائل؟'))return;
    ['products','orders','messages','cart','newsletter'].forEach(key=>localStorage.removeItem('soriaco_'+key));
    toast('تمت إعادة بيانات المتجر');setTimeout(()=>location.reload(),500);
  });
}

function initAdmin(){
  if(!requireAuth())return;adminShell();
  const routes={dash:renderDashboard,orders:renderOrders,customers:renderCustomers,products:renderProducts,messages:renderMessages,settings:renderSettings};
  function route(){const key=location.hash.slice(1),name=routes[key]?key:'dash';routes[name]();
    document.querySelectorAll('.admin-side nav a').forEach(link=>link.classList.toggle('active',link.getAttribute('href')===`admin.html#${name}`||(name==='dash'&&link.getAttribute('href')==='admin.html')));
  }
  window.addEventListener('hashchange',route);route();
}
