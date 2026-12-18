/* ============ SORIACO — Data Layer ============ */
const CATEGORIES = [
  { id:'hoodies',   name:'هوديز',    img:'assets/img/hoodie-cyan.jpg' },
  { id:'tshirts',   name:'تيشيرتات', img:'assets/img/tshirt-white.jpg' },
  { id:'jackets',   name:'جواكيت',   img:'assets/img/jacket.jpg' },
  { id:'accessories',name:'إكسسوارات',img:'assets/img/cap.jpg' },
];

const DEFAULT_PRODUCTS = [
  { id:1, name:'هودي SORIACO سماوي', cat:'hoodies', price:45, oldPrice:60, rating:4.8, reviews:132, stock:24, badge:'جديد', colors:['#29B6D8','#FFFFFF','#0B2A3A'], sizes:['S','M','L','XL','XXL'], img:'assets/img/hoodie-cyan.jpg', desc:'هودي قطني فاخر بلون سماوي مميز، خامة ناعمة وثقيلة تناسب الشتاء، قصّة عصرية مريحة مع جيب كنغر وقبعة مبطنة.' },
  { id:2, name:'هودي SORIACO أخضر', cat:'hoodies', price:45, oldPrice:null, rating:4.7, reviews:98, stock:18, badge:null, colors:['#1E8E4E','#0B2A3A','#29B6D8'], sizes:['S','M','L','XL'], img:'assets/img/hoodie-green.jpg', desc:'هودي أخضر غامق بأسلوب ستريت وير، قطن 100% بوزن 400 غرام، طبعة شعار SORIACO على الصدر.' },
  { id:3, name:'تيشيرت SORIACO أبيض', cat:'tshirts', price:25, oldPrice:35, rating:4.6, reviews:210, stock:60, badge:'الأكثر مبيعًا', colors:['#FFFFFF','#29B6D8','#1E8E4E'], sizes:['S','M','L','XL','XXL'], img:'assets/img/tshirt-white.jpg', desc:'تيشيرت قطن خفيف بقصّة مثالية، لون أبيض نقي يناسب كل الإطلالات، طباعة شعار أمامية أنيقة.' },
  { id:4, name:'جاكيت شتوي كحلي', cat:'jackets', price:85, oldPrice:110, rating:4.9, reviews:76, stock:12, badge:'خصم 23%', colors:['#0B2A3A','#1E8E4E'], sizes:['M','L','XL','XXL'], img:'assets/img/jacket.jpg', desc:'جاكيت بافير مقاوم للماء والبرد، حشوة دافئة خفيفة، سحّاب معدني وجيوب عملية. خيارك الأول للشتاء.' },
  { id:5, name:'كاب SORIACO سماوي', cat:'accessories', price:18, oldPrice:null, rating:4.5, reviews:64, stock:40, badge:null, colors:['#29B6D8','#FFFFFF','#1E8E4E'], sizes:['قياس واحد'], img:'assets/img/cap.jpg', desc:'كاب رياضي بقماش متين وقابل للتعديل، شعار مطرّز أمامي، يضيف لمسة عصرية لأي إطلالة.' },
  { id:6, name:'حذاء رياضي أبيض/سماوي', cat:'accessories', price:65, oldPrice:80, rating:4.7, reviews:88, stock:15, badge:'جديد', colors:['#FFFFFF','#29B6D8'], sizes:['40','41','42','43','44','45'], img:'assets/img/sneakers.jpg', desc:'حذاء رياضي خفيف ومريح بنعل مرن، تصميم أبيض مع لمسات سماوية، مثالي للمشي والجري اليومي.' },
  { id:7, name:'حقيبة ظهر خضراء', cat:'accessories', price:55, oldPrice:null, rating:4.6, reviews:52, stock:20, badge:null, colors:['#1E8E4E','#0B2A3A'], sizes:['قياس واحد'], img:'assets/img/backpack.jpg', desc:'حقيبة ظهر عملية بسعة كبيرة، جيب مبطن للابتوب، خامة مقاومة للماء وأحزمة مريحة للظهر.' },
  { id:8, name:'بنطلون رياضي كحلي', cat:'tshirts', price:35, oldPrice:45, rating:4.5, reviews:71, stock:30, badge:null, colors:['#0B2A3A','#1E8E4E','#29B6D8'], sizes:['S','M','L','XL'], img:'assets/img/sweatpants.jpg', desc:'بنطلون جوجر مريح بخصر مطاطي وجيوب جانبية، قماش قطني ناعم مناسب للرياضة والاستخدام اليومي.' },
];

const SEED_ORDERS = [
  { id:'SR-1001', date:'2026-12-10', customer:'أحمد الحمصي', phone:'+963 933 000 111', city:'حمص', items:[{pid:1,name:'هودي SORIACO سماوي',size:'L',qty:1,price:45}], total:45, status:'delivered', pay:'cash' },
  { id:'SR-1002', date:'2026-12-12', customer:'سارة العلي', phone:'+963 944 000 222', city:'دمشق', items:[{pid:3,name:'تيشيرت SORIACO أبيض',size:'M',qty:2,price:25},{pid:5,name:'كاب SORIACO سماوي',size:'قياس واحد',qty:1,price:18}], total:68, status:'shipped', pay:'cash' },
  { id:'SR-1003', date:'2026-12-15', customer:'محمد خالد', phone:'+963 955 000 333', city:'حلب', items:[{pid:4,name:'جاكيت شتوي كحلي',size:'XL',qty:1,price:85}], total:85, status:'processing', pay:'card' },
  { id:'SR-1004', date:'2026-12-16', customer:'ليان حسن', phone:'+963 966 000 444', city:'حمص', items:[{pid:2,name:'هودي SORIACO أخضر',size:'M',qty:1,price:45},{pid:8,name:'بنطلون رياضي كحلي',size:'L',qty:1,price:35}], total:80, status:'new', pay:'cash' },
  { id:'SR-1005', date:'2026-12-17', customer:'عمر الشامي', phone:'+963 977 000 555', city:'اللاذقية', items:[{pid:6,name:'حذاء رياضي أبيض/سماوي',size:'43',qty:1,price:65}], total:65, status:'new', pay:'card' },
  { id:'SR-1006', date:'2026-12-17', customer:'نور الدين', phone:'+963 988 000 666', city:'حمص', items:[{pid:7,name:'حقيبة ظهر خضراء',size:'قياس واحد',qty:1,price:55}], total:55, status:'new', pay:'cash' },
];

const SEED_MESSAGES = [
  { id:1, name:'ريم خليل', email:'reem@example.com', subject:'استفسار عن المقاسات', body:'مرحبًا، هل تتوفر مقاسات كبيرة للهودي الأخضر؟ شكرًا لكم.', date:'2026-12-16' },
  { id:2, name:'يوسف ناصر', email:'yousef@example.com', subject:'الشحن إلى حلب', body:'كم تستغرق مدة الشحن إلى مدينة حلب؟ وهل يوجد دفع عند الاستلام؟', date:'2026-12-17' },
];

/* ---------- Storage helpers ---------- */
const store = {
  get(key, fallback){ try{ const v = localStorage.getItem('soriaco_'+key); return v ? JSON.parse(v) : fallback; }catch(e){ return fallback; } },
  set(key, val){ localStorage.setItem('soriaco_'+key, JSON.stringify(val)); }
};

function getProducts(){
  const custom = store.get('products', null);
  return custom || DEFAULT_PRODUCTS;
}
function saveProducts(list){ store.set('products', list); }
function getOrders(){
  let o = store.get('orders', null);
  if(!o){ o = SEED_ORDERS; store.set('orders', o); }
  return o;
}
function saveOrders(list){ store.set('orders', list); }
function getMessages(){
  let m = store.get('messages', null);
  if(!m){ m = SEED_MESSAGES; store.set('messages', m); }
  return m;
}
function saveMessages(list){ store.set('messages', list); }

function catName(id){ const c = CATEGORIES.find(c=>c.id===id); return c ? c.name : id; }
function money(n){ return '$' + Number(n).toFixed(0); }
function starsHTML(r){
  const full = Math.round(r);
  return '★★★★★'.slice(0,full) + '<span style="opacity:.3">' + '★★★★★'.slice(0,5-full) + '</span>';
}
