/* ============ SORIACO — Storefront Logic ============ */

/* ---------- Logo SVG (recreated from brand mark) ---------- */
function logoSVG(cls){
  return `<svg class="${cls||'mark'} logo-draw" viewBox="0 0 100 100" fill="none" aria-label="SORIACO">
    <path class="hex" d="M50 4 L92 27 V73 L50 96 L8 73 V27 Z" stroke="#29B6D8" stroke-width="9" stroke-linejoin="round"/>
    <path class="s-shape" d="M66 36 H40 a9 9 0 0 0 0 18 H58 a9 9 0 0 1 0 18 H34" stroke="#1E8E4E" stroke-width="9" stroke-linecap="round"/>
    <circle class="fill-in" cx="50" cy="50" r="4" fill="#29B6D8"/>
  </svg>`;
}

/* ---------- Header / Footer ---------- */
function renderChrome(active){
  const cartCount = getCart().reduce((s,i)=>s+i.qty,0);
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="topbar">🚚 شحن مجاني للطلبات فوق $75 &nbsp;•&nbsp; خصم 15% على أول طلب بكود <b>SORIACO15</b></div>
    <header class="site">
      <div class="container nav">
        <a class="logo" href="index.html">${logoSVG()}<span><b>SORI</b><span>ACO</span></span></a>
        <button class="burger" id="burger" aria-label="القائمة">☰</button>
        <ul class="nav-links" id="navLinks">
          <li><a href="index.html" class="${active==='home'?'active':''}">الرئيسية</a></li>
          <li><a href="shop.html" class="${active==='shop'?'active':''}">المتجر</a></li>
          <li><a href="about.html" class="${active==='about'?'active':''}">من نحن</a></li>
          <li><a href="contact.html" class="${active==='contact'?'active':''}">تواصل معنا</a></li>
        </ul>
        <div class="nav-actions">
          <a class="icon-btn" href="shop.html" title="بحث">🔍</a>
          <a class="icon-btn" href="cart.html" title="السلة">🛒<span class="count" id="cartCount">${cartCount}</span></a>
          <a class="icon-btn" href="admin-login.html" title="دخول الإدارة">👤</a>
        </div>
      </div>
    </header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="site">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="logo" href="index.html" style="color:#fff">${logoSVG()}<span><b style="color:#29B6D8">SORI</b><span style="color:#2FBF71">ACO</span></span></a>
            <p style="opacity:.75;margin-top:.8rem;font-size:.92rem">علامة سورية من مدينة حمص، نصمم ملابس عصرية بجودة عالية وألوان مستوحاة من هويتنا.</p>
            <div class="socials">
              <a href="https://www.instagram.com/soriaco__homs" target="_blank" rel="noopener" title="انستغرام">📸</a>
              <a href="#" title="فيسبوك">f</a>
              <a href="#" title="واتساب">💬</a>
              <a href="#" title="تيليغرام">✈️</a>
            </div>
          </div>
          <div><h4>روابط سريعة</h4><ul>
            <li><a href="index.html">الرئيسية</a></li>
            <li><a href="shop.html">المتجر</a></li>
            <li><a href="about.html">من نحن</a></li>
            <li><a href="contact.html">تواصل معنا</a></li>
          </ul></div>
          <div><h4>الفئات</h4><ul>
            ${CATEGORIES.map(c=>`<li><a href="shop.html?cat=${c.id}">${c.name}</a></li>`).join('')}
          </ul></div>
          <div><h4>تواصل معنا</h4><ul>
            <li>📍 حمص، سوريا</li>
            <li>📧 info@soriaco.store</li>
            <li>📱 +963 933 000 000</li>
            <li>🕐 السبت – الخميس: 9ص – 6م</li>
          </ul></div>
        </div>
        <div class="footer-bottom">© 2026 SORIACO — جميع الحقوق محفوظة</div>
      </div>
    </footer>`);
  const burger = document.getElementById('burger');
  const links = document.getElementById('navLinks');
  if(burger) burger.addEventListener('click', ()=> links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>links.classList.remove('open')));
}

/* ---------- Toast ---------- */
function toast(msg){
  let t = document.querySelector('.toast');
  if(!t){ t = document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.innerHTML = `<span class="dot"></span>${msg}`;
  t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2600);
}

/* ---------- Cart ---------- */
function getCart(){ return store.get('cart', []); }
function saveCart(c){ store.set('cart', c); updateCartBadge(); }
function updateCartBadge(){
  const n = getCart().reduce((s,i)=>s+i.qty,0);
  const el = document.getElementById('cartCount');
  if(el) el.textContent = n;
}
function addToCart(pid, size, qty){
  const p = getProducts().find(x=>x.id===pid);
  if(!p) return;
  if(p.stock <= 0){ toast('⚠️ المنتج غير متوفر حاليًا'); return; }
  const cart = getCart();
  const found = cart.find(i=>i.pid===pid && i.size===size);
  if(found) found.qty += qty; else cart.push({pid, size, qty});
  saveCart(cart);
  toast(`✅ تمت إضافة «${p.name}» إلى السلة`);
}
function cartTotal(){
  const cart = getCart();
  const products = getProducts();
  return cart.reduce((s,i)=>{ const p = products.find(x=>x.id===i.pid); return s + (p ? p.price*i.qty : 0); }, 0);
}

/* ---------- Product card ---------- */
function productCard(p){
  const out = p.stock <= 0;
  return `<article class="p-card tilt ${out?'out-stock':''}" data-id="${p.id}">
    <a class="thumb" href="product.html?id=${p.id}">
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      ${p.badge?`<span class="p-badge ${p.oldPrice?'sale':''}">${p.badge}</span>`:''}
    </a>
    <div class="body">
      <span class="cat">${catName(p.cat)}</span>
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="stars">${starsHTML(p.rating)} <span style="color:var(--muted);letter-spacing:0">(${p.reviews})</span></div>
      <div class="p-foot">
        <span class="price">${money(p.price)}${p.oldPrice?`<s>${money(p.oldPrice)}</s>`:''}</span>
        <button class="add-btn" data-add="${p.id}" title="أضف إلى السلة">${out?'✕':'+'}</button>
      </div>
    </div>
  </article>`;
}
function bindAddButtons(scope){
  (scope||document).querySelectorAll('[data-add]').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.preventDefault();
      const p = getProducts().find(x=>x.id==btn.dataset.add);
      addToCart(p.id, p.sizes[Math.min(1,p.sizes.length-1)], 1);
    });
  });
}

/* ---------- 3D tilt effect ---------- */
function initTilt(scope){
  (scope||document).querySelectorAll('.tilt').forEach(card=>{
    card.addEventListener('mousemove', e=>{
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - .5;
      const y = (e.clientY - r.top)/r.height - .5;
      card.style.transform = `rotateY(${x*-10}deg) rotateX(${y*10}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', ()=>{ card.style.transform=''; });
  });
}

/* ---------- Reveal on scroll ---------- */
function initReveal(){
  const io = new IntersectionObserver(entries=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); io.unobserve(en.target); } });
  }, {threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

/* ---------- Newsletter ---------- */
function initNewsletter(){
  const f = document.getElementById('newsletterForm');
  if(!f) return;
  f.addEventListener('submit', e=>{
    e.preventDefault();
    const email = f.email.value.trim();
    if(!email) return;
    const list = store.get('newsletter', []);
    list.push({email, date:new Date().toISOString().slice(0,10)});
    store.set('newsletter', list);
    f.reset();
    toast('🎉 تم الاشتراك بنجاح! كود خصمك: SORIACO15');
  });
}

/* ---------- Contact form ---------- */
function initContact(){
  const f = document.getElementById('contactForm');
  if(!f) return;
  f.addEventListener('submit', e=>{
    e.preventDefault();
    const msgs = getMessages();
    msgs.push({ id: Date.now(), name:f.name.value.trim(), email:f.email.value.trim(), subject:f.subject.value.trim(), body:f.message.value.trim(), date:new Date().toISOString().slice(0,10) });
    saveMessages(msgs);
    f.reset();
    toast('✉️ تم إرسال رسالتك بنجاح، سنرد عليك قريبًا');
  });
}

/* ---------- Shop page ---------- */
function initShop(){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q')||'', cat: params.get('cat')||'all',
    sizes: new Set(), colors: new Set(), maxPrice: 100, sort: 'featured', onlySale: false
  };
  const searchInput = document.getElementById('fSearch');
  const sortSel = document.getElementById('fSort');
  const range = document.getElementById('fPrice');
  const rangeVal = document.getElementById('fPriceVal');
  const resultsEl = document.getElementById('resultsCount');
  const emptyEl = document.getElementById('emptyState');

  function apply(){
    let list = getProducts().filter(p=>{
      if(state.cat!=='all' && p.cat!==state.cat) return false;
      if(state.q && !p.name.includes(state.q) && !catName(p.cat).includes(state.q)) return false;
      if(state.sizes.size && ![...state.sizes].some(s=>p.sizes.includes(s))) return false;
      if(state.colors.size && !p.colors.some(c=>state.colors.has(c))) return false;
      if(p.price > state.maxPrice) return false;
      if(state.onlySale && !p.oldPrice) return false;
      return true;
    });
    if(state.sort==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(state.sort==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(state.sort==='rating') list.sort((a,b)=>b.rating-a.rating);
    if(state.sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'ar'));
    grid.innerHTML = list.map(productCard).join('');
    resultsEl.textContent = `عرض ${list.length} منتج`;
    emptyEl.style.display = list.length ? 'none' : 'block';
    bindAddButtons(grid); initTilt(grid);
  }

  // build filter controls
  const catBox = document.getElementById('fCats');
  catBox.innerHTML = `<label><input type="radio" name="cat" value="all" ${state.cat==='all'?'checked':''}> كل الفئات</label>` +
    CATEGORIES.map(c=>`<label><input type="radio" name="cat" value="${c.id}" ${state.cat===c.id?'checked':''}> ${c.name}</label>`).join('');
  catBox.querySelectorAll('input').forEach(r=>r.addEventListener('change', ()=>{ state.cat=r.value; apply(); }));

  const sizeBox = document.getElementById('fSizes');
  const allSizes = [...new Set(getProducts().flatMap(p=>p.sizes))];
  sizeBox.innerHTML = allSizes.map(s=>`<label><input type="checkbox" value="${s}"> ${s}</label>`).join('');
  sizeBox.querySelectorAll('input').forEach(c=>c.addEventListener('change', ()=>{ c.checked?state.sizes.add(c.value):state.sizes.delete(c.value); apply(); }));

  const colorBox = document.getElementById('fColors');
  const allColors = [...new Set(getProducts().flatMap(p=>p.colors))];
  colorBox.innerHTML = allColors.map(c=>`<label style="background:${c}" title="${c}"><input type="checkbox" value="${c}"></label>`).join('');
  colorBox.querySelectorAll('input').forEach(c=>c.addEventListener('change', ()=>{ c.checked?state.colors.add(c.value):state.colors.delete(c.value); apply(); }));

  searchInput.value = state.q;
  searchInput.addEventListener('input', ()=>{ state.q = searchInput.value.trim(); apply(); });
  sortSel.addEventListener('change', ()=>{ state.sort = sortSel.value; apply(); });
  range.addEventListener('input', ()=>{ state.maxPrice = +range.value; rangeVal.textContent = 'حتى $'+range.value; apply(); });
  document.getElementById('fSale').addEventListener('change', e=>{ state.onlySale = e.target.checked; apply(); });
  document.getElementById('resetFilters').addEventListener('click', ()=>{
    state.q=''; state.cat='all'; state.sizes.clear(); state.colors.clear(); state.maxPrice=100; state.sort='featured'; state.onlySale=false;
    searchInput.value=''; sortSel.value='featured'; range.value=100; rangeVal.textContent='حتى $100';
    document.getElementById('fSale').checked=false;
    catBox.querySelectorAll('input').forEach(r=>r.checked = r.value==='all');
    sizeBox.querySelectorAll('input').forEach(c=>c.checked=false);
    colorBox.querySelectorAll('input').forEach(c=>c.checked=false);
    apply();
  });
  apply();
}

/* ---------- Product page ---------- */
function initProduct(){
  const params = new URLSearchParams(location.search);
  const id = +params.get('id');
  const p = getProducts().find(x=>x.id===id);
  const wrap = document.getElementById('productWrap');
  if(!p){ wrap.innerHTML = `<div class="empty-state"><div class="big">😕</div><h2>المنتج غير موجود</h2><p style="margin:1rem 0">ربما تم حذفه أو لم يعد متوفرًا</p><a class="btn btn-primary" href="shop.html">تصفح المتجر</a></div>`; return; }
  let selSize = p.sizes[Math.min(1,p.sizes.length-1)], qty = 1;
  const related = getProducts().filter(x=>x.cat===p.cat && x.id!==p.id).slice(0,4);
  wrap.innerHTML = `
    <div class="product-layout">
      <div class="gallery">
        <div class="main-img"><img id="mainImg" src="${p.img}" alt="${p.name}"></div>
        <div class="thumbs">
          <button class="active" data-img="${p.img}"><img src="${p.img}"></button>
          <button data-img="${p.img}"><img src="${p.img}" style="filter:hue-rotate(20deg)"></button>
          <button data-img="${p.img}"><img src="${p.img}" style="filter:saturate(1.3)"></button>
        </div>
      </div>
      <div class="p-info">
        <span class="cat" style="color:var(--muted);font-weight:700">${catName(p.cat)}</span>
        <h1>${p.name}</h1>
        <div class="rate-row"><span class="stars">${starsHTML(p.rating)}</span> ${p.rating} • ${p.reviews} تقييم</div>
        <div class="price-big">${money(p.price)}${p.oldPrice?`<s>${money(p.oldPrice)}</s>`:''}</div>
        <p class="desc">${p.desc}</p>
        <div class="opt-label">المقاس:</div>
        <div class="size-row" id="sizeRow">${p.sizes.map(s=>`<button data-size="${s}" class="${s===selSize?'sel':''}">${s}</button>`).join('')}</div>
        <div class="opt-label">الألوان المتوفرة:</div>
        <div class="color-dots">${p.colors.map(c=>`<span style="width:30px;height:30px;border-radius:50%;background:${c};border:2px solid var(--line);display:inline-block"></span>`).join('')}</div>
        <div class="qty-row">
          <div class="qty"><button id="qMinus">−</button><span id="qVal">1</span><button id="qPlus">+</button></div>
          <span class="stock-note ${p.stock<=5?'low':'ok'}">${p.stock>5?`✅ متوفر (${p.stock} قطعة)`:`🔥 تبقى ${p.stock} فقط!`}</span>
        </div>
        <div style="display:flex;gap:.8rem;flex-wrap:wrap">
          <button class="btn btn-primary" id="buyNow" style="flex:1;min-width:180px">🛒 أضف إلى السلة</button>
          <button class="btn btn-green" id="buyDirect" style="flex:1;min-width:180px">⚡ اشترِ الآن</button>
        </div>
        <div class="p-meta">
          <div>🚚 <b>الشحن:</b> 2–5 أيام عمل، مجاني فوق $75</div>
          <div>↩️ <b>الاسترجاع:</b> خلال 14 يومًا من الاستلام</div>
          <div>💵 <b>الدفع:</b> نقدًا عند الاستلام أو بالبطاقة</div>
          <div>🏷️ <b>SKU:</b> SR-${String(p.id).padStart(3,'0')}</div>
        </div>
      </div>
    </div>
    ${related.length?`<div class="section"><div class="section-head"><span class="tag">قد يعجبك أيضًا</span><h2>منتجات مشابهة</h2></div><div class="products-grid">${related.map(productCard).join('')}</div></div>`:''}`;
  document.querySelectorAll('.thumbs button').forEach(b=>b.addEventListener('click', ()=>{
    document.querySelectorAll('.thumbs button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    document.getElementById('mainImg').src = b.dataset.img;
  }));
  document.getElementById('sizeRow').addEventListener('click', e=>{
    const b = e.target.closest('button'); if(!b) return;
    document.querySelectorAll('#sizeRow button').forEach(x=>x.classList.remove('sel'));
    b.classList.add('sel'); selSize = b.dataset.size;
  });
  document.getElementById('qMinus').addEventListener('click', ()=>{ qty = Math.max(1, qty-1); document.getElementById('qVal').textContent = qty; });
  document.getElementById('qPlus').addEventListener('click', ()=>{ qty = Math.min(p.stock, qty+1); document.getElementById('qVal').textContent = qty; });
  document.getElementById('buyNow').addEventListener('click', ()=> addToCart(p.id, selSize, qty));
  document.getElementById('buyDirect').addEventListener('click', ()=>{ addToCart(p.id, selSize, qty); location.href = 'checkout.html'; });
  bindAddButtons(wrap); initTilt(wrap);
}

/* ---------- Cart page ---------- */
function initCart(){
  const list = document.getElementById('cartItems');
  if(!list) return;
  const cart = getCart();
  const products = getProducts();
  if(!cart.length){
    list.innerHTML = `<div class="empty-state"><div class="big">🛒</div><h2>سلتك فارغة</h2><p style="margin:1rem 0">لم تضف أي منتجات بعد</p><a class="btn btn-primary" href="shop.html">ابدأ التسوق</a></div>`;
    document.getElementById('cartSummary').style.display='none';
    return;
  }
  list.innerHTML = cart.map(i=>{
    const p = products.find(x=>x.id===i.pid); if(!p) return '';
    return `<div class="cart-item">
      <img src="${p.img}" alt="${p.name}">
      <div class="ci-info">
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="ci-meta">المقاس: ${i.size} • ${catName(p.cat)}</div>
        <div class="qty" style="margin-top:.5rem"><button data-dec="${i.pid}|${i.size}">−</button><span>${i.qty}</span><button data-inc="${i.pid}|${i.size}">+</button></div>
      </div>
      <div style="text-align:left">
        <div class="ci-price">${money(p.price*i.qty)}</div>
        <button class="remove-btn" data-rem="${i.pid}|${i.size}">حذف 🗑️</button>
      </div>
    </div>`;
  }).join('');
  const sub = cartTotal();
  const ship = sub >= 75 ? 0 : 5;
  document.getElementById('sumSub').textContent = money(sub);
  document.getElementById('sumShip').textContent = ship===0 ? 'مجاني 🎉' : money(ship);
  document.getElementById('sumTotal').textContent = money(sub+ship);
  if(list._bound) return;
  list._bound = true;
  list.addEventListener('click', e=>{
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rem = e.target.closest('[data-rem]');
    const c = getCart();
    if(inc){ const [pid,size]=inc.dataset.inc.split('|'); const it=c.find(x=>x.pid==pid&&x.size===size); if(it) it.qty++; saveCart(c); initCart(); }
    if(dec){ const [pid,size]=dec.dataset.dec.split('|'); const it=c.find(x=>x.pid==pid&&x.size===size); if(it){ it.qty--; if(it.qty<1) c.splice(c.indexOf(it),1); } saveCart(c); initCart(); }
    if(rem){ const [pid,size]=rem.dataset.rem.split('|'); const idx=c.findIndex(x=>x.pid==pid&&x.size===size); if(idx>-1) c.splice(idx,1); saveCart(c); initCart(); toast('تم حذف المنتج من السلة'); }
  });
}

/* ---------- Checkout ---------- */
function initCheckout(){
  const form = document.getElementById('checkoutForm');
  if(!form) return;
  const cart = getCart();
  const products = getProducts();
  if(!cart.length){ location.href = 'shop.html'; return; }
  const sub = cartTotal();
  const ship = sub >= 75 ? 0 : 5;
  document.getElementById('coItems').innerHTML = cart.map(i=>{
    const p = products.find(x=>x.id===i.pid);
    return p ? `<div class="row"><span>${p.name} (${i.size}) × ${i.qty}</span><span>${money(p.price*i.qty)}</span></div>` : '';
  }).join('') + `<div class="row"><span>الشحن</span><span>${ship===0?'مجاني':money(ship)}</span></div>
    <div class="row total"><span>الإجمالي</span><span>${money(sub+ship)}</span></div>`;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const orders = getOrders();
    const order = {
      id: 'SR-' + (1000 + orders.length + 1),
      date: new Date().toISOString().slice(0,10),
      customer: form.name.value.trim(),
      phone: form.phone.value.trim(),
      city: form.city.value.trim(),
      address: form.address.value.trim(),
      items: cart.map(i=>{ const p = products.find(x=>x.id===i.pid); return {pid:i.pid, name:p?p.name:'', size:i.size, qty:i.qty, price:p?p.price:0}; }),
      total: sub + ship,
      status: 'new',
      pay: form.querySelector('input[name=pay]:checked').value
    };
    orders.unshift(order);
    saveOrders(orders);
    saveCart([]);
    document.getElementById('checkoutWrap').innerHTML = `
      <div class="success-box">
        <div class="check">✓</div>
        <h2>تم استلام طلبك بنجاح! 🎉</h2>
        <p style="color:var(--muted);margin:.8rem 0 1.6rem">رقم الطلب: <b style="color:var(--cyan-dark)">${order.id}</b><br>سنتصل بك قريبًا لتأكيد الطلب، شكرًا لثقتك بـ SORIACO</p>
        <a class="btn btn-primary" href="shop.html">متابعة التسوق</a>
      </div>`;
    window.scrollTo({top:0, behavior:'smooth'});
  });
}

/* ---------- Home page ---------- */
function initHome(){
  const feat = document.getElementById('featuredGrid');
  if(feat){
    feat.innerHTML = getProducts().slice(0,4).map(productCard).join('');
    bindAddButtons(feat); initTilt(feat);
  }
  const cats = document.getElementById('catGrid');
  if(cats){
    cats.innerHTML = CATEGORIES.map(c=>{
      const n = getProducts().filter(p=>p.cat===c.id).length;
      return `<a class="cat-card tilt" href="shop.html?cat=${c.id}"><img src="${c.img}" alt="${c.name}"><div class="info"><h3>${c.name}</h3><span>${n} منتج</span></div></a>`;
    }).join('');
    initTilt(cats);
  }
}
