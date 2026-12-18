/* ============ SORIACO — Syrian snacks & imported food catalog ============ */
const BRAND = {
  name: 'سورياكو',
  instagram: 'https://www.instagram.com/soriaco__homs',
  instagramHandle: '@soriaco__homs',
  facebook: 'https://www.facebook.com/share/1G9vyTcFEt/',
  phone: '963989104110',
  phoneDisplay: '+963 989 104 110',
  address: 'حمص — طريق حماة، إشارة مسجد خالد بن الوليد',
};

/* Migrate the one-time apparel demo, then normalize the snack-catalog preview. */
(function migrateOldCatalog(){
  try{
    const version=localStorage.getItem('soriaco_catalog_version');
    if(version!=='snacks-1' && version!=='snacks-2'){
      ['products','orders','messages','cart'].forEach(key=>localStorage.removeItem('soriaco_'+key));
    }else if(version==='snacks-1'){
      const products=JSON.parse(localStorage.getItem('soriaco_products')||'null');
      if(Array.isArray(products)){
        products.forEach(product=>{
          if(Array.isArray(product.sizes) && product.sizes.length && product.sizes.every(size=>['عبوة فردية','كرتونة','حبة'].includes(size))) product.sizes=[];
        });
        localStorage.setItem('soriaco_products',JSON.stringify(products));
      }
      const cart=JSON.parse(localStorage.getItem('soriaco_cart')||'null');
      if(Array.isArray(cart)){
        cart.forEach(item=>{if(['عبوة فردية','كرتونة','حبة'].includes(item.size)) item.size='تحدد عند التواصل';});
        localStorage.setItem('soriaco_cart',JSON.stringify(cart));
      }
    }
    localStorage.setItem('soriaco_catalog_version','snacks-2');
  }catch(_e){}
})();

const CATEGORIES = [
  { id:'chips', name:'شيبس ومقرمشات', icon:'🍟', img:'assets/img/chips-bag.jpg' },
  { id:'chocolate', name:'شوكولاتة', icon:'🍫', img:'assets/img/chocolate.jpg' },
  { id:'biscuits', name:'بسكويت وحلويات', icon:'🍪', img:'assets/img/biscuits.jpg' },
  { id:'noodles', name:'نودلز وأطعمة سريعة', icon:'🍜', img:'assets/img/noodles.jpg' },
];

/* Prices and stock are intentionally unfilled until SORIACO supplies its live list. */
const DEFAULT_PRODUCTS = [
  {
    id:1, name:'برينجلز — تشكيلة نكهات', brand:'Pringles', cat:'chips', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:'تشكيلة مستوردة',
    img:'assets/img/pringles.jpg',
    desc:'رقائق برينجلز المكدسة والمقرمشة. تتوفر النكهات والعبوات حسب الدفعة؛ تواصل معنا لتأكيد التشكيلة والسعر.'
  },
  {
    id:2, name:'مقرمشات مستوردة — تشكيلة متنوعة', brand:'تشكيلة سورياكو', cat:'chips', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:null,
    img:'assets/img/chips-spicy.jpg',
    desc:'أصناف شيبس ومقرمشات مستوردة. العلامات والنكهات وأحجام العبوات تتأكد حسب الشحنة المتوفرة.'
  },
  {
    id:3, name:'شيبس بطاطا — تشكيلة مستوردة', brand:'تشكيلة سورياكو', cat:'chips', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:null,
    img:'assets/img/chips-bag.jpg',
    desc:'أصناف متنوعة من رقائق البطاطا المستوردة. أرسل طلبك لنوافيك بالعلامات والنكهات المتوفرة حاليًا.'
  },
  {
    id:4, name:'مقرمشات خفيفة — خيارات متعددة', brand:'تشكيلة سورياكو', cat:'chips', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:null,
    img:'assets/img/chips-cheese.jpg',
    desc:'أصناف مقرمشات خفيفة ضمن تشكيلة المنتجات الغذائية المستوردة لدى سورياكو. اسألنا عن العلامة التجارية والعبوة المتوفرة.'
  },
  {
    id:5, name:'سنيكرز — شوكولاتة بالفول السوداني', brand:'Snickers', cat:'chocolate', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:'وصول حديث', newArrival:true,
    img:'assets/img/chocolate.jpg',
    desc:'شوكولاتة سنيكرز الشهيرة. أعلن حساب سورياكو عن وصول شحنة جديدة؛ تواصل لتأكيد الكمية والسعر الحالي.'
  },
  {
    id:6, name:'مارس — شوكولاتة بالكراميل', brand:'Mars', cat:'chocolate', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:'وصول حديث', newArrival:true,
    img:'assets/img/chocolate.jpg',
    desc:'ألواح مارس بالشوكولاتة والكراميل. أعلن حساب سورياكو عن وصول شحنة؛ الكميات والأسعار تؤكد عند التواصل.'
  },
  {
    id:7, name:'منتجات ETİ التركية — تشكيلة', brand:'ETİ', cat:'biscuits', origin:'تركيا',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:'تركي',
    img:'assets/img/biscuits.jpg',
    desc:'تشكيلة من منتجات ETİ التركية ضمن البضائع التي تصل إلى سورياكو. الأصناف والعبوات تختلف بحسب الشحنة.'
  },
  {
    id:8, name:'إندومي كوري — نودلز', brand:'Indomie', cat:'noodles', origin:'كوريا',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:'كوري',
    img:'assets/img/noodles.jpg',
    desc:'نودلز كورية سريعة التحضير؛ أعلن حساب سورياكو عن وصولها إلى المستودعات. تواصل لتأكيد النكهة والتوفر.'
  },
  {
    id:9, name:'شوكولاتة وحلويات مستوردة', brand:'تشكيلة سورياكو', cat:'chocolate', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:null,
    img:'assets/img/chocolate.jpg',
    desc:'أصناف متنوعة من الحلويات والشوكولاتة المستوردة. اطلب قائمة المنتجات المتاحة وأسعار الجملة.'
  },
  {
    id:10, name:'بسكويت مستورد — تشكيلة', brand:'تشكيلة سورياكو', cat:'biscuits', origin:'مستورد',
    price:null, oldPrice:null, rating:0, reviews:0, stock:null, badge:null,
    img:'assets/img/biscuits.jpg',
    desc:'بسكويت وحلويات ضمن تشكيلة المواد الغذائية المستوردة. الصور توضيحية وقد تختلف العبوة حسب المنتج المتوفر.'
  },
];

/* No sample orders/messages: CRM starts clean, without fabricated customer records. */
const SEED_ORDERS = [];
const SEED_MESSAGES = [];

const store = {
  get(key, fallback){
    try{ const v=localStorage.getItem('soriaco_'+key); return v!==null ? JSON.parse(v) : fallback; }
    catch(_e){ return fallback; }
  },
  set(key, value){ localStorage.setItem('soriaco_'+key, JSON.stringify(value)); }
};

function getProducts(){ return store.get('products', null) || DEFAULT_PRODUCTS; }
function saveProducts(list){ store.set('products', list); }
function getOrders(){
  let orders=store.get('orders', null);
  if(!orders){ orders=SEED_ORDERS; store.set('orders', orders); }
  return orders;
}
function saveOrders(list){ store.set('orders', list); }
function getMessages(){
  let messages=store.get('messages', null);
  if(!messages){ messages=SEED_MESSAGES; store.set('messages', messages); }
  return messages;
}
function saveMessages(list){ store.set('messages', list); }
function catName(id){ const c=CATEGORIES.find(item=>item.id===id); return c?c.name:id; }
function money(value){
  if(value===null || value===undefined || value==='' || !Number.isFinite(Number(value))) return 'يحدد عند الطلب';
  return new Intl.NumberFormat('ar-SY',{maximumFractionDigits:0}).format(Number(value))+' ل.س';
}
function starsHTML(r){ return r>0 ? '★'.repeat(Math.round(r)) : ''; }
