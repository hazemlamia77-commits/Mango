/* ============ SORIACO — snack shop storefront ============ */
function logoSVG(cls){
  return `<svg class="${cls||'mark'} logo-draw" viewBox="0 0 100 100" fill="none" role="img" aria-label="شعار سورياكو">
    <path class="hex" d="M50 4 L92 27 V73 L50 96 L8 73 V27 Z" stroke="#29B6D8" stroke-width="9" stroke-linejoin="round"/>
    <path class="s-shape" d="M66 36 H40 a9 9 0 0 0 0 18 H58 a9 9 0 0 1 0 18 H34" stroke="#1E8E4E" stroke-width="9" stroke-linecap="round"/>
    <circle class="fill-in" cx="50" cy="50" r="4" fill="#29B6D8"/>
  </svg>`;
}

function escapeHTML(value){
  return String(value ?? '').replace(/[&<>"']/g, char=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[char]));
}
function whatsappURL(message){ return `https://wa.me/${BRAND.phone}?text=${encodeURIComponent(message)}`; }
function openWhatsApp(message){ window.open(whatsappURL(message), '_blank', 'noopener,noreferrer'); }
function setWhatsAppContext(message){
  const href=escapeHTML(whatsappURL(message));
  document.querySelectorAll('[data-whatsapp-link]').forEach(link=>{ link.href=href; });
}

/* ---------- Shared header / footer ---------- */
function renderChrome(active){
  const cartCount=getCart().reduce((sum,item)=>sum+item.qty,0);
  const contactMessage='مرحبًا سورياكو، أريد الاستفسار عن الأصناف المتوفرة وقائمة الأسعار.';
  const contactHref=escapeHTML(whatsappURL(contactMessage));
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="topbar"><span>🍿 تشكيلة شيبس وحلويات مستوردة</span><i>•</i><b>سورياكو — حمص</b></div>
    <header class="site">
      <div class="container nav">
        <a class="logo" href="index.html" aria-label="سورياكو - الرئيسية">
${logoSVG()}<span class="logo-word"><span><b>SORI</b><strong>ACO</strong></span><small>سورياكو · حمص</small></span>
        </a>
        <button class="burger" id="burger" aria-label="فتح القائمة">☰</button>
        <ul class="nav-links" id="navLinks">
          <li><a href="index.html" class="${active==='home'?'active':''}">الرئيسية</a></li>
          <li><a href="shop.html" class="${active==='shop'?'active':''}">المنتجات</a></li>
          <li><a href="about.html" class="${active==='about'?'active':''}">عن سورياكو</a></li>
          <li><a href="contact.html" class="${active==='contact'?'active':''}">تواصل معنا</a></li>
        </ul>
        <div class="nav-actions">
          <a class="icon-btn" href="shop.html" title="تصفح المنتجات" aria-label="تصفح المنتجات">⌕</a>
          <a class="icon-btn cart-link" href="cart.html" title="قائمة الطلب" aria-label="قائمة الطلب">🛒<span class="count" id="cartCount">${cartCount}</span></a>
          <a class="icon-btn admin-link" href="admin-login.html" title="دخول الإدارة" aria-label="دخول الإدارة">♙</a>
          <a class="nav-whatsapp" data-whatsapp-link href="${contactHref}" target="_blank" rel="noopener">واتساب <span>↗</span></a>
        </div>
      </div>
    </header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="site">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="logo" href="index.html" style="color:#fff">${logoSVG()}<span class="logo-word"><span><b>SORI</b><strong>ACO</strong></span><small>سورياكو · حمص</small></span></a>
            <p>تجارة مواد غذائية مستوردة، شيبس وحلويات للأسواق والمتاجر — من قلب حمص.</p>
            <div class="socials"><a href="${BRAND.instagram}" target="_blank" rel="noopener" aria-label="انستغرام سورياكو">◎</a><a href="${escapeHTML(BRAND.facebook)}" target="_blank" rel="noopener" aria-label="فيسبوك سورياكو">f</a><a data-whatsapp-link href="${contactHref}" target="_blank" rel="noopener" aria-label="واتساب سورياكو">◉</a></div>
          </div>
          <div><h4>تصفح</h4><ul>
            <li><a href="shop.html">كل المنتجات</a></li>
            ${CATEGORIES.map(c=>`<li><a href="shop.html?cat=${encodeURIComponent(c.id)}">${escapeHTML(c.name)}</a></li>`).join('')}
          </ul></div>
          <div><h4>خدمات سورياكو</h4><ul>
            <li><a href="shop.html">شيبس ومقرمشات</a></li><li><a href="shop.html?cat=chocolate">شوكولاتة وحلويات</a></li>
            <li><a href="checkout.html">طلب عرض سعر</a></li><li><a href="about.html">عن الشركة</a></li>
          </ul></div>
          <div><h4>زورونا أو تواصلوا</h4><ul>
            <li>📍 ${escapeHTML(BRAND.address)}</li>
            <li>📱 <a href="tel:+${BRAND.phone}">${escapeHTML(BRAND.phoneDisplay)}</a></li>
            <li>📸 <a href="${BRAND.instagram}" target="_blank" rel="noopener">${escapeHTML(BRAND.instagramHandle)}</a></li>
            <li>🏷️ استفسارات وعروض أسعار للمتاجر</li>
          </ul></div>
        </div>
        <div class="footer-bottom"><span>© 2026 سورياكو — جميع الحقوق محفوظة</span><span>أسعار وتوفر المنتجات تؤكد عند الطلب</span></div>
      </div>
    </footer>
    <a class="whatsapp-float" data-whatsapp-link href="${contactHref}" target="_blank" rel="noopener" aria-label="تواصل مع سورياكو عبر واتساب">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4Z"/><path d="M8.6 7.8c.3-.6.6-.6 1-.6h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.8c-.2.2-.2.4 0 .7.5.8 1.2 1.4 2 1.9.3.2.5.2.7-.1l.9-1.1c.2-.2.4-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .4-.2 1.2-.8 1.7-.5.5-1.3.7-2 .6-1.1-.2-2.5-.9-3.8-2-1.1-1-2.1-2.4-2.4-3.4-.3-1 .1-2 .4-2.6Z"/></svg>
      <span>اسألنا على واتساب</span><i aria-hidden="true"></i>
    </a>`);
  const burger=document.getElementById('burger'), links=document.getElementById('navLinks');
  if(burger) burger.addEventListener('click',()=>links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>links.classList.remove('open')));
}

/* ---------- Toast ---------- */
function toast(message){
  let el=document.querySelector('.toast');
  if(!el){ el=document.createElement('div'); el.className='toast'; document.body.appendChild(el); }
  el.innerHTML=`<span class="dot"></span>${escapeHTML(message)}`;
  el.classList.add('show'); clearTimeout(el._timer); el._timer=setTimeout(()=>el.classList.remove('show'),2800);
}

/* ---------- Quote list / cart ---------- */
function getCart(){ return store.get('cart',[]); }
function saveCart(cart){ store.set('cart',cart); updateCartBadge(); }
function updateCartBadge(){
  const count=getCart().reduce((sum,item)=>sum+(Number(item.qty)||0),0);
  const badge=document.getElementById('cartCount'); if(badge) badge.textContent=count;
}
function addToCart(productId, packageType, quantity){
  const product=getProducts().find(item=>item.id===productId);
  if(!product) return;
  if(product.stock!==null && product.stock!==undefined && Number(product.stock)<=0){ toast('هذا الصنف غير متوفر حاليًا'); return; }
  const qty=Math.max(1,Number(quantity)||1);
  const cart=getCart();
  const existing=cart.find(item=>item.pid===productId && item.size===packageType);
  if(existing) existing.qty+=qty;
  else cart.push({pid:productId,size:packageType||'تحدد عند التواصل',qty});
  saveCart(cart);
  toast(`أُضيف ${product.name} إلى قائمة طلب السعر`);
}
function cartTotal(){
  const cart=getCart(), products=getProducts();
  if(cart.some(item=>{ const p=products.find(x=>x.id===item.pid); return !p || p.price===null || p.price===undefined; })) return null;
  return cart.reduce((sum,item)=>{ const p=products.find(x=>x.id===item.pid); return sum+(Number(p?.price)||0)*item.qty; },0);
}
function cartUnits(){ return getCart().reduce((sum,item)=>sum+(Number(item.qty)||0),0); }

/* ---------- Product cards ---------- */
function productCard(product){
  const unavailable=product.stock!==null && product.stock!==undefined && Number(product.stock)<=0;
  const badge=product.badge?`<span class="p-badge ${product.newArrival?'arrival':''}">${escapeHTML(product.badge)}</span>`:'';
  const pack=(product.sizes||[]).slice(0,2).map(escapeHTML).join(' · ')||'تفاصيل العبوة عند الطلب';
  return `<article class="p-card tilt ${unavailable?'out-stock':''}" data-id="${product.id}">
    <a class="thumb" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="تفاصيل ${escapeHTML(product.name)}">
      <img src="${escapeHTML(product.img)}" alt="صورة توضيحية: ${escapeHTML(product.name)}" loading="lazy">${badge}
      <span class="image-disclaimer">صورة توضيحية</span>
    </a>
    <div class="body">
      <div class="product-kicker"><span class="cat">${escapeHTML(catName(product.cat))}</span><span class="brand-tag">${escapeHTML(product.brand||'سورياكو')}</span></div>
      <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a></h3>
      <div class="product-origin">${escapeHTML(product.origin||'حسب التوفر')} <span>•</span> ${pack||'عبوات متعددة'}</div>
      <div class="p-foot"><div class="price-wrap"><span class="price">${money(product.price)}</span><small>اسأل عن سعر الجملة</small></div>
        <button class="add-btn" data-add="${product.id}" title="أضف لقائمة الطلب" aria-label="أضف لقائمة الطلب">＋</button>
      </div>
    </div>
  </article>`;
}
function bindAddButtons(scope){
  (scope||document).querySelectorAll('[data-add]').forEach(button=>{
    if(button.dataset.bound) return;
    button.dataset.bound='1';
    button.addEventListener('click',event=>{
      event.preventDefault();
      const product=getProducts().find(item=>item.id===Number(button.dataset.add));
      if(product) addToCart(product.id,(product.sizes||[])[0]||'تحدد عند التواصل',1);
    });
  });
}

/* ---------- 3D tilt ---------- */
function initTilt(scope){
  (scope||document).querySelectorAll('.tilt').forEach(card=>{
    if(card.dataset.tiltBound) return; card.dataset.tiltBound='1';
    card.addEventListener('mousemove',event=>{
      const rect=card.getBoundingClientRect(), x=(event.clientX-rect.left)/rect.width-.5, y=(event.clientY-rect.top)/rect.height-.5;
      card.style.transform=`rotateY(${x*-7}deg) rotateX(${y*7}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave',()=>card.style.transform='');
  });
}

/* ---------- Reveal ---------- */
function initReveal(){
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible')); return; }
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}

/* ---------- Optional newsletter ---------- */
function initNewsletter(){
  const form=document.getElementById('newsletterForm'); if(!form) return;
  form.addEventListener('submit',event=>{
    event.preventDefault(); const email=form.email.value.trim(); if(!email) return;
    const subscribers=store.get('newsletter',[]); subscribers.push({email,date:new Date().toISOString().slice(0,10)});
    store.set('newsletter',subscribers); form.reset(); toast('شكرًا لاهتمامك بسورياكو');
  });
}

/* ---------- Contact form ---------- */
function initContact(){
  const form=document.getElementById('contactForm'); if(!form) return;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const data=new FormData(form);
    const message={
      id:Date.now(), name:String(data.get('name')||'').trim(), phone:String(data.get('phone')||'').trim(),
      email:String(data.get('email')||'').trim(), subject:String(data.get('subject')||'استفسار').trim(),
      body:String(data.get('message')||'').trim(), date:new Date().toISOString().slice(0,10)
    };
    const messages=getMessages(); messages.push(message); saveMessages(messages); form.reset();
    toast('فتحنا واتساب لإرسال رسالتك إلى سورياكو');
    openWhatsApp(`رسالة من نموذج موقع سورياكو\nالاسم: ${message.name}\nالهاتف: ${message.phone}\nالموضوع: ${message.subject}\nالرسالة: ${message.body}`);
  });
}

/* ---------- Shop filters ---------- */
function initShop(){
  const grid=document.getElementById('productsGrid'); if(!grid) return;
  const params=new URLSearchParams(location.search), products=getProducts();
  const priceValues=products.map(p=>p.price).filter(value=>value!==null && value!==undefined && value!=='' && Number.isFinite(Number(value))).map(Number);
  const priceRange=document.getElementById('fPrice'), priceLabel=document.getElementById('fPriceVal');
  const priceGroup=priceRange?.closest('.f-group');
  const priceMax=priceValues.length?Math.max(1,Math.ceil(Math.max(...priceValues)/10)*10):0;
  if(priceGroup && !priceValues.length) priceGroup.hidden=true;
  if(priceRange && priceMax){ priceRange.min='0'; priceRange.max=String(priceMax); priceRange.value=String(priceMax); }
  if(priceLabel && priceMax) priceLabel.textContent=`حتى ${money(priceMax)}`;
  const requestedCategory=params.get('cat')||'all';
  const state={q:params.get('q')||'',cat:CATEGORIES.some(category=>category.id===requestedCategory)?requestedCategory:'all',brands:new Set(),origins:new Set(),maxPrice:priceMax,sort:'featured',newOnly:false};
  const searchInput=document.getElementById('fSearch'), sortSelect=document.getElementById('fSort');
  const results=document.getElementById('resultsCount'), empty=document.getElementById('emptyState');
  const catBox=document.getElementById('fCats'), brandBox=document.getElementById('fBrands'), originBox=document.getElementById('fOrigins');

  function applyFilters(){
    let list=getProducts().filter(product=>{
      if(state.cat!=='all' && product.cat!==state.cat) return false;
      const searchable=[product.name,product.brand,product.origin,product.desc,catName(product.cat)].join(' ').toLocaleLowerCase();
      if(state.q && !searchable.includes(state.q.toLocaleLowerCase())) return false;
      if(state.brands.size && !state.brands.has(product.brand||'تشكيلة سورياكو')) return false;
      if(state.origins.size && !state.origins.has(product.origin||'غير محدد')) return false;
      if(priceMax && product.price!==null && product.price!==undefined && Number(product.price)>state.maxPrice) return false;
      if(state.newOnly && !product.newArrival) return false;
      return true;
    });
    if(state.sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'ar'));
    if(state.sort==='brand') list.sort((a,b)=>(a.brand||'').localeCompare(b.brand||'','ar'));
    if(state.sort==='price-asc') list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
    if(state.sort==='price-desc') list.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
    grid.innerHTML=list.map(productCard).join('');
    results.textContent=`${list.length} منتج في الكتالوج`;
    empty.hidden=list.length>0;
    bindAddButtons(grid); initTilt(grid);
  }

  catBox.innerHTML=`<label><input type="radio" name="cat" value="all" ${state.cat==='all'?'checked':''}> كل الفئات</label>`+
    CATEGORIES.map(category=>`<label><input type="radio" name="cat" value="${escapeHTML(category.id)}" ${state.cat===category.id?'checked':''}> ${escapeHTML(category.name)}</label>`).join('');
  catBox.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{state.cat=input.value;syncCategoryChips();applyFilters();}));

  const categoryChips=document.getElementById('categoryChips');
  function syncCategoryChips(){
    if(!categoryChips) return;
    categoryChips.querySelectorAll('[data-cat]').forEach(button=>{
      const selected=button.dataset.cat===state.cat;
      button.classList.toggle('active',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    catBox.querySelectorAll('input').forEach(input=>input.checked=input.value===state.cat);
  }
  if(categoryChips){
    const allCount=getProducts().length;
    categoryChips.innerHTML=`<button type="button" data-cat="all"><span>✦</span>كل المنتجات<small>${allCount}</small></button>`+
      CATEGORIES.map(category=>`<button type="button" data-cat="${escapeHTML(category.id)}"><span>${category.icon||'•'}</span>${escapeHTML(category.name)}<small>${getProducts().filter(product=>product.cat===category.id).length}</small></button>`).join('');
    categoryChips.addEventListener('click',event=>{
      const button=event.target.closest('[data-cat]');if(!button)return;
      state.cat=button.dataset.cat;syncCategoryChips();applyFilters();
    });
    syncCategoryChips();
  }

  const brands=[...new Set(products.map(p=>p.brand||'تشكيلة سورياكو'))].sort((a,b)=>a.localeCompare(b,'ar'));
  brandBox.innerHTML=brands.map(brand=>`<label><input type="checkbox" value="${escapeHTML(brand)}"> ${escapeHTML(brand)}</label>`).join('');
  brandBox.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{
    input.checked?state.brands.add(input.value):state.brands.delete(input.value); applyFilters();
  }));

  const origins=[...new Set(products.map(product=>product.origin||'غير محدد'))].sort((a,b)=>a.localeCompare(b,'ar'));
  originBox.innerHTML=origins.map(origin=>`<label><input type="checkbox" value="${escapeHTML(origin)}"> ${escapeHTML(origin)}</label>`).join('');
  originBox.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{
    input.checked?state.origins.add(input.value):state.origins.delete(input.value); applyFilters();
  }));

  if(searchInput){ searchInput.value=state.q; searchInput.addEventListener('input',()=>{state.q=searchInput.value.trim();applyFilters();}); }
  if(sortSelect){
    if(!priceMax) sortSelect.querySelectorAll('option[value^="price-"]').forEach(option=>option.hidden=true);
    sortSelect.addEventListener('change',()=>{state.sort=sortSelect.value;applyFilters();});
  }
  if(priceRange) priceRange.addEventListener('input',()=>{state.maxPrice=Number(priceRange.value);priceLabel.textContent=`حتى ${money(state.maxPrice)}`;applyFilters();});
  const newToggle=document.getElementById('fSale');
  if(newToggle) newToggle.addEventListener('change',()=>{state.newOnly=newToggle.checked;applyFilters();});
  document.getElementById('resetFilters').addEventListener('click',()=>{
    state.q='';state.cat='all';state.brands.clear();state.origins.clear();state.maxPrice=priceMax;state.sort='featured';state.newOnly=false;
    if(searchInput) searchInput.value=''; if(sortSelect) sortSelect.value='featured';
    if(priceRange && priceMax) priceRange.value=String(priceMax);
    if(priceLabel && priceMax) priceLabel.textContent=`حتى ${money(priceMax)}`;
    if(newToggle) newToggle.checked=false;
    catBox.querySelectorAll('input').forEach(input=>input.checked=input.value==='all');
    syncCategoryChips();
    brandBox.querySelectorAll('input').forEach(input=>input.checked=false);
    originBox.querySelectorAll('input').forEach(input=>input.checked=false);
    applyFilters();
  });
  applyFilters();
}

/* ---------- Product detail ---------- */
function initProduct(){
  const params=new URLSearchParams(location.search), product=getProducts().find(item=>item.id===Number(params.get('id')));
  const wrap=document.getElementById('productWrap'); if(!wrap) return;
  if(!product){wrap.innerHTML=`<div class="empty-state"><div class="big">🍿</div><h2>لم نعثر على هذا المنتج</h2><p>قد يكون الصنف غير موجود في التشكيلة الحالية.</p><a class="btn btn-primary" href="shop.html">العودة إلى المنتجات</a></div>`;return;}
  setWhatsAppContext(`مرحبًا سورياكو، أريد الاستفسار عن ${product.name}، والتوفر وقائمة الأسعار.`);
  const packages=Array.isArray(product.sizes)?product.sizes:[]; let selectedPackage=packages[0]||'تحدد عند التواصل', quantity=1;
  const related=getProducts().filter(item=>item.cat===product.cat && item.id!==product.id).slice(0,4);
  wrap.innerHTML=`
    <div class="product-layout">
      <div class="gallery">
        <div class="main-img"><img id="mainImg" src="${escapeHTML(product.img)}" alt="صورة توضيحية: ${escapeHTML(product.name)}"></div>
        <div class="image-note">الصورة لأغراض العرض وقد تختلف العبوة أو النكهة حسب الشحنة.</div>
      </div>
      <div class="p-info">
        <div class="product-kicker"><span class="cat">${escapeHTML(catName(product.cat))}</span><span class="brand-tag">${escapeHTML(product.brand||'تشكيلة سورياكو')}</span></div>
        <h1>${escapeHTML(product.name)}</h1>
        <p class="origin-line">المنشأ / التشكيلة: <b>${escapeHTML(product.origin||'حسب الدفعة')}</b></p>
        <div class="price-big">${money(product.price)}</div>
        <p class="price-explain">السعر والتوفر يحددان بعد معرفة الكمية ونوع الطلب.</p>
        <p class="desc">${escapeHTML(product.desc)}</p>
        ${packages.length?`<div class="opt-label">نوع العبوة المتاح:</div><div class="size-row" id="sizeRow">${packages.map((option,index)=>`<button type="button" data-size="${escapeHTML(option)}" class="${index===0?'sel':''}">${escapeHTML(option)}</button>`).join('')}</div>`:`<div class="pack-note"><b>تفاصيل العبوة</b><span>تؤكد حسب الصنف والكمية المتوفرة من سورياكو.</span></div>`}
        <div class="qty-row"><span class="quantity-label">الكمية المطلوبة</span>
          <div class="qty"><button type="button" id="qMinus" aria-label="إنقاص الكمية">−</button><span id="qVal">1</span><button type="button" id="qPlus" aria-label="زيادة الكمية">+</button></div>
          <span class="stock-note">التوفر يؤكد عند التواصل</span>
        </div>
        <div class="product-actions">
          <button class="btn btn-primary" id="addQuote" style="flex:1">＋ أضف لقائمة الطلب</button>
          <button class="btn btn-outline" id="askWhatsApp" style="flex:1">استفسر على واتساب ↗</button>
        </div>
        <div class="p-meta">
          <div>📦 <b>طلبات المتاجر:</b> أرسل الكمية المطلوبة لتأكيد عرض السعر.</div>
          <div>📍 <b>الموقع:</b> ${escapeHTML(BRAND.address)}</div>
          <div>📱 <b>الهاتف:</b> <a href="tel:+${BRAND.phone}">${escapeHTML(BRAND.phoneDisplay)}</a></div>
        </div>
      </div>
    </div>
    ${related.length?`<section class="related-section"><div class="section-head"><span class="tag">من الفئة نفسها</span><h2>قد يهمك أيضًا</h2></div><div class="products-grid">${related.map(productCard).join('')}</div></section>`:''}`;
  const sizeRow=document.getElementById('sizeRow');
  if(sizeRow) sizeRow.addEventListener('click',event=>{
    const button=event.target.closest('[data-size]'); if(!button) return;
    sizeRow.querySelectorAll('button').forEach(item=>item.classList.remove('sel'));
    button.classList.add('sel'); selectedPackage=button.dataset.size;
  });
  document.getElementById('qMinus').addEventListener('click',()=>{quantity=Math.max(1,quantity-1);document.getElementById('qVal').textContent=quantity;});
  document.getElementById('qPlus').addEventListener('click',()=>{
    const hasStock=product.stock!==null && product.stock!==undefined && product.stock!=='' && Number.isFinite(Number(product.stock));
    const limit=hasStock?Number(product.stock):9999;
    quantity=Math.min(limit,quantity+1);document.getElementById('qVal').textContent=quantity;
  });
  document.getElementById('addQuote').addEventListener('click',()=>addToCart(product.id,selectedPackage,quantity));
  document.getElementById('askWhatsApp').addEventListener('click',()=>openWhatsApp(`مرحبًا سورياكو، أستفسر عن:\n${product.name}\nتفاصيل العبوة: ${selectedPackage}\nالكمية المطلوبة: ${quantity}\nهل الصنف متوفر وما عرض السعر؟`));
  bindAddButtons(wrap);initTilt(wrap);
}

/* ---------- Quote cart ---------- */
function initCart(){
  const list=document.getElementById('cartItems'); if(!list) return;
  const cart=getCart(), products=getProducts();
  if(cart.length){
    const messageLines=cart.map(item=>{const product=products.find(entry=>entry.id===item.pid);return product?`• ${product.name} (${item.size}) × ${item.qty}`:'';}).filter(Boolean).join('\n');
    setWhatsAppContext(`مرحبًا سورياكو، أريد الاستفسار عن سعر وتوفر هذه الأصناف:\n${messageLines}`);
  }
  if(!cart.length){
    list.innerHTML=`<div class="empty-state"><div class="big">🛒</div><h2>قائمة الطلب فارغة</h2><p>أضف الأصناف التي تريد الاستفسار عن سعرها وتوفرها.</p><a class="btn btn-primary" href="shop.html">تصفح المنتجات</a></div>`;
    const summary=document.getElementById('cartSummary');if(summary) summary.hidden=true;return;
  }
  list.innerHTML=cart.map(item=>{
    const product=products.find(p=>p.id===item.pid); if(!product) return '';
    return `<div class="cart-item">
      <img src="${escapeHTML(product.img)}" alt="${escapeHTML(product.name)}">
      <div class="ci-info"><h3><a href="product.html?id=${product.id}">${escapeHTML(product.name)}</a></h3>
        <div class="ci-meta">${escapeHTML(product.brand||'سورياكو')} · العبوة: ${escapeHTML(item.size)}</div>
        <div class="qty" style="margin-top:.5rem"><button data-dec="${product.id}|${escapeHTML(item.size)}" aria-label="تقليل">−</button><span>${item.qty}</span><button data-inc="${product.id}|${escapeHTML(item.size)}" aria-label="زيادة">+</button></div>
      </div>
      <div class="cart-item-price"><b>${money(product.price)}</b><button class="remove-btn" data-rem="${product.id}|${escapeHTML(item.size)}">إزالة ×</button></div>
    </div>`;
  }).join('');
  document.getElementById('sumSub').textContent='يحدد بعد تأكيد الكمية';
  document.getElementById('sumShip').textContent='يؤكد حسب المدينة';
  document.getElementById('sumTotal').textContent=`${cart.length} أصناف · ${cartUnits()} وحدة`;
  if(list.dataset.bound) return; list.dataset.bound='1';
  list.addEventListener('click',event=>{
    const inc=event.target.closest('[data-inc]'),dec=event.target.closest('[data-dec]'),remove=event.target.closest('[data-rem]');
    const current=getCart();
    if(inc){const [pid,...rest]=inc.dataset.inc.split('|'),pkg=rest.join('|'),entry=current.find(item=>item.pid===Number(pid)&&item.size===pkg);if(entry)entry.qty++;saveCart(current);initCart();}
    if(dec){const [pid,...rest]=dec.dataset.dec.split('|'),pkg=rest.join('|'),entry=current.find(item=>item.pid===Number(pid)&&item.size===pkg);if(entry){entry.qty--;if(entry.qty<1)current.splice(current.indexOf(entry),1);}saveCart(current);initCart();}
    if(remove){const [pid,...rest]=remove.dataset.rem.split('|'),pkg=rest.join('|'),index=current.findIndex(item=>item.pid===Number(pid)&&item.size===pkg);if(index>-1)current.splice(index,1);saveCart(current);toast('تمت إزالة الصنف من قائمة الطلب');initCart();}
  });
}

/* ---------- Quote request checkout ---------- */
function initCheckout(){
  const form=document.getElementById('checkoutForm'); if(!form) return;
  const cart=getCart(), products=getProducts();
  if(!cart.length){location.href='shop.html';return;}
  const cartMessage=cart.map(item=>{const product=products.find(entry=>entry.id===item.pid);return product?`• ${product.name} (${item.size}) × ${item.qty}`:'';}).filter(Boolean).join('\n');
  setWhatsAppContext(`مرحبًا سورياكو، أريد عرض سعر لهذه القائمة:\n${cartMessage}`);
  const summary=document.getElementById('coItems');
  summary.innerHTML=cart.map(item=>{
    const product=products.find(p=>p.id===item.pid);
    return product?`<div class="quote-line"><span>${escapeHTML(product.name)}<small>${escapeHTML(item.size)} × ${item.qty}</small></span><b>${money(product.price)}</b></div>`:'';
  }).join('')+`<div class="quote-total"><span>الإجمالي</span><b>يحدد بعد تأكيد عرض السعر</b></div>`;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const fields=new FormData(form), orders=getOrders();
    const order={
      id:`SRQ-${Date.now().toString().slice(-6)}`, date:new Date().toISOString().slice(0,10),
      customer:String(fields.get('name')||'').trim(), business:String(fields.get('business')||'').trim(),
      phone:String(fields.get('phone')||'').trim(), city:String(fields.get('city')||'').trim(),
      address:String(fields.get('address')||'').trim(), notes:String(fields.get('notes')||'').trim(),
      items:cart.map(item=>{const p=products.find(product=>product.id===item.pid);return{pid:item.pid,name:p?.name||'منتج',brand:p?.brand||'',size:item.size,qty:item.qty,price:null};}),
      total:null,status:'new',type:'quote'
    };
    orders.unshift(order);saveOrders(orders);saveCart([]);
    const itemText=order.items.map(item=>`• ${item.name} (${item.size}) — كمية: ${item.qty}`).join('\n');
    const message=`طلب عرض سعر من موقع سورياكو\nرقم الطلب: ${order.id}\nالاسم: ${order.customer}\nالمحل/الشركة: ${order.business||'غير محدد'}\nالهاتف: ${order.phone}\nالمدينة: ${order.city}\nالعنوان: ${order.address||'غير محدد'}\nالأصناف:\n${itemText}\nملاحظات: ${order.notes||'لا يوجد'}`;
    const url=whatsappURL(message);
    document.getElementById('checkoutWrap').innerHTML=`<div class="success-box quote-success">
      <div class="check">✓</div><h2>تم تجهيز طلب عرض السعر</h2>
      <p>رقم الطلب <b>${escapeHTML(order.id)}</b>. لإرسال التفاصيل إلى فريق سورياكو، اضغط الزر أدناه. سيؤكد الفريق السعر والتوفر قبل اعتماد الطلب.</p>
      <a class="btn btn-green" href="${url}" target="_blank" rel="noopener">إرسال الطلب عبر واتساب ↗</a>
      <a class="btn btn-ghost" href="shop.html">العودة إلى المنتجات</a>
    </div>`;
    window.open(url,'_blank','noopener,noreferrer');
    window.scrollTo({top:0,behavior:'smooth'});
  });
}

/* ---------- Home page ---------- */
function initHome(){
  const featured=document.getElementById('featuredGrid');
  if(featured){
    const allProducts=getProducts();
    const picks=[...allProducts.filter(product=>product.newArrival),...allProducts.filter(product=>!product.newArrival)].slice(0,4);
    featured.innerHTML=picks.map(productCard).join('');bindAddButtons(featured);initTilt(featured);
  }
  const categories=document.getElementById('catGrid');
  if(categories){
    categories.innerHTML=CATEGORIES.map(category=>{
      const count=getProducts().filter(product=>product.cat===category.id).length;
      return `<a class="cat-card tilt" href="shop.html?cat=${encodeURIComponent(category.id)}"><img src="${escapeHTML(category.img)}" alt="${escapeHTML(category.name)}"><span class="category-icon" aria-hidden="true">${category.icon||'•'}</span><div class="info"><h3>${escapeHTML(category.name)}</h3><span>${count} أصناف في الكتالوج</span></div></a>`;
    }).join('');initTilt(categories);
  }
}
