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
const PRODUCT_MENU=`<a href="/">Home</a>
<div class="products-nav-item">
  <div class="products-nav-top"><a href="/products.html">Products</a><button class="products-toggle" type="button" aria-label="Show product categories" aria-expanded="false">⌄</button></div>
  <div class="products-dropdown" aria-label="Product categories">
    <div class="products-dropdown-heading"><div><span>INNOKANG PRODUCT PORTFOLIO</span><small>Medical products for professional healthcare partners</small></div><a href="/products.html">EXPLORE ALL PRODUCTS <b>↗</b></a></div>
    <div class="products-dropdown-grid">
      <a class="product-menu-card" href="/products.html?category=cat-injection">
        <img src="https://raw.githubusercontent.com/maggiegofor100-hub/innokang-website1/main/innokang_cms_ready/public/assets/injection-pens.webp" alt="Injection and puncture medical products" loading="lazy" decoding="async"/>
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
export default {async fetch(req,env){const url=new URL(req.url);if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/media/')){try{return await api(req,env,url)}catch(e){return json({error:'服务器处理失败，请检查 D1 数据库、迁移及 GitHub 图片存储配置',detail:env.ENVIRONMENT==='development'?String(e):undefined},500)}}if(url.pathname==='/admin'||url.pathname==='/admin/')return env.ASSETS.fetch(new Request(new URL('/admin.html',url),req));const response=await env.ASSETS.fetch(req);if(!response.headers.get('content-type')?.includes('text/html'))return response;const rewrite=new HTMLRewriter().on('img[src="/assets/injection-pens.webp"]',{element(e){e.setAttribute('src','https://raw.githubusercontent.com/maggiegofor100-hub/innokang-website1/main/innokang_cms_ready/public/assets/injection-pens.webp');e.setAttribute('alt','INJECTION & PUNCTURES — laboratory product range');}}).on('header nav',{element(e){e.setAttribute('class','site-links');e.setAttribute('aria-label','Main navigation');e.setInnerContent(PRODUCT_MENU,{html:true});}}).on('head',{element(e){e.append('<style>'+PRODUCT_MENU_CSS+'</style>',{html:true});}}).on('body',{element(e){e.append('<script>'+PRODUCT_MENU_JS+'</script>',{html:true});}});if(url.pathname==='/products.html'){rewrite.on('body',{element(e){e.append(`<script>(function(){function ensure(){var card=document.querySelector('.category-select[data-category="cat-injection"]');if(!card)return;var article=card.closest('.category-card');if(!article)return;var box=article.querySelector('.category-subcats');if(!box){box=document.createElement('div');box.className='category-subcats';box.setAttribute('aria-label','Subcategories');article.appendChild(box);}['INJECTION PEN','SYRINGE','NEEDLES'].forEach(function(sub){var exists=Array.from(box.querySelectorAll('.subcategory-btn')).some(function(b){return String(b.dataset.subcategory||'').toUpperCase()===sub;});if(exists)return;var b=document.createElement('button');b.type='button';b.className='subcategory-btn';b.dataset.category='cat-injection';b.dataset.subcategory=sub;b.textContent=sub;box.appendChild(b);});}var grid=document.getElementById('category-grid');if(grid)new MutationObserver(ensure).observe(grid,{childList:true,subtree:true});ensure();setTimeout(ensure,250);setTimeout(ensure,1000);document.addEventListener('click',function(ev){var b=ev.target.closest('.subcategory-btn[data-category="cat-injection"]');if(!b)return;ev.preventDefault();ev.stopImmediatePropagation();location.href='/products.html?category=cat-injection&subcategory='+encodeURIComponent(b.dataset.subcategory);},true);})();<\\/script>`,{html:true});}});}if(url.pathname==='/'){rewrite.on('body',{element(e){e.append('<script>(function(){var card=Array.from(document.querySelectorAll("article.cat")).find(function(c){var h=c.querySelector("h3");return h&&h.textContent.trim().toUpperCase()==="INJECTION & PUNCTURES";});if(!card)return;var box=card.querySelector(".subcats");if(!box){box=document.createElement("div");box.className="subcats";var p=card.querySelector(".catbody p");if(p&&p.parentNode)p.parentNode.insertBefore(box,p.nextSibling);else card.querySelector(".catbody").appendChild(box);}box.innerHTML="<span>INJECTION PEN</span><span>SYRINGE</span><span>NEEDLES</span>";})();<\\/script>',{html:true});}});const newHero="linear-gradient(90deg,rgba(7,35,57,.88) 0%,rgba(7,54,75,.56) 48%,rgba(5,69,89,.18) 100%),url('https://strapi.merillife.com/uploads/vwn9_Ob3u8oa_E_Fr_L_Rf_Xt_U_8bef30cdea.jpg') center 48%/cover";rewrite.on('.hero',{element(e){e.setAttribute('style','background:'+newHero)}});rewrite.on('article.cat img[onerror]',{element(e){e.removeAttribute('onerror');e.setAttribute('src','/assets/injection-pens.webp');e.setAttribute('alt','Injection pen medical products');e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});rewrite.on('.cat img',{element(e){e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});rewrite.on('.aboutimg',{element(e){e.setAttribute('src','https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1100&q=85');e.setAttribute('alt','Medical professionals preparing surgical instruments');e.setAttribute('loading','lazy');e.setAttribute('decoding','async');}});}return rewrite.transform(response)}};
