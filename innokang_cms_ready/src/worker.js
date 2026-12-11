const COOKIE='innokang_admin';
const MAX_IMAGE=900*1024;
const IMAGE_DIR='innokang_cms_ready/public/uploads/';
const DEFAULT_CATEGORIES=['INJECTION & PUNCTURES','SURGICAL BLADE & SUTURES','GASTROENTEROLOGY SERIES','CIRCUMCISIONS','MEDICAL CLEANING','OTHERS'];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function sign(v,secret){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64u(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(v)))}
const fromHex=s=>Uint8Array.from(String(s||'').match(/.{2}/g)||[],x=>parseInt(x,16));
async function passwordHash(password,saltHex){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:fromHex(saltHex),iterations:120000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
}
async function tokenValid(req,env){
 const raw=req.headers.get('Cookie')||'';
 const m=raw.match(new RegExp('(?:^|;\\\\s*)'+COOKIE+'=([^;]+)'));
 if(!m)return false;
 const [p,s]=m[1].split('.');
 if(!p||!s)return false;
 try{
  const auth=await env.DB.prepare('SELECT session_secret FROM admin_auth WHERE id=1').first();
  if(!auth?.session_secret)return false;
  const expected=await sign(p,auth.session_secret);
  if(expected!==s)return false;
  const d=JSON.parse(new TextDecoder().decode(fromB64u(p)));
  return d.exp>Date.now();
 }catch{return false}
}
const txt=(v,n=5000)=>String(v??'').trim().slice(0,n);
const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
async function uploadImage(file,env){
 if(!(file instanceof File)||!file.size||file.size>MAX_IMAGE||!allowed[file.type])throw Error('图片必须为 JPG、PNG、WEBP 或 GIF，且不超过 900KB');
 const key='db-'+crypto.randomUUID();
 const bytes=new Uint8Array(await file.arrayBuffer());
 await env.DB.prepare('INSERT INTO product_images(id,content_type,data,created_at) VALUES(?,?,?,?)')
  .bind(key,file.type,bytes,new Date().toISOString()).run();
 return {key,type:file.type};
}
async function deleteImage(key,env){
 if(!key||!String(key).startsWith('db-'))return;
 await env.DB.prepare('DELETE FROM product_images WHERE id=?').bind(key).run();
}
async function products(env){const {results=[]}=await env.DB.prepare('SELECT p.*,c.name AS category FROM products p LEFT JOIN categories c ON p.category_id=c.id ORDER BY p.sort_order ASC,p.updated_at DESC').all();return results.map(p=>({...p,image_url:imageUrl(p,env)}))}
async function categories(env){const {results=[]}=await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order ASC,name ASC').all();return results}
async function settings(env){const {results=[]}=await env.DB.prepare('SELECT key,value FROM settings').all();return Object.fromEntries(results.map(x=>[x.key,x.value]))}
async function api(req,env,url){
 if(req.method==='POST'&&url.pathname==='/api/login'){
  const b=await req.json().catch(()=>({}));
  const auth=await env.DB.prepare('SELECT password_salt,password_hash,session_secret FROM admin_auth WHERE id=1').first();
  if(txt(b.username,100)!==env.ADMIN_USERNAME||!auth||await passwordHash(String(b.password||''),auth.password_salt)!==auth.password_hash)return json({error:'账号或密码不正确'},401);
  const p=b64u(new TextEncoder().encode(JSON.stringify({exp:Date.now()+8*60*60*1000,sub:b.username})));
  const s=await sign(p,auth.session_secret);
  return json({ok:true},200,{'set-cookie':`${COOKIE}=${p}.${'const COOKIE='innokang_admin';
const MAX_IMAGE=900*1024;
const IMAGE_DIR='innokang_cms_ready/public/uploads/';
const DEFAULT_CATEGORIES=['INJECTION & PUNCTURES','SURGICAL BLADE & SUTURES','GASTROENTEROLOGY SERIES','CIRCUMCISIONS','MEDICAL CLEANING','OTHERS'];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function sign(v,secret){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64u(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(v)))}
const fromHex=s=>Uint8Array.from(String(s||'').match(/.{2}/g)||[],x=>parseInt(x,16));
async function passwordHash(password,saltHex){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:fromHex(saltHex),iterations:120000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
}
async function tokenValid(req,env){
 const raw=req.headers.get('Cookie')||'';
 const m=raw.match(new RegExp('(?:^|;\\\\s*)'+COOKIE+'=([^;]+)'));
 if(!m)return false;
 const [p,s]=m[1].split('.');
 if(!p||!s)return false;
 try{
  const auth=await env.DB.prepare('SELECT session_secret FROM admin_auth WHERE id=1').first();
  if(!auth?.session_secret)return false;
  const expected=await sign(p,auth.session_secret);
  if(expected!==s)return false;
  const d=JSON.parse(new TextDecoder().decode(fromB64u(p)));
  return d.exp>Date.now();
 }catch{return false}
}
const txt=(v,n=5000)=>String(v??'').trim().slice(0,n);
const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
async function uploadImage(file,env){
 if(!(file instanceof File)||!file.size||file.size>MAX_IMAGE||!allowed[file.type])throw Error('图片必须为 JPG、PNG、WEBP 或 GIF，且不超过 900KB');
 const key='db-'+crypto.randomUUID();
 const bytes=new Uint8Array(await file.arrayBuffer());
 await env.DB.prepare('INSERT INTO product_images(id,content_type,data,created_at) VALUES(?,?,?,?)')
  .bind(key,file.type,bytes,new Date().toISOString()).run();
 return {key,type:file.type};
}
async function deleteImage(key,env){
 if(!key||!String(key).startsWith('db-'))return;
 await env.DB.prepare('DELETE FROM product_images WHERE id=?').bind(key).run();
}
async function products(env){const {results=[]}=await env.DB.prepare('SELECT p.*,c.name AS category FROM products p LEFT JOIN categories c ON p.category_id=c.id ORDER BY p.sort_order ASC,p.updated_at DESC').all();return results.map(p=>({...p,image_url:imageUrl(p,env)}))}
async function categories(env){const {results=[]}=await env.DB.prepare('SELECT * FROM categories ORDER BY sort_order ASC,name ASC').all();return results}
async function settings(env){const {results=[]}=await env.DB.prepare('SELECT key,value FROM settings').all();return Object.fromEntries(results.map(x=>[x.key,x.value]))}
async function api(req,env,url){
 if(req.method==='POST'&&url.pathname==='/api/login'){const b=await req.json().catch(()=>({}));if(txt(b.username,100)!==env.ADMIN_USERNAME||String(b.password||'')!==env.ADMIN_PASSWORD)return json({error:'账号或密码不正确'},401);const p=b64u(new TextEncoder().encode(JSON.stringify({exp:Date.now()+8*60*60*1000,sub:b.username})));const s=await sign(p,env.SESSION_SECRET);return json({ok:true},200,{'set-cookie':`${COOKIE}=${p}.${s}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`})}
 if(url.pathname==='/api/logout'&&req.method==='POST')return json({ok:true},200,{'set-cookie':`${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`});
 if(url.pathname.startsWith('/media/')&&req.method==='GET'){
  const mediaKey=decodeURIComponent(url.pathname.slice('/media/'.length));
  if(!/^db-[a-f0-9-]+$/i.test(mediaKey))return new Response('Not found',{status:404});
  const image=await env.DB.prepare('SELECT content_type,data FROM product_images WHERE id=?').bind(mediaKey).first();
  if(!image)return new Response('Not found',{status:404});
  return new Response(image.data,{headers:{'content-type':image.content_type||'application/octet-stream','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}});
 }
 if(url.pathname==='/api/public'&&req.method==='GET'){const [ps,cs,ss]=await Promise.all([products(env),categories(env),settings(env)]);return json({products:ps,categories:cs,settings:ss})}
 if(!await tokenValid(req,env))return json({error:'请先登录'},401);
 if(url.pathname==='/api/products'&&req.method==='GET')return json(await products(env));
 if(url.pathname==='/api/categories'&&req.method==='GET')return json(await categories(env));
 if(url.pathname==='/api/settings'&&req.method==='GET')return json(await settings(env));
 if(url.pathname==='/api/products'&&req.method==='POST'){const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let img;try{img=await uploadImage(f.get('image'),env)}catch(e){return json({error:e.message},400)}const id=crypto.randomUUID(),now=new Date().toISOString();try{await env.DB.prepare('INSERT INTO products(id,name,category_id,subcategory,specifications,description,name_zh,name_es,subcategory_zh,subcategory_es,specifications_zh,specifications_es,description_zh,description_es,image_key,image_type,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),img.key,img.type,Number(f.get('sort_order')||0),now,now).run()}catch(e){await deleteImage(img.key,env);throw e}return json({ok:true,id},201)}
 let m=url.pathname.match(/^\/api\/products\/([^/]+)$/i);if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]),old=await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let key=old.image_key,type=old.image_type,newKey='';const file=f.get('image');if(file instanceof File&&file.size){try{const im=await uploadImage(file,env);key=im.key;type=im.type;newKey=im.key}catch(e){return json({error:e.message},400)}}await env.DB.prepare('UPDATE products SET name=?,category_id=?,subcategory=?,specifications=?,description=?,name_zh=?,name_es=?,subcategory_zh=?,subcategory_es=?,specifications_zh=?,specifications_es=?,description_zh=?,description_es=?,image_key=?,image_type=?,sort_order=?,updated_at=? WHERE id=?').bind(name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),key,type,Number(f.get('sort_order')||0),new Date().toISOString(),id).run();if(newKey&&old.image_key)await deleteImage(old.image_key,env);return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const old=await env.DB.prepare('SELECT image_key FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();await deleteImage(old.image_key,env);return json({ok:true})}
 m=url.pathname.match(/^\/api\/categories\/([^/]+)$/i);if(url.pathname==='/api/categories'&&req.method==='POST'){const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO categories(id,name,sort_order,is_active) VALUES(?,?,?,1)').bind(id,name,Number(b.sort_order)||0).run();return json({ok:true,id},201)}
 if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]);const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=? WHERE id=?').bind(name,Number(b.sort_order)||0,b.is_active===false?0:1,id).run();return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE category_id=?').bind(id).first();if(count?.n)return json({error:'该分类下还有产品，请先移动或删除产品'},409);await env.DB.prepare('DELETE FROM categories WHERE id=?').bind(id).run();return json({ok:true})}
 if(url.pathname==='/api/settings'&&req.method==='PUT'){const b=await req.json();const keys=['phone','whatsapp','email'];for(const k of keys){const v=txt(b[k],200);await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,v).run()}return json({ok:true})}
 return json({error:'Not found'},404)
}

const siteOrigin = 'https://www.innokang.com';
const staticPages = ['/', '/products', '/about', '/contact', '/blog', '/injection-pen-guide', '/surgical-blades-guide'];
const injectionCategory = 'cat-injection';
const injectionSubcategories = ['INJECTION PEN', 'SYRINGE', 'NEEDLES'];
const categoryDescriptions = {
  [injectionCategory]: 'Explore injection pens, syringes, needles and related injection and puncture products from INNOKANG.',
  'cat-surgical': 'Explore surgical blades, sutures and essential surgical supplies from INNOKANG.',
  'cat-gastro': 'Explore gastrointestinal and endoscopy devices and accessories from INNOKANG.',
  'cat-circumcision': 'Explore circumcision devices, kits and related medical products from INNOKANG.',
  'cat-cleaning': 'Explore medical cleaning products and healthcare hygiene supplies from INNOKANG.',
  'cat-others': 'Explore additional medical products and healthcare supplies from INNOKANG.'
};
const injectionDescriptions = {
  'INJECTION PEN': 'Browse empty injection pen devices and review product specifications for medical device sourcing.',
  SYRINGE: 'Contact INNOKANG about syringe specifications, availability and wholesale enquiries.',
  NEEDLES: 'Contact INNOKANG about medical needle specifications, availability and wholesale enquiries.'
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const isPublished = (item) => item.is_active !== 0 && item.is_active !== '0';
const productPath = (id) => '/product?id=' + encodeURIComponent(id);
const categoryPath = (id, subcategory = '') => '/products?category=' + encodeURIComponent(id) +
  (subcategory ? '&subcategory=' + encodeURIComponent(subcategory) : '');
const subcategoryName = (value) => String(value ?? '').trim();
const subcategoryKey = (value) => subcategoryName(value).toUpperCase();
const imageUrl = (product) => product.image_key
  ? (String(product.image_key).startsWith('db-')
    ? '/media/' + encodeURIComponent(product.image_key)
    : '/uploads/' + encodeURIComponent(product.image_key))
  : '';

function categorySubcategories(categoryId, catalog) {
  const names = categoryId === injectionCategory ? [...injectionSubcategories] : [];
  const known = new Set(names.map(subcategoryKey));
  for (const product of catalog) {
    const name = subcategoryName(product.subcategory);
    const key = subcategoryKey(name);
    if (!key || known.has(key)) continue;
    names.push(name);
    known.add(key);
  }
  return names;
}

async function sitemap(env) {
  const [allProducts, allCategories] = await Promise.all([products(env), categories(env)]);
  const activeCategories = allCategories.filter(isPublished);
  const categoryIds = new Set(activeCategories.map(category => category.id));
  const catalog = allProducts.filter(product => isPublished(product) && categoryIds.has(product.category_id));
  const paths = [...staticPages];
  for (const category of activeCategories) {
    const listed = catalog.filter(product => product.category_id === category.id);
    if (!listed.length) continue;
    paths.push(categoryPath(category.id));
    const keys = new Set(listed.map(product => subcategoryKey(product.subcategory)));
    for (const subcategory of categorySubcategories(category.id, listed)) {
      if (keys.has(subcategoryKey(subcategory))) paths.push(categoryPath(category.id, subcategory));
    }
  }
  paths.push(...catalog.map(product => productPath(product.id)));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '<url><loc>' + escapeHtml(siteOrigin + path) + '</loc></url>').join('\n') + '\n</urlset>';
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff'
    }
  });
}

async function categoryPage(url, env, categoryId) {
  const category = await env.DB.prepare('SELECT name FROM categories WHERE id=? AND is_active=1').bind(categoryId).first();
  if (!category) return null;

  const catalog = (await products(env)).filter(product => product.category_id === categoryId && isPublished(product));
  const subcategories = categorySubcategories(categoryId, catalog);
  const requested = subcategoryName(url.searchParams.get('subcategory'));
  const subcategory = requested && subcategories.find(name => subcategoryKey(name) === subcategoryKey(requested));
  if (requested && !subcategory) return null;

  const selected = subcategory ? catalog.filter(product => subcategoryKey(product.subcategory) === subcategoryKey(subcategory)) : catalog;
  const name = category.name || 'Medical Products';
  const canonical = siteOrigin + categoryPath(categoryId, subcategory);
  const description = (categoryId === injectionCategory && subcategory && injectionDescriptions[subcategory]) ||
    (subcategory ? 'Explore ' + subcategory.toLowerCase() + ' products and specifications from INNOKANG.' :
      categoryDescriptions[categoryId] || 'Explore ' + name.toLowerCase() + ' products and specifications from INNOKANG.');
  const title = subcategory ? subcategory + ' | ' + name : name;
  const links = subcategories.map(label => '<a class="subcategory-btn" href="' +
    escapeHtml(categoryPath(categoryId, label)) + '"' + (label === subcategory ? ' aria-current="page"' : '') +
    '>' + escapeHtml(label) + '</a>').join('');
  const subcategoryNav = links ? '<nav class="category-subcats" aria-label="Subcategories">' + links + '</nav>' : '';
  const cards = selected.map(product => '<a class="product-card" href="' + productPath(product.id) + '">' +
    (product.image_url ? '<img loading="lazy" src="' + escapeHtml(product.image_url) +
      '" alt="' + escapeHtml(product.name) + '">' : '') +
    '<div class="product-card-body"><h3>' + escapeHtml(product.name) + '</h3>' +
    (product.specifications ? '<p class="product-spec">' + escapeHtml(product.specifications) + '</p>' : '') +
    '</div></a>').join('');
  return {
    title: title + ' | INNOKANG',
    heading: subcategory || name,
    description,
    canonical,
    noindex: !selected.length,
    body: cards || '<div class="empty">No products are currently listed in this category. Please contact us for more information.</div>',
    subcategoryNav,
    subtitle: selected.length + (selected.length === 1 ? ' product' : ' products') +
      (subcategory ? ' in this subcategory' : ' in this category'),
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: selected.length,
        itemListElement: selected.slice(0, 100).map((product, index) => ({
          '@type': 'ListItem', position: index + 1, url: siteOrigin + productPath(product.id), name: product.name
        }))
      }
    }
  };
}

async function productPage(env, id) {
  const product = await env.DB.prepare(
    'SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=? AND c.is_active=1'
  ).bind(id).first();
  if (!product || !isPublished(product)) return null;

  const name = product.name || 'Medical Product';
  const description = String(product.description || product.specifications ||
    ('Product information and specifications for ' + name + ' from INNOKANG.')).replace(/\s+/g, ' ').trim();
  const canonical = siteOrigin + productPath(id);
  const photo = imageUrl(product, env);
  const body = '<div>' + (photo ? '<img src="' + escapeHtml(photo) + '" alt="' + escapeHtml(name) + '">' : '') +
    '</div><div class="detail-box"><a class="pill" href="' + categoryPath(product.category_id) + '">' +
    escapeHtml(product.category || 'Medical Products') + '</a><h2>' + escapeHtml(name) + '</h2>' +
    (product.specifications ? '<p><b>Specifications:</b><br>' + escapeHtml(product.specifications) + '</p>' : '') +
    '<p>' + escapeHtml(product.description || 'Please contact us for more product information.') + '</p></div>';
  return {
    title: name + ' | ' + (product.category || 'Medical Products') + ' | INNOKANG',
    heading: name,
    description: description.length > 165 ? description.slice(0, 164).replace(/\s+\S*$/, '') + '…' : description,
    canonical,
    body,
    schema: {
      '@context': 'https://schema.org', '@type': 'Product', name, description, url: canonical,
      image: photo || undefined, category: product.category,
      brand: { '@type': 'Brand', name: 'INNOKANG' }
    }
  };
}

function rewritePage(response, page, pathname) {
  const writer = new HTMLRewriter().on('head', {
    element(head) {
      head.append('<link rel="canonical" href="' + escapeHtml(page.canonical) + '">', { html: true });
      if (!page.schema) return;
      const type = pathname === '/product' ? 'product' : 'website';
      head.append(
        '<meta property="og:type" content="' + type + '">' +
        '<meta property="og:title" content="' + escapeHtml(page.title) + '">' +
        '<meta property="og:description" content="' + escapeHtml(page.description) + '">' +
        '<script type="application/ld+json">' + JSON.stringify(page.schema).replace(/</g, '\\u003c') + '</script>',
        { html: true }
      );
    }
  });
  if (page.title) {
    writer.on('title', { element(title) { title.setInnerContent(page.title); } })
      .on('meta[name="description"]', {
        element(meta) { meta.setAttribute('content', escapeHtml(page.description)); }
      })
      .on('.page-hero h1', { element(heading) { heading.setInnerContent(page.heading); } })
      .on(pathname === '/product' ? '#detail' : '#catalogue', {
        element(catalogue) { catalogue.setInnerContent(page.body, { html: true }); }
      });
    if (pathname === '/products') {
      writer.on('body', { element(body) { body.setAttribute('class', 'category-view'); } })
        .on('#back-categories', { element(link) { link.removeAttribute('hidden'); } })
        .on('#results-title', { element(heading) { heading.setInnerContent(page.heading); } })
        .on('#results-subtitle', { element(subtitle) { subtitle.setInnerContent(page.subtitle); } })
        .on('#catalogue', {
          element(catalogue) { catalogue.before(page.subcategoryNav, { html: true }); }
        });
    }
  }
  const rewritten = writer.transform(response);
  const headers = new Headers(rewritten.headers);
  headers.delete('etag');
  headers.delete('last-modified');
  if (page.title) headers.set('cache-control', 'no-cache');
  if (page.noindex) headers.set('x-robots-tag', 'noindex');
  return new Response(rewritten.body, { status: rewritten.status, headers });
}

async function handleRequest(req, env) {
  const url = new URL(req.url);
  const { pathname } = url;
  if (pathname.startsWith('/api/') || pathname.startsWith('/media/')) {
    try {
      return await api(req, env, url);
    } catch (error) {
      return json({
        error: '服务器处理失败，请检查 D1 数据库及图片存储配置',
        detail: env.ENVIRONMENT === 'development' ? String(error) : undefined
      }, 500);
    }
  }
  if (req.method === 'HEAD' && ([...staticPages, '/product', '/sitemap.xml', '/robots.txt'].includes(pathname))) {
    const response = await handleRequest(new Request(req, { method: 'GET' }), env);
    await response.body?.cancel();
    return new Response(null, response);
  }
  if ((pathname === '/admin' || pathname === '/admin/') && req.method === 'GET') {
    const adminUrl = new URL('/admin.html', url);
    const asset = await env.ASSETS.fetch(new Request(adminUrl, { method: 'GET', headers: req.headers }));
    const headers = new Headers(asset.headers);
    headers.set('cache-control', 'no-store');
    headers.set('x-robots-tag', 'noindex, nofollow');
    return new Response(asset.body, { status: asset.status, headers });
  }
  if (pathname === '/admin.html') return Response.redirect(new URL('/admin', url), 302);
  if (pathname === '/robots.txt' && req.method === 'GET') {
    return new Response('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /media/\nSitemap: ' +
      siteOrigin + '/sitemap.xml\n', {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=3600',
        'x-content-type-options': 'nosniff'
      }
    });
  }
  if (pathname === '/sitemap.xml' && req.method === 'GET') return sitemap(env);

  if (req.method !== 'GET' || (!staticPages.includes(pathname) && pathname !== '/product')) {
    return env.ASSETS.fetch(req);
  }

  const categoryId = pathname === '/products' && url.searchParams.get('category');
  const productId = pathname === '/product' && url.searchParams.get('id');
  const page = categoryId ? await categoryPage(url, env, categoryId) :
    pathname === '/product' ? (productId && await productPage(env, productId)) :
      { canonical: siteOrigin + pathname };
  if (!page) return new Response('Page not found', { status: 404 });

  // Validators from the static HTML template do not represent the rewritten page.
  const assetHeaders = new Headers(req.headers);
  assetHeaders.delete('if-none-match');
  assetHeaders.delete('if-modified-since');
  const assetUrl = new URL(req.url);
  if (pathname !== '/' && !pathname.includes('.')) assetUrl.pathname = pathname + '.html';
  const response = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: req.method, headers: assetHeaders }));
  return response.ok ? rewritePage(response, page, pathname) : response;
}

export default { fetch: handleRequest };
'}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`})
 }
 if(url.pathname==='/api/logout'&&req.method==='POST')return json({ok:true},200,{'set-cookie':`${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`});
 if(url.pathname.startsWith('/media/')&&req.method==='GET'){
  const mediaKey=decodeURIComponent(url.pathname.slice('/media/'.length));
  if(!/^db-[a-f0-9-]+$/i.test(mediaKey))return new Response('Not found',{status:404});
  const image=await env.DB.prepare('SELECT content_type,data FROM product_images WHERE id=?').bind(mediaKey).first();
  if(!image)return new Response('Not found',{status:404});
  return new Response(image.data,{headers:{'content-type':image.content_type||'application/octet-stream','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}});
 }
 if(url.pathname==='/api/public'&&req.method==='GET'){const [ps,cs,ss]=await Promise.all([products(env),categories(env),settings(env)]);return json({products:ps,categories:cs,settings:ss})}
 if(!await tokenValid(req,env))return json({error:'请先登录'},401);
 if(url.pathname==='/api/products'&&req.method==='GET')return json(await products(env));
 if(url.pathname==='/api/categories'&&req.method==='GET')return json(await categories(env));
 if(url.pathname==='/api/settings'&&req.method==='GET')return json(await settings(env));
 if(url.pathname==='/api/products'&&req.method==='POST'){const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let img;try{img=await uploadImage(f.get('image'),env)}catch(e){return json({error:e.message},400)}const id=crypto.randomUUID(),now=new Date().toISOString();try{await env.DB.prepare('INSERT INTO products(id,name,category_id,subcategory,specifications,description,name_zh,name_es,subcategory_zh,subcategory_es,specifications_zh,specifications_es,description_zh,description_es,image_key,image_type,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),img.key,img.type,Number(f.get('sort_order')||0),now,now).run()}catch(e){await deleteImage(img.key,env);throw e}return json({ok:true,id},201)}
 let m=url.pathname.match(/^\/api\/products\/([^/]+)$/i);if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]),old=await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let key=old.image_key,type=old.image_type,newKey='';const file=f.get('image');if(file instanceof File&&file.size){try{const im=await uploadImage(file,env);key=im.key;type=im.type;newKey=im.key}catch(e){return json({error:e.message},400)}}await env.DB.prepare('UPDATE products SET name=?,category_id=?,subcategory=?,specifications=?,description=?,name_zh=?,name_es=?,subcategory_zh=?,subcategory_es=?,specifications_zh=?,specifications_es=?,description_zh=?,description_es=?,image_key=?,image_type=?,sort_order=?,updated_at=? WHERE id=?').bind(name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),key,type,Number(f.get('sort_order')||0),new Date().toISOString(),id).run();if(newKey&&old.image_key)await deleteImage(old.image_key,env);return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const old=await env.DB.prepare('SELECT image_key FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();await deleteImage(old.image_key,env);return json({ok:true})}
 m=url.pathname.match(/^\/api\/categories\/([^/]+)$/i);if(url.pathname==='/api/categories'&&req.method==='POST'){const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO categories(id,name,sort_order,is_active) VALUES(?,?,?,1)').bind(id,name,Number(b.sort_order)||0).run();return json({ok:true,id},201)}
 if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]);const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=? WHERE id=?').bind(name,Number(b.sort_order)||0,b.is_active===false?0:1,id).run();return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE category_id=?').bind(id).first();if(count?.n)return json({error:'该分类下还有产品，请先移动或删除产品'},409);await env.DB.prepare('DELETE FROM categories WHERE id=?').bind(id).run();return json({ok:true})}
 if(url.pathname==='/api/settings'&&req.method==='PUT'){const b=await req.json();const keys=['phone','whatsapp','email'];for(const k of keys){const v=txt(b[k],200);await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,v).run()}return json({ok:true})}
 return json({error:'Not found'},404)
}

const siteOrigin = 'https://www.innokang.com';
const staticPages = ['/', '/products', '/about', '/contact', '/blog', '/injection-pen-guide', '/surgical-blades-guide'];
const injectionCategory = 'cat-injection';
const injectionSubcategories = ['INJECTION PEN', 'SYRINGE', 'NEEDLES'];
const categoryDescriptions = {
  [injectionCategory]: 'Explore injection pens, syringes, needles and related injection and puncture products from INNOKANG.',
  'cat-surgical': 'Explore surgical blades, sutures and essential surgical supplies from INNOKANG.',
  'cat-gastro': 'Explore gastrointestinal and endoscopy devices and accessories from INNOKANG.',
  'cat-circumcision': 'Explore circumcision devices, kits and related medical products from INNOKANG.',
  'cat-cleaning': 'Explore medical cleaning products and healthcare hygiene supplies from INNOKANG.',
  'cat-others': 'Explore additional medical products and healthcare supplies from INNOKANG.'
};
const injectionDescriptions = {
  'INJECTION PEN': 'Browse empty injection pen devices and review product specifications for medical device sourcing.',
  SYRINGE: 'Contact INNOKANG about syringe specifications, availability and wholesale enquiries.',
  NEEDLES: 'Contact INNOKANG about medical needle specifications, availability and wholesale enquiries.'
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const isPublished = (item) => item.is_active !== 0 && item.is_active !== '0';
const productPath = (id) => '/product?id=' + encodeURIComponent(id);
const categoryPath = (id, subcategory = '') => '/products?category=' + encodeURIComponent(id) +
  (subcategory ? '&subcategory=' + encodeURIComponent(subcategory) : '');
const subcategoryName = (value) => String(value ?? '').trim();
const subcategoryKey = (value) => subcategoryName(value).toUpperCase();
const imageUrl = (product) => product.image_key
  ? (String(product.image_key).startsWith('db-')
    ? '/media/' + encodeURIComponent(product.image_key)
    : '/uploads/' + encodeURIComponent(product.image_key))
  : '';

function categorySubcategories(categoryId, catalog) {
  const names = categoryId === injectionCategory ? [...injectionSubcategories] : [];
  const known = new Set(names.map(subcategoryKey));
  for (const product of catalog) {
    const name = subcategoryName(product.subcategory);
    const key = subcategoryKey(name);
    if (!key || known.has(key)) continue;
    names.push(name);
    known.add(key);
  }
  return names;
}

async function sitemap(env) {
  const [allProducts, allCategories] = await Promise.all([products(env), categories(env)]);
  const activeCategories = allCategories.filter(isPublished);
  const categoryIds = new Set(activeCategories.map(category => category.id));
  const catalog = allProducts.filter(product => isPublished(product) && categoryIds.has(product.category_id));
  const paths = [...staticPages];
  for (const category of activeCategories) {
    const listed = catalog.filter(product => product.category_id === category.id);
    if (!listed.length) continue;
    paths.push(categoryPath(category.id));
    const keys = new Set(listed.map(product => subcategoryKey(product.subcategory)));
    for (const subcategory of categorySubcategories(category.id, listed)) {
      if (keys.has(subcategoryKey(subcategory))) paths.push(categoryPath(category.id, subcategory));
    }
  }
  paths.push(...catalog.map(product => productPath(product.id)));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '<url><loc>' + escapeHtml(siteOrigin + path) + '</loc></url>').join('\n') + '\n</urlset>';
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff'
    }
  });
}

async function categoryPage(url, env, categoryId) {
  const category = await env.DB.prepare('SELECT name FROM categories WHERE id=? AND is_active=1').bind(categoryId).first();
  if (!category) return null;

  const catalog = (await products(env)).filter(product => product.category_id === categoryId && isPublished(product));
  const subcategories = categorySubcategories(categoryId, catalog);
  const requested = subcategoryName(url.searchParams.get('subcategory'));
  const subcategory = requested && subcategories.find(name => subcategoryKey(name) === subcategoryKey(requested));
  if (requested && !subcategory) return null;

  const selected = subcategory ? catalog.filter(product => subcategoryKey(product.subcategory) === subcategoryKey(subcategory)) : catalog;
  const name = category.name || 'Medical Products';
  const canonical = siteOrigin + categoryPath(categoryId, subcategory);
  const description = (categoryId === injectionCategory && subcategory && injectionDescriptions[subcategory]) ||
    (subcategory ? 'Explore ' + subcategory.toLowerCase() + ' products and specifications from INNOKANG.' :
      categoryDescriptions[categoryId] || 'Explore ' + name.toLowerCase() + ' products and specifications from INNOKANG.');
  const title = subcategory ? subcategory + ' | ' + name : name;
  const links = subcategories.map(label => '<a class="subcategory-btn" href="' +
    escapeHtml(categoryPath(categoryId, label)) + '"' + (label === subcategory ? ' aria-current="page"' : '') +
    '>' + escapeHtml(label) + '</a>').join('');
  const subcategoryNav = links ? '<nav class="category-subcats" aria-label="Subcategories">' + links + '</nav>' : '';
  const cards = selected.map(product => '<a class="product-card" href="' + productPath(product.id) + '">' +
    (product.image_url ? '<img loading="lazy" src="' + escapeHtml(product.image_url) +
      '" alt="' + escapeHtml(product.name) + '">' : '') +
    '<div class="product-card-body"><h3>' + escapeHtml(product.name) + '</h3>' +
    (product.specifications ? '<p class="product-spec">' + escapeHtml(product.specifications) + '</p>' : '') +
    '</div></a>').join('');
  return {
    title: title + ' | INNOKANG',
    heading: subcategory || name,
    description,
    canonical,
    noindex: !selected.length,
    body: cards || '<div class="empty">No products are currently listed in this category. Please contact us for more information.</div>',
    subcategoryNav,
    subtitle: selected.length + (selected.length === 1 ? ' product' : ' products') +
      (subcategory ? ' in this subcategory' : ' in this category'),
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: selected.length,
        itemListElement: selected.slice(0, 100).map((product, index) => ({
          '@type': 'ListItem', position: index + 1, url: siteOrigin + productPath(product.id), name: product.name
        }))
      }
    }
  };
}

async function productPage(env, id) {
  const product = await env.DB.prepare(
    'SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=? AND c.is_active=1'
  ).bind(id).first();
  if (!product || !isPublished(product)) return null;

  const name = product.name || 'Medical Product';
  const description = String(product.description || product.specifications ||
    ('Product information and specifications for ' + name + ' from INNOKANG.')).replace(/\s+/g, ' ').trim();
  const canonical = siteOrigin + productPath(id);
  const photo = imageUrl(product, env);
  const body = '<div>' + (photo ? '<img src="' + escapeHtml(photo) + '" alt="' + escapeHtml(name) + '">' : '') +
    '</div><div class="detail-box"><a class="pill" href="' + categoryPath(product.category_id) + '">' +
    escapeHtml(product.category || 'Medical Products') + '</a><h2>' + escapeHtml(name) + '</h2>' +
    (product.specifications ? '<p><b>Specifications:</b><br>' + escapeHtml(product.specifications) + '</p>' : '') +
    '<p>' + escapeHtml(product.description || 'Please contact us for more product information.') + '</p></div>';
  return {
    title: name + ' | ' + (product.category || 'Medical Products') + ' | INNOKANG',
    heading: name,
    description: description.length > 165 ? description.slice(0, 164).replace(/\s+\S*$/, '') + '…' : description,
    canonical,
    body,
    schema: {
      '@context': 'https://schema.org', '@type': 'Product', name, description, url: canonical,
      image: photo || undefined, category: product.category,
      brand: { '@type': 'Brand', name: 'INNOKANG' }
    }
  };
}

function rewritePage(response, page, pathname) {
  const writer = new HTMLRewriter().on('head', {
    element(head) {
      head.append('<link rel="canonical" href="' + escapeHtml(page.canonical) + '">', { html: true });
      if (!page.schema) return;
      const type = pathname === '/product' ? 'product' : 'website';
      head.append(
        '<meta property="og:type" content="' + type + '">' +
        '<meta property="og:title" content="' + escapeHtml(page.title) + '">' +
        '<meta property="og:description" content="' + escapeHtml(page.description) + '">' +
        '<script type="application/ld+json">' + JSON.stringify(page.schema).replace(/</g, '\\u003c') + '</script>',
        { html: true }
      );
    }
  });
  if (page.title) {
    writer.on('title', { element(title) { title.setInnerContent(page.title); } })
      .on('meta[name="description"]', {
        element(meta) { meta.setAttribute('content', escapeHtml(page.description)); }
      })
      .on('.page-hero h1', { element(heading) { heading.setInnerContent(page.heading); } })
      .on(pathname === '/product' ? '#detail' : '#catalogue', {
        element(catalogue) { catalogue.setInnerContent(page.body, { html: true }); }
      });
    if (pathname === '/products') {
      writer.on('body', { element(body) { body.setAttribute('class', 'category-view'); } })
        .on('#back-categories', { element(link) { link.removeAttribute('hidden'); } })
        .on('#results-title', { element(heading) { heading.setInnerContent(page.heading); } })
        .on('#results-subtitle', { element(subtitle) { subtitle.setInnerContent(page.subtitle); } })
        .on('#catalogue', {
          element(catalogue) { catalogue.before(page.subcategoryNav, { html: true }); }
        });
    }
  }
  const rewritten = writer.transform(response);
  const headers = new Headers(rewritten.headers);
  headers.delete('etag');
  headers.delete('last-modified');
  if (page.title) headers.set('cache-control', 'no-cache');
  if (page.noindex) headers.set('x-robots-tag', 'noindex');
  return new Response(rewritten.body, { status: rewritten.status, headers });
}

async function handleRequest(req, env) {
  const url = new URL(req.url);
  const { pathname } = url;
  if (pathname.startsWith('/api/') || pathname.startsWith('/media/')) {
    try {
      return await api(req, env, url);
    } catch (error) {
      return json({
        error: '服务器处理失败，请检查 D1 数据库及图片存储配置',
        detail: env.ENVIRONMENT === 'development' ? String(error) : undefined
      }, 500);
    }
  }
  if (req.method === 'HEAD' && ([...staticPages, '/product', '/sitemap.xml', '/robots.txt'].includes(pathname))) {
    const response = await handleRequest(new Request(req, { method: 'GET' }), env);
    await response.body?.cancel();
    return new Response(null, response);
  }
  if ((pathname === '/admin' || pathname === '/admin/') && req.method === 'GET') {
    const adminUrl = new URL('/admin.html', url);
    const asset = await env.ASSETS.fetch(new Request(adminUrl, { method: 'GET', headers: req.headers }));
    const headers = new Headers(asset.headers);
    headers.set('cache-control', 'no-store');
    headers.set('x-robots-tag', 'noindex, nofollow');
    return new Response(asset.body, { status: asset.status, headers });
  }
  if (pathname === '/admin.html') return Response.redirect(new URL('/admin', url), 302);
  if (pathname === '/robots.txt' && req.method === 'GET') {
    return new Response('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /media/\nSitemap: ' +
      siteOrigin + '/sitemap.xml\n', {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=3600',
        'x-content-type-options': 'nosniff'
      }
    });
  }
  if (pathname === '/sitemap.xml' && req.method === 'GET') return sitemap(env);

  if (req.method !== 'GET' || (!staticPages.includes(pathname) && pathname !== '/product')) {
    return env.ASSETS.fetch(req);
  }

  const categoryId = pathname === '/products' && url.searchParams.get('category');
  const productId = pathname === '/product' && url.searchParams.get('id');
  const page = categoryId ? await categoryPage(url, env, categoryId) :
    pathname === '/product' ? (productId && await productPage(env, productId)) :
      { canonical: siteOrigin + pathname };
  if (!page) return new Response('Page not found', { status: 404 });

  // Validators from the static HTML template do not represent the rewritten page.
  const assetHeaders = new Headers(req.headers);
  assetHeaders.delete('if-none-match');
  assetHeaders.delete('if-modified-since');
  const assetUrl = new URL(req.url);
  if (pathname !== '/' && !pathname.includes('.')) assetUrl.pathname = pathname + '.html';
  const response = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: req.method, headers: assetHeaders }));
  return response.ok ? rewritePage(response, page, pathname) : response;
}

export default { fetch: handleRequest };
