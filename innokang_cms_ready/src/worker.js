const COOKIE='innokang_admin';
const MAX_IMAGE=900*1024;
const IMAGE_DIR='innokang_cms_ready/public/uploads/';
const DEFAULT_CATEGORIES=['INJECTION & PUNCTURES','SURGICAL BLADE & SUTURES','GASTROENTEROLOGY SERIES','CIRCUMCISIONS','MEDICAL CLEANING','OTHERS'];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function sign(v,secret){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64u(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(v)))}
async function tokenValid(req,env){const raw=req.headers.get('Cookie')||'';const m=raw.match(new RegExp('(?:^|;\\s*)'+COOKIE+'=([^;]+)'));if(!m)return false;const [p,s]=m[1].split('.');if(!p||!s)return false;try{const expected=await sign(p,env.SESSION_SECRET);if(expected!==s)return false;const d=JSON.parse(new TextDecoder().decode(fromB64u(p)));return d.exp>Date.now()}catch{return false}}
const txt=(v,n=5000)=>String(v??'').trim().slice(0,n);
const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
async function githubRequest(env,path,options={}){if(!env.GITHUB_TOKEN)throw Error('尚未配置 GitHub 图片存储令牌（GITHUB_TOKEN）');const r=await fetch('https://api.github.com/repos/'+env.GITHUB_OWNER+'/'+env.GITHUB_REPO+'/contents/'+path,{...options,headers:{'Authorization':'Bearer '+env.GITHUB_TOKEN,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','content-type':'application/json',...(options.headers||{})}});const data=await r.json().catch(()=>({}));if(!r.ok)throw Error('GitHub 图片存储失败：'+(data.message||r.status));return data}
async function uploadImage(file,env){if(!(file instanceof File)||!file.size||file.size>MAX_IMAGE||!allowed[file.type])throw Error('图片必须为 JPG、PNG、WEBP 或 GIF，且不超过 900KB');const key=crypto.randomUUID()+'.'+allowed[file.type];const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));const content=btoa(binary);await githubRequest(env,IMAGE_DIR+key,{method:'PUT',body:JSON.stringify({message:'Upload product image '+key,content,branch:env.GITHUB_BRANCH||'main'})});return {key,type:file.type}}
async function deleteImage(key,env){}
async function products(env){const {results=[]}=await env.DB.prepare('SELECT p.*,c.name AS category FROM products p LEFT JOIN categories c ON p.category_id=c.id ORDER BY p.sort_order ASC,p.updated_at DESC').all();return results.map(p=>({...p,image_url:p.image_key?'https://raw.githubusercontent.com/'+env.GITHUB_OWNER+'/'+env.GITHUB_REPO+'/'+(env.GITHUB_BRANCH||'main')+'/'+IMAGE_DIR+p.image_key:''}))}
async function categories(env){const {results=[]}=await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order ASC,name ASC').all();return results}
async function settings(env){const {results=[]}=await env.DB.prepare('SELECT key,value FROM settings').all();return {...Object.fromEntries(results.map(x=>[x.key,x.value])),email:'maggiesongmeiyan@hotmail.com'}}
async function api(req,env,url){
 if(req.method==='POST'&&url.pathname==='/api/login'){const b=await req.json().catch(()=>({}));if(txt(b.username,100)!==env.ADMIN_USERNAME||String(b.password||'')!==env.ADMIN_PASSWORD)return json({error:'账号或密码不正确'},401);const p=b64u(new TextEncoder().encode(JSON.stringify({exp:Date.now()+8*60*60*1000,sub:b.username})));const s=await sign(p,env.SESSION_SECRET);return json({ok:true},200,{'set-cookie':`${COOKIE}=${p}.${s}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`})}
 if(url.pathname==='/api/logout'&&req.method==='POST')return json({ok:true},200,{'set-cookie':`${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`});
 if(url.pathname==='/api/public'&&req.method==='GET'){const [ps,cs,ss]=await Promise.all([products(env),categories(env),settings(env)]);return json({products:ps,categories:cs,settings:ss})}
 if(!await tokenValid(req,env))return json({error:'请先登录'},401);
 if(url.pathname==='/api/products'&&req.method==='GET')return json(await products(env));
 if(url.pathname==='/api/categories'&&req.method==='GET')return json(await categories(env));
 if(url.pathname==='/api/settings'&&req.method==='GET')return json(await settings(env));
 if(url.pathname==='/api/products'&&req.method==='POST'){const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let img;try{img=await uploadImage(f.get('image'),env)}catch(e){return json({error:e.message},400)}const id=crypto.randomUUID(),now=new Date().toISOString();try{await env.DB.prepare('INSERT INTO products(id,name,category_id,subcategory,specifications,description,name_zh,name_es,subcategory_zh,subcategory_es,specifications_zh,specifications_es,description_zh,description_es,image_key,image_type,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),img.key,img.type,Number(f.get('sort_order')||0),now,now).run()}catch(e){await deleteImage(img.key,env);throw e}return json({ok:true,id},201)}
 let m=url.pathname.match(/^\/api\/products\/([a-f0-9-]+)$/i);if(m&&req.method==='PUT'){const id=m[1],old=await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let key=old.image_key,type=old.image_type,newKey='';const file=f.get('image');if(file instanceof File&&file.size){try{const im=await uploadImage(file,env);key=im.key;type=im.type;newKey=im.key}catch(e){return json({error:e.message},400)}}await env.DB.prepare('UPDATE products SET name=?,category_id=?,subcategory=?,specifications=?,description=?,name_zh=?,name_es=?,subcategory_zh=?,subcategory_es=?,specifications_zh=?,specifications_es=?,description_zh=?,description_es=?,image_key=?,image_type=?,sort_order=?,updated_at=? WHERE id=?').bind(name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),key,type,Number(f.get('sort_order')||0),new Date().toISOString(),id).run();if(newKey&&old.image_key)await deleteImage(old.image_key,env);return json({ok:true})}
 if(m&&req.method==='DELETE'){const old=await env.DB.prepare('SELECT image_key FROM products WHERE id=?').bind(m[1]).first();if(!old)return json({error:'产品不存在'},404);await env.DB.prepare('DELETE FROM products WHERE id=?').bind(m[1]).run();await deleteImage(old.image_key,env);return json({ok:true})}
 m=url.pathname.match(/^\/api\/categories\/([a-f0-9-]+)$/i);if(url.pathname==='/api/categories'&&req.method==='POST'){const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO categories(id,name,sort_order,is_active) VALUES(?,?,?,1)').bind(id,name,Number(b.sort_order)||0).run();return json({ok:true,id},201)}
 if(m&&req.method==='PUT'){const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=? WHERE id=?').bind(name,Number(b.sort_order)||0,b.is_active===false?0:1,m[1]).run();return json({ok:true})}
 if(m&&req.method==='DELETE'){const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE category_id=?').bind(m[1]).first();if(count?.n)return json({error:'该分类下还有产品，请先移动或删除产品'},409);await env.DB.prepare('DELETE FROM categories WHERE id=?').bind(m[1]).run();return json({ok:true})}
 if(url.pathname==='/api/settings'&&req.method==='PUT'){const b=await req.json();const keys=['phone','whatsapp','email'];for(const k of keys){const v=txt(b[k],200);await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,v).run()}return json({ok:true})}
 return json({error:'Not found'},404)
}

const seoEscape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function pageSeo(url,env){
 const base='https://www.innokang.com';
 const categoryId=url.pathname==='/products.html'?url.searchParams.get('category'):'';
 const subcategory=url.pathname==='/products.html'?txt(url.searchParams.get('subcategory'),120):'';
 const productId=url.pathname==='/product.html'?url.searchParams.get('id'):'';
 if(categoryId){
  const c=await env.DB.prepare('SELECT * FROM categories WHERE id=? AND is_active=1').bind(categoryId).first();
  if(c){
   let list=(await products(env)).filter(p=>p.category_id===categoryId);
   if(subcategory)list=list.filter(p=>String(p.subcategory||'').toLowerCase().includes(subcategory.toLowerCase()));
   const name=c.name||'Medical Products';
   const descriptions={
    'cat-injection':'Explore injection pens, syringes, needles and related injection and puncture medical products from INNOKANG.',
    'cat-surgical':'Explore surgical blades, sutures and essential surgical supplies for healthcare professionals and distributors.',
    'cat-gastro':'Explore gastrointestinal and endoscopy medical devices, accessories and procedure products from INNOKANG.',
    'cat-circumcision':'Explore circumcision devices, kits and related medical products from INNOKANG.',
    'cat-cleaning':'Explore medical cleaning products and healthcare hygiene supplies from INNOKANG.',
    'cat-others':'Explore additional medical products and healthcare supplies from INNOKANG.'
   };
   const desc=(descriptions[categoryId]||('Explore '+name+' products and specifications from INNOKANG for professional healthcare buyers.'))+(subcategory?' Browse '+subcategory.toLowerCase()+' products and specifications.':'');
   const canonical=base+'/products.html?category='+encodeURIComponent(categoryId)+(subcategory?'&subcategory='+encodeURIComponent(subcategory):'');
   const pageName=name+(subcategory?' '+subcategory:'');
   const items=list.map(p=>'<a class="product-card" href="/product.html?id='+encodeURIComponent(p.id)+'"><img src="'+seoEscape(p.image_url||'')+'" alt="'+seoEscape(p.name)+'"><div class="product-card-body"><h3>'+seoEscape(p.name)+'</h3>'+(p.subcategory?'<p>'+seoEscape(p.subcategory)+'</p>':'')+(p.specifications?'<p class="product-spec">'+seoEscape(p.specifications)+'</p>':'')+'</div></a>').join('');
   return {title:pageName+' Medical Products | INNOKANG',description:desc,canonical,body:items||'<p>No products are currently listed in this category. Contact INNOKANG for more information.</p>',noindex:!list.length,heading:name+(subcategory?' - '+subcategory:''),subtitle:list.length+' products in this '+(subcategory?'subcategory':'category'),schema:{'@context':'https://schema.org','@type':'CollectionPage',name:pageName,description:desc,url:canonical,mainEntity:{'@type':'ItemList',numberOfItems:list.length,itemListElement:list.slice(0,100).map((p,i)=>({'@type':'ListItem',position:i+1,url:base+'/product.html?id='+encodeURIComponent(p.id),name:p.name}))}}};
  }
 }
 if(productId){
  const p=await env.DB.prepare('SELECT p.*,c.name AS category FROM products p LEFT JOIN categories c ON p.category_id=c.id WHERE p.id=?').bind(productId).first();
  if(p){
   const name=p.name||'Medical Product';
   const description=[p.description,p.specifications,p.subcategory,p.category].filter(Boolean).join(' | ').slice(0,500)||('Product information and specifications for '+name+' from INNOKANG.');
   const canonical=base+'/product.html?id='+encodeURIComponent(productId);
   const image=p.image_key?'https://raw.githubusercontent.com/'+env.GITHUB_OWNER+'/'+env.GITHUB_REPO+'/'+(env.GITHUB_BRANCH||'main')+'/'+IMAGE_DIR+p.image_key:'';
   const body='<div><img src="'+seoEscape(image)+'" alt="'+seoEscape(name)+'"></div><div class="detail-box"><a class="pill" href="/products.html?category='+encodeURIComponent(p.category_id||'')+'">'+seoEscape(p.category||'Medical Products')+'</a><h2>'+seoEscape(name)+'</h2>'+(p.subcategory?'<p><b>Subcategory:</b> '+seoEscape(p.subcategory)+'</p>':'')+(p.specifications?'<p><b>Specifications:</b><br>'+seoEscape(p.specifications)+'</p>':'')+'<p>'+seoEscape(p.description||'Please contact us for more product information.')+'</p><a class="btn" href="/contact.html?product='+encodeURIComponent(name)+'">Request a Quote</a></div>';
   return {title:name+' | '+(p.category||'Medical Products')+' | INNOKANG',description:description,canonical,body,heading:name,subtitle:'Product information for professional buyers and distributors.',schema:{'@context':'https://schema.org','@type':'Product',name,description,image:image||undefined,category:p.category||undefined,brand:{'@type':'Brand',name:'INNOKANG'},manufacturer:{'@type':'Organization',name:'INNOKANG',url:base}}};
  }
 }
 const path=url.pathname==='/'?'/':url.pathname;
 return {canonical:base+path};
}

const PRODUCT_MENU=`<a href="/">Home</a>
<div class="products-nav-item">
  <div class="products-nav-top"><a href="/products.html">Products</a><button class="products-toggle" type="button" aria-label="Show product categories" aria-expanded="false">⌄</button></div>
  <div class="products-dropdown" aria-label="Product categories">
    <div class="products-dropdown-heading"><div><span>INNOKANG PRODUCT PORTFOLIO</span><small>Medical products for professional healthcare partners</small></div><a href="/products.html">EXPLORE ALL PRODUCTS <b>↗</b></a></div>
    <div class="products-dropdown-grid">
      <a class="product-menu-card" href="/products.html?category=cat-injection">
        <img src="data:image/webp;base64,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
cPHCzfglQzyPUgukTcBsDpQAAAA=
" alt="Injection and puncture medical products" loading="lazy" decoding="async"/>
        <div class="product-menu-copy"><small>01 / INJECTION</small><strong>INJECTION &amp; PUNCTURES</strong><span>Injection devices, puncture products and related accessories.</span><div class="product-subcats" aria-label="Injection and puncture subcategories"><span>INJECTION PEN</span><span>SYRINGE</span><span>NEEDLES</span></div><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
      <a class="product-menu-card" href="/products.html?category=cat-surgical">
        <img src="https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&amp;fit=crop&amp;w=600&amp;q=80" alt="Surgical blades and sutures" loading="lazy"/>
        <div class="product-menu-copy"><small>02 / SURGICAL</small><strong>SURGICAL BLADE &amp; SUTURES</strong><span>Precision blades, sutures and essential surgical supplies.</span><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
      <a class="product-menu-card" href="/products.html?category=cat-gastro">
        <img src="https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&amp;fit=crop&amp;w=600&amp;q=80" alt="Gastroenterology medical devices" loading="lazy"/>
        <div class="product-menu-copy"><small>03 / ENDOSCOPY</small><strong>GASTROENTEROLOGY SERIES</strong><span>Endoscopic and gastrointestinal devices and accessories.</span><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
      <a class="product-menu-card" href="/products.html?category=cat-circumcision">
        <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&amp;fit=crop&amp;w=600&amp;q=80" alt="Circumcision medical devices" loading="lazy"/>
        <div class="product-menu-copy"><small>04 / PROCEDURE</small><strong>CIRCUMCISIONS</strong><span>Circumcision devices, kits and associated medical products.</span><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
      <a class="product-menu-card" href="/products.html?category=cat-cleaning">
        <img src="https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&amp;fit=crop&amp;w=600&amp;q=80" alt="Medical cleaning and healthcare supplies" loading="lazy"/>
        <div class="product-menu-copy"><small>05 / HYGIENE</small><strong>MEDICAL CLEANING</strong><span>Medical cleaning products and related healthcare supplies.</span><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
      <a class="product-menu-card" href="/products.html?category=cat-others">
        <img src="https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&amp;fit=crop&amp;w=600&amp;q=80" alt="Additional medical products" loading="lazy"/>
        <div class="product-menu-copy"><small>06 / MORE SOLUTIONS</small><strong>OTHERS</strong><span>Additional medical products to meet your sourcing needs.</span><em>EXPLORE CATEGORY <b>↗</b></em></div>
      </a>
    </div>
  </div>
</div>
<a href="/about.html">About Us</a><a href="/blog.html">Blog</a><a href="/contact.html">Contact</a>`;
const PRODUCT_MENU_CSS=`nav.site-links{display:flex;align-items:center;gap:25px;font-size:14px;color:#38546a}
nav.site-links>a:hover,.products-nav-top>a:hover{color:#087e9b}
.products-nav-item{position:relative;display:flex;align-items:center}
.products-nav-top{display:flex;align-items:center;gap:4px}
.products-nav-top>a{color:inherit}
.products-toggle{border:0;background:transparent;color:inherit;font:inherit;font-size:17px;line-height:1;padding:5px 3px;cursor:pointer}
.products-dropdown{display:none;position:absolute;top:calc(100% + 20px);left:50%;transform:translateX(-43%);width:min(930px,calc(100vw - 40px));padding:22px;background:#fff;border:1px solid #dce8ed;border-radius:16px;box-shadow:0 22px 58px rgba(13,38,59,.2);z-index:100;color:#183247}
.products-dropdown:before{content:"";position:absolute;left:0;right:0;top:-22px;height:22px}
.products-nav-item:hover .products-dropdown,.products-nav-item:focus-within .products-dropdown,.products-nav-item.is-open .products-dropdown{display:block}
.products-dropdown-heading{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:0 2px 16px;margin-bottom:15px;border-bottom:1px solid #e5edf1}
.products-dropdown-heading div{display:flex;flex-direction:column;gap:4px}
.products-dropdown-heading span{font-size:11px;letter-spacing:1.7px;font-weight:800;color:#087e9b}
.products-dropdown-heading small{font-size:12px;font-weight:400;letter-spacing:0;color:#718696}
.products-dropdown-heading>a{white-space:nowrap;font-size:10px;letter-spacing:.6px;font-weight:800;color:#087e9b}
.products-dropdown-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.product-menu-card{display:flex;flex-direction:column;min-width:0;overflow:hidden;border:1px solid #e3edf1;border-radius:11px;background:#fff;transition:transform .2s,box-shadow .2s,border-color .2s}
.product-menu-card:hover,.product-menu-card:focus{transform:translateY(-3px);border-color:#b9dce3;box-shadow:0 9px 22px rgba(18,48,74,.1);background:#fff}
.product-menu-card>img{display:block;width:100%;height:92px;object-fit:cover;background:#eaf3f6}
.product-menu-copy{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:11px 12px 12px}
.product-menu-copy>small{font-size:9px;letter-spacing:1.2px;font-weight:800;color:#087e9b}
.product-menu-copy>strong{font-size:11px;line-height:1.35;color:#12304a;letter-spacing:.15px}
.product-menu-copy>span{font-size:10px;line-height:1.45;color:#718696;min-height:29px}
.product-menu-copy>em{display:flex;align-items:center;gap:5px;margin-top:2px;font-style:normal;font-size:9px;font-weight:800;color:#087e9b;letter-spacing:.35px}
.product-subcats{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
.product-subcats span{display:inline-block;padding:4px 7px;border-radius:20px;background:#e7f6f7;border:1px solid #ccebed;color:#087e9b;font-size:8px;line-height:1.2;font-weight:800;letter-spacing:.25px}
.product-menu-copy>em b{font-size:12px}
@media(max-width:900px){.products-dropdown{width:min(760px,calc(100vw - 30px));left:50%;transform:translateX(-50%)}.products-dropdown-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){
 header .nav{height:auto;min-height:68px;flex-wrap:wrap;padding:12px 0}
 header .nav nav.site-links{order:3;width:100%;flex-wrap:wrap;gap:15px 20px;padding:8px 0}
 header .nav .navbtn{padding:9px 12px}
 .products-nav-item{display:block;flex:0 0 auto}
 .products-dropdown{position:fixed;top:125px;left:4%;right:4%;transform:none;width:92%;max-height:70vh;overflow:auto;margin-top:0;padding:14px}
 .products-dropdown-grid{grid-template-columns:1fr;gap:9px}
 .product-menu-card{display:grid;grid-template-columns:104px minmax(0,1fr);min-height:112px}
 .product-menu-card>img{height:100%;min-height:112px}
 .product-menu-copy{padding:9px 10px;gap:4px}
 .product-menu-copy>span{min-height:0}
 .products-nav-item:hover .products-dropdown{display:none}
 .products-nav-item.is-open .products-dropdown{display:block}.products-nav-item:focus-within:not(.is-open) .products-dropdown{display:none}
 .products-dropdown:before{display:none}
 .products-dropdown-heading{align-items:flex-start}
 .products-dropdown-heading>a{font-size:9px}
}`;
const PRODUCT_MENU_JS="document.querySelectorAll('.products-toggle').forEach(function(btn){btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var item=btn.closest('.products-nav-item');var open=item.classList.toggle('is-open');btn.setAttribute('aria-expanded',open?'true':'false');});});\ndocument.addEventListener('click',function(e){document.querySelectorAll('.products-nav-item.is-open').forEach(function(item){if(!item.contains(e.target)){item.classList.remove('is-open');var b=item.querySelector('.products-toggle');if(b)b.setAttribute('aria-expanded','false');}});});";
export default {async fetch(req,env){const url=new URL(req.url);
if(url.pathname==='/robots.txt'&&req.method==='GET')return new Response('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /media/\nSitemap: https://www.innokang.com/sitemap.xml\n',{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=3600','x-content-type-options':'nosniff'}});
if(url.pathname==='/sitemap.xml'&&req.method==='GET'){const [ps,cs]=await Promise.all([products(env),categories(env)]);const base='https://www.innokang.com';const entries=[['/', 'weekly','1.0'],['/products.html','weekly','0.9'],['/about.html','monthly','0.6'],['/contact.html','monthly','0.6'],['/blog.html','weekly','0.7'],['/injection-pen-guide.html','monthly','0.7'],['/surgical-blades-guide.html','monthly','0.7']];for(const c of cs){if(c.is_active===0||c.is_active==='0')continue;entries.push(['/products.html?category='+encodeURIComponent(c.id),'weekly','0.8']);const categoryProducts=ps.filter(p=>p.category_id===c.id);if(!categoryProducts.length)continue;const subs=[...new Set(categoryProducts.map(p=>String(p.subcategory||'').trim()).filter(Boolean))];for(const sub of subs){entries.push(['/products.html?category='+encodeURIComponent(c.id)+'&subcategory='+encodeURIComponent(sub),'weekly','0.75']);}}for(const p of ps){if(p.is_active===0||p.is_active==='0')continue;entries.push(['/product.html?id='+encodeURIComponent(p.id),'weekly','0.8']);}const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.map(([path,freq,priority])=>'<url><loc>'+esc(base+path)+'</loc><changefreq>'+freq+'</changefreq><priority>'+priority+'</priority></url>').join('\n')+'\n</urlset>';return new Response(xml,{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600','x-content-type-options':'nosniff'}});}
if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/media/')){try{return await api(req,env,url)}catch(e){return json({error:'服务器处理失败，请检查 D1 数据库、迁移及 GitHub 图片存储配置',detail:env.ENVIRONMENT==='development'?String(e):undefined},500)}}if(url.pathname==='/admin'||url.pathname==='/admin/')return env.ASSETS.fetch(new Request(new URL('/admin.html',url),req));const response=await env.ASSETS.fetch(req);if(!response.headers.get('content-type')?.includes('text/html'))return response;const seo=await pageSeo(url,env);const seoHead=(seo.schema?'<meta property="og:type" content="'+(url.pathname==='/product.html'?'product':'website')+'"><meta property="og:title" content="'+seoEscape(seo.title)+'"><meta property="og:description" content="'+seoEscape(seo.description)+'"><script type="application/ld+json">'+JSON.stringify(seo.schema)+'</script>':'')+(seo.noindex?'<meta name="robots" content="noindex,follow">':'');const rewrite=new HTMLRewriter().on('img[src="/assets/injection-pens.webp"]',{element(e){e.setAttribute('src','https://raw.githubusercontent.com/maggiegofor100-hub/innokang-website1/main/innokang_cms_ready/public/assets/injection-pens.webp');e.setAttribute('alt','INJECTION & PUNCTURES — laboratory product range');}}).on('header nav',{element(e){e.setAttribute('class','site-links');e.setAttribute('aria-label','Main navigation');e.setInnerContent(PRODUCT_MENU,{html:true});}}).on('head',{element(e){e.append('<style>'+PRODUCT_MENU_CSS+'</style>',{html:true});e.append('<link rel="canonical" href="'+seoEscape(seo.canonical)+'">'+seoHead,{html:true});}}).on('meta[name="description"]',{element(e){if(seo.description)e.setAttribute('content',seoEscape(seo.description));}}).on('title',{element(e){if(seo.title)e.setInnerContent(seoEscape(seo.title));}}).on('.page-hero h1',{element(e){if(seo.heading)e.setInnerContent(seoEscape(seo.heading));}}).on('body',{element(e){e.append('<script>'+PRODUCT_MENU_JS+'</script>',{html:true});}});if(seo.body&&url.pathname==='/product.html')rewrite.on('#detail',{element(e){e.setInnerContent(seo.body,{html:true});}});if(seo.body&&url.pathname==='/products.html')rewrite.on('#catalogue',{element(e){e.setInnerContent(seo.body,{html:true});}}).on('#results-title',{element(e){e.setInnerContent(seoEscape(seo.heading));}}).on('#results-subtitle',{element(e){e.setInnerContent(seoEscape(seo.subtitle));}});if(url.pathname==='/products.html'){rewrite.on('body',{element(e){e.append(`<script>(function(){function ensure(){var card=document.querySelector('.category-select[data-category="cat-injection"]');if(!card)return;var article=card.closest('.category-card');if(!article)return;var visual=article.querySelector('.category-visual');if(visual){var img=visual.querySelector('img');if(!img){img=document.createElement('img');visual.appendChild(img);}img.src="data:image/webp;base64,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\ncPHCzfglQzyPUgukTcBsDpQAAAA=\n";img.alt='INJECTION & PUNCTURES — laboratory product range';img.loading='eager';img.decoding='async';var mark=visual.querySelector('.category-mark');if(mark)mark.style.display='none';}var box=article.querySelector('.category-subcats');if(!box){box=document.createElement('div');box.className='category-subcats';box.setAttribute('aria-label','Subcategories');article.appendChild(box);}['INJECTION PEN','SYRINGE','NEEDLES'].forEach(function(sub){var exists=Array.from(box.querySelectorAll('.subcategory-btn')).some(function(b){return String(b.dataset.subcategory||'').toUpperCase()===sub;});if(exists)return;var b=document.createElement('button');b.type='button';b.className='subcategory-btn';b.dataset.category='cat-injection';b.dataset.subcategory=sub;b.textContent=sub;box.appendChild(b);});}var grid=document.getElementById('category-grid');if(grid)new MutationObserver(ensure).observe(grid,{childList:true,subtree:true});ensure();setTimeout(ensure,250);setTimeout(ensure,1000);document.addEventListener('click',function(ev){var b=ev.target.closest('.subcategory-btn[data-category="cat-injection"]');if(!b)return;ev.preventDefault();ev.stopImmediatePropagation();location.href='/products.html?category=cat-injection&subcategory='+encodeURIComponent(b.dataset.subcategory);},true);})();<\\/script>`,{html:true});}});}if(url.pathname==='/'){rewrite.on('body',{element(e){e.append('<script>(function(){var card=Array.from(document.querySelectorAll("article.cat")).find(function(c){var h=c.querySelector("h3");return h&&h.textContent.trim().toUpperCase()==="INJECTION & PUNCTURES";});if(!card)return;var box=card.querySelector(".subcats");if(!box){box=document.createElement("div");box.className="subcats";var p=card.querySelector(".catbody p");if(p&&p.parentNode)p.parentNode.insertBefore(box,p.nextSibling);else card.querySelector(".catbody").appendChild(box);}box.innerHTML="<a href=\"/products.html?category=cat-injection&amp;subcategory=INJECTION%20PEN\">INJECTION PEN</a><a href=\"/products.html?category=cat-injection&amp;subcategory=SYRINGE\">SYRINGE</a><a href=\"/products.html?category=cat-injection&amp;subcategory=NEEDLES\">NEEDLES</a>";})();<\\/script>',{html:true});}});const newHero="linear-gradient(90deg,rgba(7,35,57,.88) 0%,rgba(7,54,75,.56) 48%,rgba(5,69,89,.18) 100%),url('https://strapi.merillife.com/uploads/vwn9_Ob3u8oa_E_Fr_L_Rf_Xt_U_8bef30cdea.jpg') center 48%/cover";rewrite.on('.hero',{element(e){e.setAttribute('style','background:'+newHero)}});rewrite.on('article.cat img[onerror]',{element(e){e.removeAttribute('onerror');e.setAttribute('src','/assets/injection-pens.webp');e.setAttribute('alt','Injection pen medical products');e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});rewrite.on('.cat img',{element(e){e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});rewrite.on('.aboutimg',{element(e){e.setAttribute('src','https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1100&q=85');e.setAttribute('alt','Medical professionals preparing surgical instruments');e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});}return rewrite.transform(response)}};
