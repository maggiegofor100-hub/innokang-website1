import { sutureSupplierPath, sutureSupplierDate, sutureSupplierPost, sutureSupplierCard, sutureSupplierArticle, sutureSupplierLink } from './suture-supplier.js';
import {comparePensPath,comparePensPost,comparePensArticle,comparePensCard,comparePensDate} from './compare-pens.js';
import { priorityIds, priorityCopy } from './priority-buyers.js';
import { sutureComparePath, sutureCompareDate, sutureComparePost, sutureCompareCard, sutureCompareArticle, sutureCompareLink } from './suture-compare.js';
import { glassGuidePath, glassGuideDate, glassGuidePost, glassGuideCard, glassGuideArticle, glassGuideLink } from './glass-guide.js';
import { stopComparePath, stopCompareDate, stopComparePost, stopCompareCard, stopCompareArticle, stopCompareLink } from './stop-compare.js';
import { gastroComparePath, gastroCompareDate, gastroComparePost, gastroCompareCard, gastroCompareArticle, gastroCompareLink } from './gastro-compare.js';
import { wholesale10rPath, wholesale10rDate, wholesale10rPost, wholesale10rCard, wholesale10rArticle, wholesale10rLink } from './wholesale-10r.js';
import { dermaPath, dermaDate, dermaPost, dermaCard, dermaArticle, dermaLink } from './dermaplaning-10r.js';
import { sourcePath, sourceDate, sourcePost, sourceCard, sourceArticle, sourceLink } from './pen-sourcing.js';
import { chartPath, chartDate, chartPost, chartCard, chartArticle, chartLink } from './ring-chart.js';
import { penPath, penDate, penPost, penLink, penCard, penArticle } from './pen-article.js';
import { guidePaths, revision as bladeRevision, longTailRevision, longTailPaths, bladePosts, bladeArticle, bladeReading, bladeCards } from './blade-guides.js';
import { productCopy, guideLinks } from './catalog-seo.js';
import { focusedPenPaths, penClusterLinks as originalPenLinks, focusedPenPage } from './pen-landing-pages.js';
const penClusterLinks=(...args)=>originalPenLinks(...args).replace(/\bDI\b/g,'D1');
const COOKIE='innokang_admin';
const MAX_IMAGE=900*1024;
const IMAGE_DIR='innokang_cms_ready/public/uploads/';
const DEFAULT_CATEGORIES=['INJECTION & PUNCTURES','SURGICAL BLADE & SUTURES','GASTROENTEROLOGY SERIES','MEDICAL BAG&CATHETERS','MEDICAL ACCESSORIES','OTHERS'];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function sign(v,secret){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64u(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(v)))}
async function passwordHash(password,saltHex){
 const salt=Uint8Array.from(String(saltHex||'').match(/.{2}/g)||[],x=>parseInt(x,16));
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
}
async function tokenHash(token){
 const bits=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
}
async function tokenValid(req,env){
 const raw=req.headers.get('Cookie')||'';
 const m=raw.match(new RegExp('(?:^|;\\\\s*)'+COOKIE+'=([^;]+)'));
 if(!m)return false;
 try{
  const hash=await tokenHash(m[1]);
  const session=await env.DB.prepare('SELECT expires_at FROM admin_sessions WHERE token_hash=?').bind(hash).first();
  return !!session&&Date.parse(session.expires_at)>Date.now();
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

const productTranslationFields = new Set(['name','subcategory','specifications','description']);
async function productTranslation(req,env){
 const body=await req.json().catch(()=>({}));
 const productId=txt(body.product_id,64);
 const language=body.language==='zh'?'zh':body.language==='es'?'es':'';
 const fields=Array.isArray(body.fields)?[...new Set(body.fields.filter(x=>productTranslationFields.has(x)))]:['name','subcategory','specifications','description'];
 if(!productId||!language||!fields.length)return json({error:'翻译请求参数无效'},400);
 const product=await env.DB.prepare(
  'SELECT id,name,subcategory,specifications,description,name_es,subcategory_es,specifications_es,description_es FROM products WHERE id=?'
 ).bind(productId).first();
 if(!product)return json({error:'产品不存在'},404);
 const source={},translations={},missing={};
 for(const field of fields){
  const value=String(product[field]||'').trim();
  const explicit=language==='es'?String(product[field+'_es']||'').trim():'';
  if(explicit&&explicit!==value){translations[field]=explicit;continue;}
  if(value)source[field]=value;
 }
 const keys=Object.keys(source);
 if(!keys.length)return json({translations});
 const placeholders=keys.map(()=>'?').join(',');
 const cachedRows=await env.DB.prepare('SELECT field,source_hash,translated_text FROM product_translations WHERE product_id=? AND language=? AND field IN ('+placeholders+')')
  .bind(productId,language,...keys).all();
 const cache=new Map((cachedRows.results||[]).map(row=>[row.field,row]));
 for(const field of keys){
  const hash=await tokenHash(source[field]);
  const row=cache.get(field);
  if(row&&row.source_hash===hash&&String(row.translated_text||'').trim()!==source[field])translations[field]=row.translated_text;
  else missing[field]=source[field];
 }
 if(Object.keys(missing).length){
  if(!env.AI||typeof env.AI.run!=='function')return json({error:'自动翻译服务暂时不可用'},503);
  const target=language==='zh'?'Simplified Chinese':'neutral Latin American Spanish';
  const properties=Object.fromEntries(Object.keys(missing).map(field=>[field,{type:'string'}]));
  const schema={type:'object',properties,required:Object.keys(missing),additionalProperties:false};
  const response=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{
   messages:[
    {role:'system',content:'You are a professional medical-device catalogue translator. Translate every supplied English product field into '+target+'. Translate generic product names and descriptions into natural professional Spanish; do not leave generic product descriptions in English. Preserve only actual brand names, product codes, model numbers, sizes, measurements, units, materials, sterility statements and packaging quantities exactly. Do not invent, remove or alter product specifications, regulatory claims or clinical indications. Keep all JSON keys exactly unchanged. Return only the translated JSON object.'},
    {role:'user',content:JSON.stringify(missing)}
   ],
   max_completion_tokens:Math.min(8192,Math.max(256,Math.ceil(JSON.stringify(missing).length*1.5))),
   temperature:0.1,
   chat_template_kwargs:{enable_thinking:false},
   response_format:{type:'json_schema',json_schema:{name:'innokang_product_translation',schema}}
  });
  const raw=String(response?.choices?.[0]?.message?.content||'').trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
  let generated;
  try{generated=JSON.parse(raw)}catch{throw new Error('translation response was not valid JSON')}
  const now=new Date().toISOString();
  for(const field of Object.keys(missing)){
   const translated=String(generated[field]||'').trim();
   if(!translated)throw new Error('translation field missing: '+field);
   translations[field]=translated;
   await env.DB.prepare('INSERT OR REPLACE INTO product_translations(product_id,language,field,source_hash,translated_text,created_at) VALUES(?,?,?,?,?,?)')
    .bind(productId,language,field,await tokenHash(missing[field]),translated,now).run();
  }
 }
 return json({translations});
}

async function api(req,env,url){
 if(req.method==='POST'&&url.pathname==='/api/login'){
  const b=await req.json().catch(()=>({}));
  const stored=await env.DB.prepare('SELECT salt_value,digest_value FROM admin_credentials WHERE id=1').first();
  const salt=stored?.salt_value||env.ADMIN_SALT;
  const digest=stored?.digest_value||env.ADMIN_DIGEST;
  if(txt(b.username,100)!==env.ADMIN_USERNAME||!salt||!digest||await passwordHash(String(b.password||''),salt)!==digest)return json({error:'账号或密码不正确'},401);
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
  const hash=await tokenHash(token);
  const expires=new Date(Date.now()+8*60*60*1000).toISOString();
  await env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at<=?').bind(new Date().toISOString()).run();
  await env.DB.prepare('INSERT INTO admin_sessions(token_hash,expires_at,created_at) VALUES(?,?,?)').bind(hash,expires,new Date().toISOString()).run();
  return json({ok:true},200,{'set-cookie':COOKIE+'='+token+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800'});
 }
 if(url.pathname==='/api/logout'&&req.method==='POST'){
  const raw=req.headers.get('Cookie')||'';
  const m=raw.match(new RegExp('(?:^|;\\\\s*)'+COOKIE+'=([^;]+)'));
  if(m)await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(await tokenHash(m[1])).run();
  return json({ok:true},200,{'set-cookie':COOKIE+'=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'});
 }
 if(url.pathname.startsWith('/media/')&&req.method==='GET'){
  const mediaKey=decodeURIComponent(url.pathname.slice('/media/'.length));
  if(!/^db-[a-f0-9-]+$/i.test(mediaKey))return new Response('Not found',{status:404});
  const image=await env.DB.prepare('SELECT content_type,data FROM product_images WHERE id=?').bind(mediaKey).first();
  if(!image)return new Response('Not found',{status:404});
  return new Response(new Uint8Array(image.data),{headers:{'content-type':image.content_type||'application/octet-stream','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}});
 }
 if(url.pathname==='/api/public'&&req.method==='GET'){const [ps,cs,ss]=await Promise.all([products(env),categories(env),settings(env)]);return json({products:ps,categories:cs,settings:ss})}
 if(url.pathname==='/api/product-translation'&&req.method==='POST'){try{return await productTranslation(req,env)}catch(e){return json({error:'自动翻译暂时不可用，前台将保留英文原文'},503)}}
 if(url.pathname==='/api/inquiries'&&req.method==='POST'){
  const b=await req.json().catch(()=>({}));
  if(txt(b.website,200))return json({ok:true});
  const productId=txt(b.product_id,64),fullName=txt(b.full_name,120),email=txt(b.email,254),phone=txt(b.phone,60),message=txt(b.message,5000);
  if(!productId||!fullName||!email||!message)return json({error:'Please complete your name, email and inquiry details.'},400);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:'Please enter a valid email address.'},400);
  const product=await env.DB.prepare('SELECT p.id,p.name FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=? AND c.is_active=1').bind(productId).first();
  if(!product)return json({error:'This product is no longer available.'},404);
  const createdAt=new Date().toISOString();
  await env.DB.prepare('INSERT INTO product_inquiries(id,product_id,product_name,full_name,email,phone,message,created_at,status) VALUES(?,?,?,?,?,?,?,?,?)')
   .bind(crypto.randomUUID(),product.id,product.name,fullName,email,phone||'',message,createdAt,'new').run();
  return json({ok:true});
 }
 if(!await tokenValid(req,env))return json({error:'请先登录'},401);
 if(url.pathname==='/api/inquiries'&&req.method==='GET'){
  const {results=[]}=await env.DB.prepare('SELECT id,product_name,full_name,email,phone,message,created_at,status FROM product_inquiries ORDER BY created_at DESC LIMIT 300').all();
  return json(results);
 }
 if(url.pathname==='/api/change-password'&&req.method==='POST'){
  const b=await req.json().catch(()=>({}));
  const stored=await env.DB.prepare('SELECT salt_value,digest_value FROM admin_credentials WHERE id=1').first();
  const salt=stored?.salt_value||env.ADMIN_SALT;
  const digest=stored?.digest_value||env.ADMIN_DIGEST;
  if(!salt||!digest||await passwordHash(String(b.currentPassword||''),salt)!==digest)return json({error:'当前密码不正确'},401);
  const next=String(b.newPassword||'');
  if(next.length<12)return json({error:'新密码至少需要 12 个字符'},400);
  const saltBytes=crypto.getRandomValues(new Uint8Array(16));
  const newSalt=Array.from(saltBytes,v=>v.toString(16).padStart(2,'0')).join('');
  const newDigest=await passwordHash(next,newSalt);
  await env.DB.prepare('INSERT OR REPLACE INTO admin_credentials(id,salt_value,digest_value,updated_at) VALUES(1,?,?,?)').bind(newSalt,newDigest,new Date().toISOString()).run();
  return json({ok:true});
 }
 if(url.pathname==='/api/products'&&req.method==='GET')return json(await products(env));
 if(url.pathname==='/api/categories'&&req.method==='GET')return json(await categories(env));
 if(url.pathname==='/api/settings'&&req.method==='GET')return json(await settings(env));
 if(url.pathname==='/api/products'&&req.method==='POST'){const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let img;try{img=await uploadImage(f.get('image'),env)}catch(e){return json({error:e.message},400)}const id=crypto.randomUUID(),now=new Date().toISOString();try{await env.DB.prepare('INSERT INTO products(id,name,category_id,subcategory,specifications,description,name_zh,name_es,subcategory_zh,subcategory_es,specifications_zh,specifications_es,description_zh,description_es,image_key,image_type,sort_order,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,name,category_id,txt(f.get('subcategory'),180),txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('subcategory_zh'),180),txt(f.get('subcategory_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),img.key,img.type,Number(f.get('sort_order')||0),now,now).run()}catch(e){await deleteImage(img.key,env);throw e}return json({ok:true,id},201)}
 let m=url.pathname.match(/^\/api\/products\/([^/]+)$/i);if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]),old=await env.DB.prepare('SELECT * FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);const f=await req.formData();const name=txt(f.get('name'),180),category_id=txt(f.get('category_id'),64);if(!name||!category_id)return json({error:'请填写产品名称并选择分类'},400);const cat=await env.DB.prepare('SELECT id FROM categories WHERE id=?').bind(category_id).first();if(!cat)return json({error:'产品分类不存在'},400);let key=old.image_key,type=old.image_type,newKey='';const file=f.get('image');if(file instanceof File&&file.size){try{const im=await uploadImage(file,env);key=im.key;type=im.type;newKey=im.key}catch(e){return json({error:e.message},400)}}await env.DB.prepare('UPDATE products SET name=?,category_id=?,specifications=?,description=?,name_zh=?,name_es=?,specifications_zh=?,specifications_es=?,description_zh=?,description_es=?,image_key=?,image_type=?,sort_order=?,updated_at=? WHERE id=?').bind(name,category_id,txt(f.get('specifications'),1500),txt(f.get('description'),10000),txt(f.get('name_zh'),180),txt(f.get('name_es'),180),txt(f.get('specifications_zh'),1500),txt(f.get('specifications_es'),1500),txt(f.get('description_zh'),10000),txt(f.get('description_es'),10000),key,type,Number(f.get('sort_order')||0),new Date().toISOString(),id).run();await env.DB.prepare('DELETE FROM product_translations WHERE product_id=?').bind(id).run();if(newKey&&old.image_key)await deleteImage(old.image_key,env);return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const old=await env.DB.prepare('SELECT image_key FROM products WHERE id=?').bind(id).first();if(!old)return json({error:'产品不存在'},404);await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();await env.DB.prepare('DELETE FROM product_translations WHERE product_id=?').bind(id).run();await deleteImage(old.image_key,env);return json({ok:true})}
 m=url.pathname.match(/^\/api\/categories\/([^/]+)$/i);
 if(url.pathname==='/api/categories'&&req.method==='POST'){
  const b=await req.json().catch(()=>({}));
  const name=txt(b.name,120);
  if(!name)return json({error:'分类名称不能为空'},400);
  const sortOrder=Number.isFinite(Number(b.sort_order))?Math.trunc(Number(b.sort_order)):0;
  const existing=await env.DB.prepare('SELECT id FROM categories WHERE lower(trim(name))=lower(trim(?)) LIMIT 1').bind(name).first();
  if(existing){
   await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=1 WHERE id=?').bind(name,sortOrder,existing.id).run();
   return json({ok:true,id:existing.id,existing:true},200);
  }
  const id=crypto.randomUUID();
  try{
   await env.DB.prepare('INSERT INTO categories(id,name,sort_order,is_active) VALUES(?,?,?,1)').bind(id,name,sortOrder).run();
  }catch(error){
   const duplicate=await env.DB.prepare('SELECT id FROM categories WHERE lower(trim(name))=lower(trim(?)) LIMIT 1').bind(name).first();
   if(!duplicate)throw error;
   await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=1 WHERE id=?').bind(name,sortOrder,duplicate.id).run();
   return json({ok:true,id:duplicate.id,existing:true},200);
  }
  return json({ok:true,id,existing:false},201);
 }
 if(m&&req.method==='PUT'){const id=decodeURIComponent(m[1]);const b=await req.json(),name=txt(b.name,120);if(!name)return json({error:'分类名称不能为空'},400);await env.DB.prepare('UPDATE categories SET name=?,sort_order=?,is_active=? WHERE id=?').bind(name,Number(b.sort_order)||0,b.is_active===false?0:1,id).run();return json({ok:true})}
 if(m&&req.method==='DELETE'){const id=decodeURIComponent(m[1]);const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE category_id=?').bind(id).first();if(count?.n)return json({error:'该分类下还有产品，请先移动或删除产品'},409);await env.DB.prepare('DELETE FROM categories WHERE id=?').bind(id).run();return json({ok:true})}
 if(url.pathname==='/api/settings'&&req.method==='PUT'){const b=await req.json();const keys=['phone','whatsapp','email'];for(const k of keys){const v=txt(b[k],200);await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,v).run()}return json({ok:true})}
 return json({error:'Not found'},404)
}

const siteOrigin = 'https://www.innokang.com';
const articlePaths = [sutureSupplierPath, comparePensPath, sutureComparePath, glassGuidePath, stopComparePath, gastroComparePath, wholesale10rPath, dermaPath, sourcePath, chartPath, penPath, ...guidePaths];
const supplyPath = '/empty-injection-pen-supplier';
const supplyLink = es => '<a href="' + localizedPath(supplyPath, es) + '">' +
  (es ? 'Comparar D1 y D2 y solicitar una cotización' : 'Compare D1 and D2 empty pens and request a quote') + '</a>';

const penRequestScript = "(function preparePenRequest() {\n  const box = document.querySelector('#pen-request');\n  if (!box) return;\n  const fields = Array.from(box.querySelectorAll('select,input'));\n  const wa = box.querySelector('[data-wa]');\n  const mail = box.querySelector('[data-mail]');\n  const start = wa.href.split('?')[0];\n  const email = mail.href.split('&body=')[0];\n  const intro = box.dataset.intro;\n  function update() {\n    const lines = fields.filter(f => f.value.trim()).map(f => f.dataset.label + ': ' + f.value.trim());\n    const message = encodeURIComponent([intro, ...lines, box.dataset.page].join('\\n'));\n    wa.href = start + '?text=' + message;\n    const floating = document.querySelector('.innokang-whatsapp-float');\n    if (floating) floating.href = wa.href;\n    mail.href = email + '&body=' + message;\n  }\n  box.addEventListener('input', update);\n  box.addEventListener('change', update);\n  window.addEventListener('pageshow', update);\n  update();\n})();";
const supplyCss = `
.pen-page{color:#14344b;background:white;line-height:1.55;padding-bottom:64px}
.pen-page *{box-sizing:border-box}
.pen-page .pw{width:min(1100px,91%);margin:auto}
.pen-page .pair{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center}
.pen-top{background:linear-gradient(115deg,#ecf8fb,#f6fafa);padding:32px 0 46px}
.pen-page nav{display:block;font-size:14px;margin-bottom:28px}
.pen-page a{color:#00687a;text-decoration:underline;text-underline-offset:4px}
.pen-page h1,.pen-page h2,.pen-page h3{color:#12304a;letter-spacing:-.025em;line-height:1.15;margin:12px 0}
.pen-page h1{font-size:clamp(34px,4vw,54px)}
.pen-page h2{font-size:clamp(26px,3vw,35px)}
.pen-page h3{font-size:22px}
.pen-page p{margin:10px 0 18px;font-size:16px}
.pen-page img{display:block;width:100%;border-radius:16px;object-fit:contain;background:white}
.pen-top img{max-height:360px}
.pen-tag{font-size:13px;letter-spacing:.09em;text-transform:uppercase;font-weight:700;color:#00687a}
.pen-page .action{display:inline-flex;align-items:center;padding:12px 20px;font-size:16px;line-height:1.4;background:#006e80;color:white;border-radius:8px;font-weight:700;text-decoration:none;text-align:center}
.pen-page .action:hover{background:#12304a}
.pen-page .choices{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:20px}
.pen-page .models{align-items:stretch;margin:22px 0 36px}
.pen-page article{padding:20px;border:1px solid #cddfe6;border-radius:16px;display:flex;flex-direction:column}
.pen-page article img{height:218px;margin-bottom:10px}
.pen-page article .choices{margin-top:auto}
.pen-page #pen-request,.pen-page #models{scroll-margin-top:120px}
.pen-page #pen-request{background:#11324b;color:white;border-radius:18px;padding:clamp(20px,4vw,44px);gap:36px;align-items:start}
#pen-request h2,#pen-request p,#pen-request a{color:white}
#pen-request label{display:block;font-size:15px;font-weight:600;margin-bottom:12px}
#pen-request input,#pen-request select{display:block;font:inherit;font-size:16px;font-weight:400;width:100%;padding:11px;border:1px solid #b8d0d9;border-radius:7px;background:white;color:#14344b;margin-top:5px}
#pen-request .action{background:#a5ede0;color:#12304a}
#pen-request .action:hover{background:white}
#pen-request small{display:block;margin-top:15px;overflow-wrap:anywhere}
@media(max-width:760px){.pen-page .pair{grid-template-columns:minmax(0,1fr)}.pen-top img{max-height:230px}.pen-page article img{height:178px}.innokang-whatsapp-float span{display:none}.innokang-whatsapp-float{padding:10px}}
`;
function wholesalePage(path, es, origin) {
  const page = focusedPenPage(path,es,origin);
  for (const key of ['body','title','description','imageAlt']) if(page[key]) page[key]=page[key].replace(/\bDI\b/g,'D1');
  page.schema.description=page.description;
  if (path !== '/empty-injection-pen-wholesale') return page;
  const t = (en,sp) => es ? sp : en;
  const specs = [
    [t('Cartridge drawing and volume','Plano y capacidad del cartucho'), t('Send the drawing revision, nominal volume and dimensions. Two cartridges with the same volume can have different dimensions.','Indique la versión del plano, el volumen nominal y las dimensiones. Dos cartuchos del mismo volumen pueden tener dimensiones distintas.')],
    [t('Dose selector and scale','Selector y escala'), t('Specify fixed or variable settings. For a variable selector, list the required range, smallest increment and display markings separately.','Indique si necesita ajustes fijos o variables. Para un selector variable, detalle el intervalo, el incremento mínimo y las marcas de la escala.')],
    [t('Parts and assembly','Componentes y montaje'), t('Ask for an itemized parts list. Confirm whether the quote covers the pen body, cap, cartridge holder and assembly. Check cartridge and needle supply separately.','Solicite el desglose de cuerpo, tapa, portacartucho y montaje. Confirme por separado el suministro de cartuchos y agujas.')]
  ];
  const intro = `<section id="pen-specifications" style="margin-bottom:32px"><h2>${t('How to compare D1 and D2 empty injection pens','Cómo comparar las plumas vacías D1 y D2')}</h2>
  <p>${t('Start with the','Consulte la ficha de la')} <a href="${localizedPath('/product/di-disposable-injection-pen-osable01',es)}">${t('D1 disposable pen','pluma desechable D1')}</a> ${t('or the','o la')} <a href="${localizedPath('/product/d2-disposable-injection-pen-0a96079d',es)}">${t('D2 disposable pen','pluma desechable D2')}</a>. ${t('For a side-by-side quote, send the same requirements for both models. Confirm compatibility against the current drawing and a sample before ordering.','Para comparar precios, envíe los mismos requisitos para ambos modelos. Verifique la compatibilidad con el plano vigente y una muestra antes de hacer el pedido.')}</p>
  ${specs.map(([h,b])=>`<h3>${h}</h3><p>${b}</p>`).join('')}
  <p><strong>${t('Example bulk enquiry','Ejemplo de solicitud')}</strong> &mdash; ${t('Please quote D1 and D2 separately for 5,000 empty pens each as alternative orders. Include sample cost, minimum quantity per color, units per carton and lead time after sample approval.','Solicito dos ofertas alternativas para 5.000 plumas vacías, una para D1 y otra para D2. Incluyan coste de muestra, mínimo por color, unidades por caja de transporte y plazo tras aprobar la muestra.')}</p></section>`;
  const fields=specs.slice(0,2).map(([h])=>`<label>${h}<input maxlength="120" data-label="${h}"></label>`).join('');
  page.body=page.body.replace('<div style="max-width:860px">',m=>m+intro)
    .replace('<div><label>',m=>'<div>'+fields+'<label>');
  return page;
}

function bladeOrder(ten,es) {
  const t=(en,sp)=>es?sp:en;
  const title=ten?t('10R wholesale orders by box','Pedidos de hojas 10R por caja'):t('How to quote a mixed surgical blade order','Cómo cotizar un pedido de varias referencias');
  const body=ten?t('The 10R has a rounded tip. Specify 10R on the order so it can be distinguished from a standard No. 10 scalpel blade. For a repeat order, include the handle reference and a photo of the approved pouch label.','La hoja 10R tiene la punta redondeada. Indique 10R para distinguirla de la hoja de bisturí n.º 10. Para repetir un pedido, incluya la referencia del mango y una foto de la etiqueta del sobre aprobado.'):
    t('List each blade number and steel type separately. If you are combining sizes to reach 100 boxes, ask whether the minimum applies to the full order or each reference.','Indique por separado cada número de hoja y tipo de acero. Si combina tamaños para alcanzar 100 cajas, confirme si el mínimo se aplica al pedido completo o a cada referencia.');
  const rows=ten?[['10R',100,10000],['10R',100,10000]]:[['11',60],['15',40]];
  return `<section class="product-overview" data-order-example><h3>${title}</h3><p>${body}</p>
    <table><caption>${t('Example enquiry, subject to confirmation','Ejemplo de consulta sujeto a confirmación')}</caption><thead><tr><th>${t('Blade','Hoja')}</th><th>${t('Steel','Acero')}</th><th>${t('Boxes','Cajas')}</th>${ten?'<th>'+t('Blades','Hojas')+'</th>':''}</tr></thead><tbody>${rows.map(([ref,n,count],i)=>`<tr><th scope="row">${ref}</th><td>${i?t('Stainless','Inoxidable'):t('Carbon','Al carbono')}</td><td>${n}</td>${ten?`<td>${count.toLocaleString(es?'es-ES':'en-US')}</td>`:''}</tr>`).join('')}</tbody></table>
    <p>${ten?t('Compare both steel options at the same volume. Divide each box price by 100 for the price per blade before freight. Ask for shipping to your postcode separately.','Compare ambos aceros con el mismo volumen. Divida el precio por caja entre 100 para calcular el precio por hoja sin transporte. Solicite el flete a su código postal por separado.'):t('Ask for the price and blade count per box for each line. Include the destination, required label language and minimum remaining shelf life on arrival.','Pida el precio y las unidades por caja de cada referencia. Indique destino, idioma del etiquetado y vida útil mínima restante a la llegada.')}</p></section>`;
}

function guideOffer(path,es) {
  const pen=[sourcePath,penPath,'/injection-pen-guide'].includes(path);
  const ten=[dermaPath,wholesale10rPath].includes(path);
  if(!pen&&!ten&&!guidePaths.includes(path)&&path!=='/surgical-blades-guide') return '';
  const t=(en,sp)=>es?sp:en;
  const target=pen?'/empty-injection-pen-wholesale':ten?'/product/10r-dermaplaning-blades':'/product/surgical-blades-esmedico';
  const label=pen?t('Compare D1 and D2 empty injection pens','Comparar plumas vacías D1 y D2'):ten?t('View wholesale 10R dermaplaning blades','Ver hojas 10R al por mayor'):t('View surgical blade sizes and wholesale terms','Ver tamaños y condiciones de venta al por mayor');
  const note=pen?t('Check cartridge requirements, packaging and sample costs for your order.','Revise los requisitos del cartucho, el embalaje y el coste de las muestras.'):ten?t('100 individually packed blades per box. Compare carbon and stainless steel at the same volume.','100 hojas en envases individuales por caja. Compare ambos aceros al mismo volumen.'):t('Ordering several blade numbers? See a sample order by size, steel type and box count.','¿Necesita varios números de hoja? Consulte un ejemplo por tamaño, acero y número de cajas.');
  return `<aside data-buying-link style="max-width:850px;margin:24px auto;padding:18px 22px;background:#edf6fc;border-left:4px solid #126599;color:#163651;line-height:1.6"><a style="font-weight:700;color:#064e86;text-decoration:underline" href="${localizedPath(target,es)}">${label} →</a><div>${note}</div></aside>`;
}

function penSupplyPage(catalog, es) {
  const t = (en, spanish) => es ? spanish : en;
  const path = p => localizedPath(p, es);
  const canonical = siteOrigin + path(supplyPath);
  const hero = '/assets/injection-pen-lineup.webp';
  const alt = t('Empty injection pens with color-coded ends', 'Plumas inyectoras vacías con extremos de distintos colores');
  const title = t('Empty Injection Pen | D1 & D2 Disposable Pens | INNOKANG','Proveedor de plumas inyectoras vacías D1 y D2 | INNOKANG');
  const description = t('Compare D1 and D2 empty disposable injection pens for pharmaceutical companies and distributors. Request specifications, samples, minimum quantities and bulk pricing.', 'Compare las plumas inyectoras vacías D1 y D2 para laboratorios y distribuidores. Consulte fichas técnicas, muestras, pedidos mínimos y precios por volumen.');
  const models = [
    ['D1', 'injection-pen-di-disposable-01',
      t('The D1 has a dose window, a rotary selector and color-coded ends.', 'La D1 tiene visor de dosis, selector giratorio y extremos de distintos colores.'),
      t('Specify the display markings and adjustment increments you need. Ask for the drawing that shows how the cartridge connects to the pen.', 'Indique las marcas del visor y los incrementos que necesita. Solicite el plano de la conexión entre el cartucho y la pluma.')],
    ['D2', 'bf07a8c6-0ce7-426b-8e43-e9590a96079d',
      t('The D2 catalogue lists two markings, 60 IU and 80 IU.', 'El catálogo D2 indica dos referencias, 60 UI y 80 UI.'),
      t('Identify the reference you want to review. Request the corresponding scale drawing and confirm the adjustment range and increments in writing.', 'Indique la referencia que desea evaluar. Solicite el plano de la escala y confirme por escrito el intervalo y los incrementos de ajuste.')]
  ].map(([code,id,summary,detail])=>({code,summary,detail,p:catalog.find(p=>p.id===id)})).filter(m=>m.p);
  const cards = models.map(({code,summary,detail,p})=>{
    const href = escapeHtml(path(productPath(p)));
    const photo = imageUrl(p);
    const name = code + t(' disposable injection pen',' · Pluma inyectora desechable');
    return `<article>${photo?'<img loading="lazy" src="'+escapeHtml(photo)+'" alt="'+name+'">':''}<h3>${name}</h3><p>${summary}</p><p>${detail}</p>
      <div class="choices"><a href="${href}">${t('View','Ver')} ${code}</a><a href="${href}#request-now">${t('Request a quote for','Cotizar')} ${code} →</a></div></article>`;
  }).join('');
  const intro = t('Hello INNOKANG, please quote empty injection pens and confirm sample availability, MOQ, packaging and lead time.', 'Hola, INNOKANG. Solicito una cotización de plumas vacías. Confirmen la disponibilidad de muestras, el pedido mínimo, el embalaje y el plazo de entrega.');
  const msg = encodeURIComponent(intro + '\n' + canonical);
  const model = t('Model','Modelo');
  const input = (label, hint) => `<label>${label}<input maxlength="100" data-label="${label}" placeholder="${hint}"></label>`;
  const body = `<div class="pen-page"><div class="pen-top"><div class="pw">
    <nav><a href="${path('/')}">${t('Home','Inicio')}</a> / <a href="${path(categoryPath(injectionCategory))}">${t('Injection &amp; Punctures','Inyección y punción')}</a></nav>
    <div class="pair"><div><div class="pen-tag">INNOKANG · D1 / D2</div>
    <h1>${t('Empty Injection Pen – D1 and D2','Plumas inyectoras vacías para laboratorios y distribuidores')}</h1>
    <p><strong>${t('Empty devices only. No medication included.','Solo dispositivos vacíos. No incluyen medicamentos.')}</strong> ${t('Compare disposable pen models for pharmaceutical companies, medical device distributors and importers.','Compare modelos de plumas desechables para laboratorios, distribuidores e importadores.')}</p>
    <div class="choices"><a class="action" href="#pen-request">${t('Request a bulk quote','Solicitar cotización')}</a><a href="#models">${t('Compare D1 and D2','Comparar D1 y D2')} ↓</a></div></div>
    <img fetchpriority="high" src="${hero}" alt="${alt}"></div></div></div>
    <div class="pw"><section id="models" style="padding-top:36px"><h2>${t('D1 and D2 compared','Comparación de D1 y D2')}</h2>
    <p>${t('Both models are disposable. To check cartridge compatibility, provide the cartridge dimensions and a drawing of the interface. Capacity alone does not establish fit.', 'Ambos modelos son desechables. Para verificar la compatibilidad, facilite las dimensiones del cartucho y un plano de la conexión. La capacidad por sí sola no garantiza el ajuste.')}</p>
    <div class="pair models">${cards}</div></section>
    <section class="pair" id="pen-request" data-intro="${escapeHtml(intro)}" data-page="${canonical}"><div>
    <h2>${t('Request samples or a bulk quote','Solicite muestras o una cotización por volumen')}</h2>
    <p>${t('Choose a model or ask for both. Include your estimated order size and destination so we can quote the minimum order quantity (MOQ), price per pen and lead time for each model.', 'Elija una o ambas referencias. Indique la cantidad estimada y el destino para consultar el pedido mínimo, el precio unitario y el plazo de entrega por modelo.')}</p>
    <p>${t('For samples, tell us how many you need. For bulk orders, specify units per box and which components should arrive assembled.', 'Para muestras, indique cuántas necesita. Para pedidos por volumen, detalle las unidades por caja y los componentes que necesita ensamblados.')}</p></div>
    <div><label>${model}<select data-label="${model}"><option>${t('D1 and D2','D1 y D2')}</option>${models.map(m=>'<option>'+m.code+'</option>').join('')}</select></label>
    ${input(t('Estimated quantity','Cantidad estimada'),t('e.g. 5,000 pens','Ej. 5000 plumas'))}
    ${input(t('Destination country','País de destino'),t('Country','País'))}
    ${input(t('Sample or packaging requirements','Muestras o embalaje'),t('Optional','Opcional'))}
    <div class="choices"><a class="action" data-wa target="_blank" rel="noopener noreferrer" href="https://wa.me/8618724771925?text=${msg}">WhatsApp ↗</a>
    <a data-mail href="mailto:maggiesongmeiyan@hotmail.com?subject=${encodeURIComponent(t('Empty injection pen enquiry','Consulta de plumas vacías'))}&amp;body=${msg}">${t('Email request','Enviar por correo')}</a></div>
    <small>${t('Review the draft in your app before sending.','Revise el borrador en su aplicación antes de enviarlo.')}<br>maggiesongmeiyan@hotmail.com</small></div></section>
    <div class="choices"><a href="${path('/injection-pen-guide')}">${t('Read the empty injection pen buying guide','Guía de compra de plumas vacías')} →</a> · ${sourceLink(es)}</div><nav style="margin-top:26px" aria-label="${t('Other sourcing options','Otras opciones de compra')}"><h2>${t('Other sourcing options','Otras opciones de compra')}</h2><p>${penClusterLinks(es,supplyPath)}</p></nav></div></div>`;
  return {canonical,title,description,image:siteOrigin+hero,imageAlt:alt,body,replaceStructuredData:true,
    schema:{'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name:title,description,inLanguage:es?'es':'en',
      mainEntity:{'@type':'ItemList',itemListElement:models.map(({code,p},i)=>({'@type':'ListItem',position:i+1,name:code,url:siteOrigin+path(productPath(p))}))}}};
}

const staticPages = [supplyPath, ...focusedPenPaths, ...articlePaths, '/', '/products', '/about', '/contact', '/blog', '/injection-pen-guide', '/surgical-blades-guide', '/surgical-sutures-guide', '/silicone-enema-bag-guide', '/plastibell-circumcision-guide'];
const injectionCategory = 'cat-injection';
const categoryDescriptions = {
  [injectionCategory]: 'Compare D1 and D2 injection pens, insulin syringes, pen needles and biopsy needles. Find elastomeric pumps and veterinary IV sets by model.',
  'cat-surgical': 'Compare surgical blades, 10R dermaplaning blades, disposable scalpels and sutures. Request wholesale quotes by blade reference, material and packaging.',
  'cat-gastro': 'Compare endoscopic biopsy forceps, hemoclips, snares, stone baskets and PEG tubes by working length, tip design or French size.',
  'cat-cleaning': 'Source urine leg bags, ostomy pouches, silicone enema kits, Foley catheters and hemodialysis kits. Compare sizes and included accessories.',
  'cat-circumcision': 'Review pediatric circumcision ring sizes, hydrogel dressings, lubricant sachets, pipette tips, specimen cups and ultrasound gel packaging.',
  'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459': 'Explore medical accessories and healthcare consumables for professional buyers. Review catalogue options and request specifications for international supply.',
  'ebb3bf77-e2a5-40e1-9efc-10ecda88d353': 'Browse two-way and three-way stopcocks, Luer lock connectors and other medical accessories. Request specifications and export quotations.'
};
const categorySeoTitles = {
  [injectionCategory]: 'Injection Pens, Syringes & Needles',
  'cat-surgical': 'Surgical Blades & Sutures',
  'cat-gastro': 'Gastroenterology & Endoscopy Devices',
  'cat-cleaning': 'Medical Bags & Catheters',
  'cat-circumcision': 'Other Medical Products',
  'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459': 'Medical Accessories & Consumables',
  'ebb3bf77-e2a5-40e1-9efc-10ecda88d353': 'Medical Accessories'
};
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const isPublished = (item) => item.is_active !== 0 && item.is_active !== '0';
const slugPart = (value) => String(value ?? '').normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const productIdSuffix = (product) => slugPart(product.id).replace(/-/g, '').slice(-8) || 'item';
const productSlug = (product) => product.id === 'dermaplaning-10r' ? '10r-dermaplaning-blades' : slugPart(product.name || 'medical-product') + '-' + productIdSuffix(product);
const productPath = (product) => '/product/' + productSlug(product);
const shortenText = (value, maxLength = 155) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  const limit = Math.max(1, maxLength - 1);
  const shortened = text.slice(0, limit).replace(/\s+\S*$/, '').trim() || text.slice(0, limit);
  return shortened.replace(/[.,;:]+$/, '') + '…';
};
const productTitle = (name) => shortenText(name, 48) + ' | INNOKANG';
const categoryPath = id => '/products?category=' + encodeURIComponent(id);
const accessoriesId = 'ebb3bf77-e2a5-40e1-9efc-10ecda88d353';
const oldAccessoriesId = 'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459';

const spanishCategoryNames = {
  'cat-injection': 'INYECCIÓN Y PUNCIÓN',
  'cat-surgical': 'HOJAS DE BISTURÍ Y SUTURAS',
  'cat-gastro': 'DISPOSITIVOS DE GASTROENTEROLOGÍA',
  'cat-circumcision': 'OTROS PRODUCTOS MÉDICOS',
  'cat-cleaning': 'BOLSAS Y CATÉTERES MÉDICOS',
  'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459': 'ACCESORIOS MÉDICOS',
  'ebb3bf77-e2a5-40e1-9efc-10ecda88d353': 'ACCESORIOS MÉDICOS'
};
const spanishCategoryTitles = {
  'cat-injection': 'Plumas inyectoras, jeringas y agujas',
  'cat-surgical': 'Hojas de bisturí y suturas quirúrgicas',
  'cat-gastro': 'Dispositivos de gastroenterología y endoscopia',
  'cat-circumcision': 'Otros productos médicos',
  'cat-cleaning': 'Bolsas y catéteres médicos',
  'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459': 'Accesorios médicos y consumibles',
  'ebb3bf77-e2a5-40e1-9efc-10ecda88d353': 'Accesorios médicos'
};
const spanishCategoryDescriptions = {
  'cat-injection': 'Compare plumas D1 y D2, jeringas de insulina, agujas de biopsia, bombas elastoméricas y equipos de infusión veterinaria por modelo.',
  'cat-surgical': 'Consulte hojas de bisturí, hojas 10R para dermaplaning y suturas. Solicite precios al por mayor por referencia, material y embalaje.',
  'cat-gastro': 'Compare pinzas de biopsia, hemoclips, asas de polipectomía, cestas de extracción y sondas PEG por longitud, forma y calibre.',
  'cat-circumcision': 'Consulte anillos de circuncisión pediátricos, apósitos de hidrogel, sobres de lubricante, puntas de pipeta, recipientes de orina y gel de ultrasonido.',
  'cat-cleaning': 'Compare bolsas de orina, bolsas de colostomía, kits de enema, sondas Foley, catéteres de hemodiálisis y resucitadores manuales.',
  'cba7cc56-7eb0-4dd9-8de3-f9184e7ad459': 'Explore accesorios médicos y consumibles sanitarios para compradores profesionales y distribuidores internacionales.',
  'ebb3bf77-e2a5-40e1-9efc-10ecda88d353': 'Compare llaves de dos y tres vías, conectores Luer Lock, tapones y extensiones sin aguja. Solicite planos y datos de embalaje.'
};
const spanishStaticSeo = {
  '/': {
    title: 'INNOKANG | Hojas de bisturí, suturas y productos médicos',
    description: 'INNOKANG suministra hojas de bisturí, suturas, plumas inyectoras y dispositivos de gastroenterología a distribuidores e importadores.'
  },
  '/products': {
    title: 'Productos médicos y suministros quirúrgicos | INNOKANG',
    description: 'Consulte hojas de bisturí, suturas, plumas inyectoras, jeringas y dispositivos de gastroenterología. Solicite fichas técnicas y cotizaciones.'
  },
  '/about': {
    title: 'Sobre INNOKANG | Proveedor de productos médicos',
    description: 'Desde Qingdao, China, INNOKANG suministra hojas de bisturí, suturas, productos de inyección y consumibles médicos a distribuidores internacionales.'
  },
  '/contact': {
    title: 'Contacto | Consultas sobre productos médicos INNOKANG',
    description: 'Contacte con INNOKANG para solicitar información, especificaciones, embalaje y cotizaciones de exportación de hojas de bisturí, suturas y productos médicos.'
  },
  '/blog': {
    title: 'Guías y novedades de productos médicos | INNOKANG',
    description: 'Lea guías de compra y artículos de INNOKANG sobre hojas de bisturí, suturas, plumas inyectoras y dispositivos de gastroenterología para distribuidores médicos.'
  },
  '/injection-pen-guide': {
    title: 'Guía de compra de plumas inyectoras | INNOKANG',
    description: 'Cómo comparar plumas inyectoras vacías, compatibilidad de cartuchos, ajustes de dosis, embalaje y documentación antes de solicitar una cotización.'
  },
  '/surgical-sutures-guide': {
    title: 'Tipos y materiales de suturas quirúrgicas | INNOKANG',
    description: 'Compare nueve materiales de sutura por absorción y estructura. Revise el calibre, la longitud y la aguja antes de solicitar una cotización.'
  },
  '/surgical-blades-guide': {
    title: 'Tabla de tamaños de hojas de bisturí | INNOKANG',
    description: 'Compare los perfiles y números de hojas de bisturí, compruebe el mango y solicite una cotización de hojas de acero inoxidable o al carbono.'
  },
  '/silicone-enema-bag-guide': {
    title: 'Cómo usar una bolsa de enema de silicona | INNOKANG',
    description: 'Aprenda a identificar la cánula rectal, montar la bolsa de silicona, regular el flujo con la pinza y limpiar las piezas reutilizables. Sepa cuándo parar.'
  },
  '/plastibell-circumcision-guide': {
    title: 'Guía del dispositivo de circuncisión Plastibell | INNOKANG',
    description: 'Guía profesional del dispositivo de circuncisión Plastibell, uso clínico, cuidados posteriores, seguridad y preguntas de compra.'
  }
};
function spanishPath(pathname) {
  return pathname === '/' ? '/es/' : '/es' + pathname;
}
function localizedPath(pathname, isSpanish) {
  if (isSpanish) return spanishPath(pathname);
  return pathname;
}
function localizeSchema(schema) {
  if (!schema) return schema;
  const copy = JSON.parse(JSON.stringify(schema));
  const visit = value => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (typeof child === 'string' && ['@id', 'url', 'item'].includes(key) &&
          child.startsWith(siteOrigin + '/') &&
          !child.includes('/#organization') && !child.includes('/#website')) {
        const url = new URL(child);
        if (!url.pathname.startsWith('/es/')) url.pathname = spanishPath(url.pathname);
        value[key] = url.toString();
      } else visit(child);
    }
    if (['WebPage', 'CollectionPage', 'Blog', 'BlogPosting', 'Article'].includes(value['@type'])) {
      value.inLanguage = 'es';
    }
  };
  visit(copy);
  return copy;
}

const ringImages = [
  '/assets/circumcision-ring-detail.webp',
  '/assets/circumcision-ring-ligature.webp'
];
const ringRevision = '2026-12-21';
// A later cover change in the CMS takes precedence over this gallery cover.
const hasRingCover = p => p.id === '2ddfa0a2-72e1-4b2d-bc4d-ee026aa8ce13' &&
  p.image_key === 'db-e1acb13d-93ac-45d3-a876-6dc14537ca41';
const imageUrl = (product) => hasRingCover(product) ? ringImages[0] : product.image_key
  ? (String(product.image_key).startsWith('db-')
    ? '/media/' + encodeURIComponent(product.image_key) + '?v=' + encodeURIComponent(product.updated_at || product.image_key)
    : '/uploads/' + encodeURIComponent(product.image_key))
  : '';

async function sitemap(env) {
  const [allProducts, allCategories] = await Promise.all([products(env), categories(env)]);
  const activeCategories = allCategories.filter(isPublished);
  const categoryIds = new Set(activeCategories.map(category => category.id));
  const catalog = allProducts.filter(product => isPublished(product) && categoryIds.has(product.category_id));
  const paths = [...staticPages];
  const images = new Map([
    [sutureSupplierPath, sutureSupplierPost(siteOrigin,false).image],
    [comparePensPath, comparePensPost(siteOrigin,false).image],
    [sutureComparePath, sutureComparePost(siteOrigin, false).image],
    [glassGuidePath, glassGuidePost(siteOrigin, false).image],
    [stopComparePath, stopComparePost(siteOrigin, false).image],
    [gastroComparePath, gastroComparePost(siteOrigin, false).image],
    [wholesale10rPath, wholesale10rPost(siteOrigin, false).image],
    [dermaPath, dermaPost(siteOrigin, false).image],
    [sourcePath, sourcePost(siteOrigin, false).image],
    [chartPath, chartPost(siteOrigin, false).image],
    [supplyPath, siteOrigin + '/assets/injection-pen-lineup.webp'],
    ...focusedPenPaths.map(path => [path, siteOrigin + '/assets/empty-injection-pens-china.png']),
    [penPath, penPost(siteOrigin, false).image],
    ...bladePosts(siteOrigin, false).map(post => [new URL(post.url).pathname, post.image]),
    ['/surgical-sutures-guide', suturePost().image],
    ['/surgical-blades-guide', siteOrigin + '/assets/scalpel-blade-profiles.webp'],
    ['/silicone-enema-bag-guide', siteOrigin + '/assets/silicone-enema-bag-kit.webp']]);
  const lastModified = new Map([
    ['/', sutureSupplierDate],
    ['/blog', sutureSupplierDate], [sutureSupplierPath, sutureSupplierDate], [comparePensPath, comparePensDate],
    [sutureComparePath, sutureCompareDate],
    [glassGuidePath, glassGuideDate],
    [stopComparePath, stopCompareDate],
    [gastroComparePath, gastroCompareDate],
    [wholesale10rPath, wholesale10rDate],
    [dermaPath, dermaDate],
    [sourcePath, sourceDate],
    [chartPath, chartDate],
    [supplyPath, sourceDate],
    ...focusedPenPaths.map(path => [path, '2026-12-22']),
    [penPath, penDate],
    ...guidePaths.map(path => [path, longTailPaths.includes(path) ? longTailRevision : bladeRevision]),
    ['/silicone-enema-bag-guide', '2026-12-18'],
    ['/products', '2026-12-18'],
    ['/injection-pen-guide', penDate],
    ['/surgical-blades-guide', wholesale10rDate],
    ['/surgical-sutures-guide', sutureSupplierDate],
    ['/plastibell-circumcision-guide', chartDate]
  ]);
  for (const path of ['/empty-injection-pen-wholesale','/injection-pen-guide','/surgical-blades-guide',sourcePath,penPath,dermaPath,wholesale10rPath,...guidePaths]) lastModified.set(path,'2026-12-29');
  const newestDate = (items) => items.map(item => item.updated_at).filter(value =>
    value && Number.isFinite(Date.parse(value))
  ).sort((a, b) => Date.parse(b) - Date.parse(a))[0] || '';
  for (const category of activeCategories) {
    const listed = catalog.filter(product => product.category_id === category.id);
    if (!listed.length) continue;
    const categoryUrl = categoryPath(category.id);
    paths.push(categoryUrl);
    const categoryDate = newestDate(listed);
    const revised = catalogRevision;
    lastModified.set(categoryUrl, Date.parse(categoryDate) > Date.parse(revised) ? categoryDate : revised);
  }
  for (const product of catalog) {
    const path = productPath(product);
    paths.push(path);
    const photo = imageUrl(product);
    if (photo) images.set(path, siteOrigin + photo);
    // The catalogue navigation and product template were revised on this date.
    const revised = ['injection-pen-di-disposable-01','surgical-blades-medico','dermaplaning-10r'].includes(product.id) ? '2026-12-29' : priorityIds.includes(product.id) ? sutureCompareDate : product.id === '0ebf00e8-c6f9-4189-a2dd-0a4c4e31e339' ? '2026-12-24' : ['surgical-blades-medico','3a23fccc-1921-421a-be6b-942627eb837a','045ce01e-18d6-4ee5-a26b-6547b7fd6272'].includes(product.id) ? '2026-12-23' : catalogRevision;
    lastModified.set(path, Date.parse(product.updated_at) > Date.parse(revised) ? product.updated_at : revised);
  }
  const uniquePaths = [...new Set(paths)];
  const xmlEntries = uniquePaths.flatMap(path => {
    const date = lastModified.get(path);
    const image = images.has(path)
      ? '<image:image><image:loc>' + escapeHtml(images.get(path)) + '</image:loc></image:image>'
      : '';
    const lastmod = date ? '<lastmod>' + new Date(date).toISOString() + '</lastmod>' : '';
    const enUrl = siteOrigin + path;
    const esUrl = siteOrigin + spanishPath(path);
    const alternates = '<xhtml:link rel="alternate" hreflang="en" href="' + escapeHtml(enUrl) + '"/>' +
      '<xhtml:link rel="alternate" hreflang="es" href="' + escapeHtml(esUrl) + '"/>' +
      '<xhtml:link rel="alternate" hreflang="x-default" href="' + escapeHtml(enUrl) + '"/>';
    return [
      '<url><loc>' + escapeHtml(enUrl) + '</loc>' + lastmod + alternates + image + '</url>',
      '<url><loc>' + escapeHtml(esUrl) + '</loc>' + lastmod + alternates + image + '</url>'
    ];
  });
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    xmlEntries.join('\n') + '\n</urlset>';
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff'
    }
  });
}

function categoryFaqs(id, es) {
  const questions = {
    'cat-surgical': [
      ['What should a surgical blade quotation specify?', 'List the blade numbers, handle references, material, units per box and quantity for each size. Ask for the specification sheet for each reference.',
       '¿Qué datos se necesitan para cotizar hojas de bisturí?', 'Indique los números de hoja, las referencias de los mangos, el material, las unidades por caja y la cantidad por tamaño. Solicite la ficha técnica de cada referencia.'],
      ['Which sutures can I compare?', 'The catalogue includes PGA, polyglactin 910, polydioxanone, catgut, silk, nylon, polyester and polypropylene. Specify the material, thread size, length and needle configuration for each item.',
       '¿Qué suturas puedo comparar?', 'El catálogo incluye PGA, poliglactina 910, polidioxanona, catgut, seda, nailon, poliéster y polipropileno. Indique el material, el calibre, la longitud y la configuración de la aguja.']
    ],
    'cat-injection': [
      ['How do I request empty injection pens?', 'Specify the D1 or D2 model, the empty pen configuration you need, the cartridge format and the order quantity. Ask for written confirmation of the supply configuration and compatibility.',
       '¿Cómo puedo solicitar plumas inyectoras vacías?', 'Indique el modelo D1 o D2, la configuración de la pluma vacía, el formato del cartucho y la cantidad. Solicite confirmación por escrito de la configuración y la compatibilidad.'],
      ['What details help compare syringe and needle quotations?', 'List each syringe capacity separately. For needles, include the product type, gauge, length, units per pack and total quantity.',
       '¿Qué datos ayudan a comparar cotizaciones de jeringas y agujas?', 'Desglose las jeringas por capacidad. Para las agujas, indique el tipo, el calibre, la longitud, las unidades por envase y la cantidad total.']
    ],
    'cat-gastro': [
      ['Which details should an endoscopy device enquiry include?', 'Send the device reference, required dimensions, endoscope model and working channel diameter where applicable. Request the current specification sheet for compatibility review.',
       '¿Qué datos debo incluir al consultar sobre dispositivos de endoscopia?', 'Indique la referencia, las dimensiones, el modelo de endoscopio y el diámetro del canal de trabajo cuando corresponda. Solicite la ficha técnica vigente para revisar la compatibilidad.']
    ],
    'cat-cleaning': [
      ['What should I include in a bag or catheter enquiry?', 'For bags, specify capacity and the accessories required. For catheters, list the type, material, French size and quantity for each reference.',
       '¿Qué datos necesito para cotizar bolsas o catéteres?', 'Para las bolsas, indique la capacidad y los accesorios. Para los catéteres, detalle el tipo, el material, el calibre en Fr y la cantidad por referencia.']
    ],
    [accessoriesId]: [
      ['How can I compare connector and stopcock models?', 'Specify the number of ports, connection types and any extension tubing requirements. Request a drawing or product sheet to check each reference.',
       '¿Cómo puedo comparar conectores y llaves de paso?', 'Indique el número de vías, los tipos de conexión y los requisitos de los tubos de extensión. Solicite un plano o una ficha para revisar cada referencia.']
    ],
    'cat-circumcision': [
      ['How do I request a quotation for pediatric circumcision rings?', 'List the ring sizes and quantity per size, packaging requirements and destination market. Ask for the current size chart and product documentation.',
       '¿Cómo solicito una cotización de anillos de circuncisión pediátricos?', 'Detalle los tamaños, las cantidades por tamaño, el embalaje y el mercado de destino. Solicite la tabla de tamaños y la documentación vigente.']
    ]
  };
  return (questions[id] || []).map(([q,a,p,r]) => es ? {question:p,answer:r} : {question:q,answer:a});
}

function faqMarkup(faqs, className, es) {
  if (!faqs || !faqs.length) return '';
  return '<section class="' + className + '"><h2>' + (es ? 'Preguntas frecuentes' : 'Frequently Asked Questions') + '</h2>' +
    faqs.map(item => '<details><summary>' + escapeHtml(item.question) + '</summary><p>' + escapeHtml(item.answer) + '</p></details>').join('') +
    '</section>';
}
function faqSchema(faqs) {
  return { '@type': 'FAQPage', mainEntity: faqs.map(item => ({
    '@type': 'Question', name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer }
  })) };
}

function categoryPage(categoryId, categories, catalog, isSpanish) {
  const category = categories.find(item => item.id === categoryId);
  if (!category) return null;
  const selected = catalog.filter(product => product.category_id === categoryId);
  const displayName = (isSpanish && spanishCategoryNames[categoryId]) || category.name;
  const canonical = siteOrigin + categoryPath(categoryId);
  const description = isSpanish
    ? spanishCategoryDescriptions[categoryId] || 'Consulte productos de ' + displayName + ' y solicite una cotización.'
    : categoryDescriptions[categoryId] || 'Browse ' + displayName + ' and request specifications and a quotation.';
  const title = (isSpanish ? spanishCategoryTitles : categorySeoTitles)[categoryId] || displayName;
  const cards = selected.map(product => {
    const entry = matchingCopy(product)?.[isSpanish ? 'es' : 'en'];
    const productName = entry?.title || (isSpanish && product.name_es) || product.name;
    const productSpecs = entry?.spec || (isSpanish && product.specifications_es) || product.specifications;
    const localized = entry && isSpanish ? ' data-translation-lang="es"' : '';
    return '<a class="product-card"'+ localized +' data-product-id="' + escapeHtml(product.id) + '" href="' + localizedPath(productPath(product), isSpanish) + '">' +
      (product.image_url ? '<img loading="lazy" decoding="async" src="' + escapeHtml(product.image_url) +
        '" alt="' + escapeHtml(productName) + '">' : '') +
      '<div class="product-card-body"><h3 data-product-field="name">' + escapeHtml(productName) + '</h3>' +
      (productSpecs ? '<p class="product-spec" data-product-field="specifications">' + escapeHtml(productSpecs) + '</p>' : '') +
      '</div></a>';
  }).join('');
  const faqs = categoryFaqs(categoryId, isSpanish);
  return {
    title: title + ' | INNOKANG',
    heading: displayName,
    description,
    canonical,
    noindex: !selected.length,
    body: cards || (isSpanish
      ? '<div class="empty">Actualmente no hay productos en esta categoría. Contáctenos para obtener más información.</div>'
      : '<div class="empty">No products are currently listed in this category. Please contact us for more information.</div>'),
    isCategory: true,
    isSurgicalCategory: categoryId === 'cat-surgical',
    faqMarkup: faqMarkup(faqs, 'category-faq', isSpanish),
    subtitle: isSpanish
      ? selected.length + (selected.length === 1 ? ' producto' : ' productos') + ' en esta categoría'
      : selected.length + (selected.length === 1 ? ' product' : ' products') + ' in this category',
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Organization', '@id': siteOrigin + '/#organization', name: 'INNOKANG', url: siteOrigin + '/' },
        {
          '@type': 'CollectionPage', '@id': canonical, name: title, description, url: canonical,
          inLanguage: isSpanish ? 'es' : 'en',
          isPartOf: { '@id': siteOrigin + '/#website' },
          mainEntity: { '@type': 'ItemList', numberOfItems: selected.length,
            itemListElement: selected.slice(0, 100).map((product, index) => ({
              '@type': 'ListItem', position: index + 1, url: siteOrigin + productPath(product),
              name: matchingCopy(product)?.[isSpanish ? 'es' : 'en'].title || (isSpanish && product.name_es) || product.name
            }))
          }
        },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: isSpanish ? 'Inicio' : 'Home', item: siteOrigin + '/' },
          { '@type': 'ListItem', position: 2, name: isSpanish ? 'Productos' : 'Products', item: siteOrigin + '/products' },
          { '@type': 'ListItem', position: 3, name: displayName, item: canonical }
        ]},
        ...(faqs.length ? [faqSchema(faqs)] : [])
      ]
    }
  };
}

const catalogRevision = '2026-12-21';
function d1Details(es) {
  const t=(en,sp)=>es?sp:en;
  const rows=[
    ['Semaglutide','Semaglutida','0.01',74,'0.74'],
    ['Semaglutide','Semaglutida','0.0125',30,'0.375'],
    ['Semaglutide','Semaglutida','0.0125',60,'0.75'],
    ['Semaglutide','Semaglutida','0.0156',48,'0.75'],
    ['Liraglutide','Liraglutida','0.01',30,'0.3'],
    ['Liraglutide','Liraglutida','0.01',50,'0.5'],
    ['Teriparatide','Teriparatida','0.01',8,'0.08'],
    ['Teriparatide','Teriparatida','0.005',16,'0.08'],
    ['FSH','FSH','0.0208',36,'0.75'],
    ['Insulin','Insulina','0.01',60,'0.60'],
    ['Insulin degludec / insulin aspart','Insulina degludec / insulina asparta','0.01',80,'0.8'],
    ['Insulin degludec / liraglutide','Insulina degludec / liraglutida','0.01',50,'0.5']
  ];
  const decimal=v=>es?v.replace('.',','):v;
  return `<section class="product-overview" id="d1-specifications">
  <h3>${t('D1 pen design','Diseño de la pluma D1')}</h3>
  <ul><li>${t('A large window shows the setting selected with the rotary dial. The dial allows corrections before delivery.','El visor amplio muestra el ajuste del selector giratorio y permite comprobar las correcciones antes de la administración.')}</li>
  <li>${t('The mechanism provides audible and tactile feedback during adjustment and delivery. An indicator shows the remaining dose.','El mecanismo ofrece señales sonoras y táctiles durante el ajuste y la administración. Un indicador muestra la dosis restante.')}</li>
  <li>${t('A bayonet fitting secures the cartridge during assembly. Confirm the cartridge drawing and interface before ordering.','El acoplamiento de bayoneta sujeta el cartucho durante el montaje. Confirme el plano y la interfaz del cartucho antes del pedido.')}</li></ul>
  <h3>${t('D1 configurations for 3 mL cartridges','Configuraciones D1 para cartuchos de 3 ml')}</h3>
  <p>${t('Each row represents a separate device configuration. The values describe the selector mechanism, not a prescribed dose. Verify the specific formulation, cartridge and market requirements against the technical file for the selected version.','Cada fila corresponde a una versión distinta. Los valores describen el selector y no indican una dosis prescrita. Verifique la formulación, el cartucho y los requisitos del mercado en la documentación técnica de la versión elegida.')}</p>
  <div style="overflow-x:auto" tabindex="0"><table style="width:100%;min-width:480px;font-variant-numeric:tabular-nums"><thead><tr>${[t('Application','Aplicación'),t('Step (mL)','Paso (ml)'),t('Total steps','Pasos totales'),t('Range (mL)','Intervalo (ml)')].map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows.map(([en,sp,inc,n,max])=>`<tr><th scope="row">${t(en,sp)}</th><td>${decimal(inc)}</td><td>${n}</td><td>0–${decimal(max)}</td></tr>`).join('')}</tbody></table></div>
  <h3>${t('Colors, printing and samples','Colores, impresión y muestras')}</h3>
  <p>${t('For a custom order, specify the colors of the cap, barrel and button and send your logo artwork. Ask which options are available for your D1 version and request a sample to check the scale, markings and packaging before bulk production.','Para personalizar el pedido, indique los colores del capuchón, el cuerpo y el botón y envíe el diseño del logotipo. Consulte las opciones de su versión D1 y solicite una muestra para revisar la escala, las marcas y el embalaje antes de la producción en serie.')}</p></section>`;
}
function matchingCopy(product) {
  let copy = productCopy[product.id];
  if (copy && product.id==='injection-pen-di-disposable-01') copy={...copy,
    en:{title:'D1 Disposable Injection Pen | 3 mL Empty Pen Injector',
      description:'Compare D1 empty disposable pen configurations for 3 mL cartridges. Review selector increments, volume ranges, custom colors and bulk supply options.',
      spec:'D1 · Empty disposable pen · 3 mL cartridge format · Variable dose',
      question:'What is the D1 disposable injection pen?',
      answer:'The D1 is a disposable, variable-dose pen injector designed for a 3 mL cartridge. INNOKANG supplies the device empty, without medication. The D1 family includes distinct selector configurations for insulin, GLP-1 and other pharmaceutical projects. The smallest adjustment and maximum selectable volume depend on the version.'},
    es:{title:'Pluma inyectora desechable D1 vacía de 3 ml',
      description:'Compare las configuraciones de la pluma D1 para cartuchos de 3 ml, los incrementos del selector y las opciones de personalización al por mayor.',
      spec:'D1 · Pluma desechable vacía · Cartucho de 3 ml · Dosis variable',
      question:'¿Qué es la pluma inyectora desechable D1?',
      answer:'La D1 es una pluma de dosis variable para cartuchos de 3 ml. INNOKANG la suministra vacía, sin medicamento. La familia D1 incluye configuraciones distintas para proyectos de insulina, GLP-1 y otros productos farmacéuticos. El incremento mínimo y el volumen máximo seleccionable dependen de la versión.'}
  };
  // Do not mask later CMS edits. Fall back to the live record as soon as it changes.
  return copy && copy.name === product.name && copy.specifications === product.specifications &&
    copy.revision === product.updated_at ? copy : undefined;
}

function ringGallery(es, pictures = ringImages, customLabels = null) {
  const labels = customLabels || (es ? ['Anillo de circuncisión pediátrico con mango', 'Anillo y ligadura'] :
    ['Clear pediatric circumcision ring with handle', 'Circumcision ring with separate ligature']);
  const zoom = es ? 'Ampliar imagen' : 'Enlarge image';
  return `<section class="ring-gallery">
    <a class="ring-main" href="${pictures[0]}" target="_blank" rel="noopener" title="${zoom}">
      <img src="${pictures[0]}" alt="${labels[0]}" fetchpriority="high">
    </a>
    <div class="ring-views">${pictures.map((src,i) =>
      `<a href="${src}" target="_blank" rel="noopener" aria-current="${i===0}" title="${labels[i]}"><img src="${src}" alt="${labels[i]}"></a>`).join('')}</div>
    <p aria-live="polite">${labels[0]}</p>
    <dialog aria-label="${zoom}"><button type="button" aria-label="${es?'Cerrar':'Close'}">×</button><img src="${pictures[0]}" alt="${labels[0]}"></dialog>
  </section>`;
}
const ringStyles = `.product-overview table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.55;color:#12344a}
.product-overview th,.product-overview td{text-align:left;border:1px solid #c1dee5;padding:9px;vertical-align:top}
.product-overview th{background:#eaf6f8;width:42%}
#detail>div:first-child:has(.ring-gallery){min-height:0}
.ring-gallery{width:100%;min-width:0;text-align:center}.ring-main{cursor:zoom-in;display:block}
.ring-gallery .ring-main img{width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:white}
.ring-views{display:flex;gap:12px;justify-content:center;margin-top:14px}
.ring-views a{display:block;width:min(28%,92px);padding:3px;background:white;border-radius:10px;border:2px solid #d1e0e6}
.ring-views a:hover,.ring-views [aria-current=true]{border-color:#087e9b}
.ring-views a img{height:auto;width:100%;aspect-ratio:1;object-fit:contain}
.ring-gallery p{margin:10px 0 0;color:#35566c;font-size:15px}
.ring-gallery dialog{border:0;padding:0;border-radius:12px;max-width:96vw;max-height:93vh}
.ring-gallery dialog::backdrop{background:#081d32cd}
.ring-gallery dialog img{width:auto;height:auto;max-width:96vw;max-height:92vh}
.ring-gallery dialog button{position:absolute;right:8px;top:8px;border:0;border-radius:50%;background:#0c263d;color:white;width:40px;height:40px;cursor:pointer;font-size:26px}`;
function initRingGallery(){
  const gallery=document.querySelector('.ring-gallery');
  if(!gallery)return;
  const main=gallery.querySelector('.ring-main'), large=main.querySelector('img');
  const views=gallery.querySelectorAll('.ring-views a'),dialog=gallery.querySelector('dialog');
  views.forEach(link=>link.addEventListener('click',event=>{
    event.preventDefault();
    views.forEach(v=>v.setAttribute('aria-current',String(v===link)));
    large.src=main.href=link.href;
    large.alt=gallery.querySelector('p').textContent=link.querySelector('img').alt;
  }));
  main.addEventListener('click',event=>{
    if(!dialog.showModal)return;
    event.preventDefault();
    const picture=dialog.querySelector('img');
    picture.src=large.src;picture.alt=large.alt;dialog.showModal();
  });
  dialog.addEventListener('click',()=>dialog.close());
}
function d2Sourcing(es) {
  const rows = [
    ['/empty-injection-pen-supplier', 'Empty Injection Pen', 'Compare D1 and D2 models', 'Plumas inyectoras vacías', 'Compare los modelos D1 y D2'],
    ['/empty-injection-pen-wholesale', 'Empty Injection Pen Wholesale', 'Request bulk pricing and samples', 'Plumas vacías al por mayor', 'Solicite precios y muestras'],
    ['/empty-peptide-pen', 'Empty Peptide Pen', 'Review cartridge and device requirements', 'Plumas vacías para péptidos', 'Revise los requisitos del cartucho y del dispositivo']
  ];
  return '<section class="catalog-links"><h2>' + (es ? 'Recursos de compra para la D2' : 'D2 purchasing resources') + '</h2><ul>' +
    rows.map(([path,en,note,sp,nota]) => '<li><a href="' + localizedPath(path,es) + '">' + (es ? sp : en) + '</a> — ' + (es ? nota : note) + '</li>').join('') + '</ul></section>';
}

function productLinks(ids, catalog, es, heading, guidePath = '', includePenLinks = true) {
  const lang = es ? 'es' : 'en';
  const links = [];
  for (const id of ids) {
    const target = catalog.find(p => p.id === id);
    if (!target || !matchingCopy(target)) continue;
    const targetCopy = matchingCopy(target);
    const label = targetCopy[lang].title;
    const href = localizedPath(productPath(target), es);
    links.push('<li><a href="' + escapeHtml(href) + '">' + escapeHtml(label) + '</a></li>');
  }
  if (guidePath === '/plastibell-circumcision-guide') links.push('<li>' + chartLink(es) + '</li>');
  if (guidePath === '/injection-pen-guide') links.push((includePenLinks ? '<li>' + penClusterLinks(es) + '</li>' : '') + '<li>' + sourceLink(es) + '</li><li>' + penLink(es) + '</li>');
  if (guidePath) {
    links.push('<li><a href="' + localizedPath(guidePath, es) + '">' + escapeHtml(guideLinks[guidePath][lang]) + '</a></li>');
  }
  return links.length ? '<section class="catalog-links"><h2>' + heading + '</h2><ul>' + links.join('') + '</ul></section>' : '';
}


/* Catalogue detail layout: category knowledge describes selection criteria, not unverified model specifications. */
const detailProfiles = [["dermaplaning|\\b10R\\b","10R dermaplaning blade / butter blade","hoja 10R de dermaplaning","A rounded blade profile distinguishes the 10R from pointed scalpel shapes; compare carbon steel and stainless steel versions for the exact handle and packaging.","El perfil redondeado distingue la hoja 10R de las hojas puntiagudas; compare acero al carbono e inoxidable según mango y envase.","Steel grade, blade number, handle fit, sterile pouch and box count","Tipo de acero, número de hoja, mango, sobre estéril y unidades por caja"],["surgical blade remover","scalpel blade remover","extractor de hojas de bisturí","Blade removal accessories are selected by the compatible handle and blade format; disposal and capacity requirements depend on the design.","Los extractores se seleccionan según mango y hoja; el desecho y la capacidad dependen del diseño.","Compatible blade and handle, collection capacity, disposal format","Hoja y mango compatibles, capacidad y formato de desecho"],["scalpel handle","reusable scalpel handle","mango de bisturí reutilizable","A scalpel handle and blade use a matching fitting; compare the fitting reference rather than assuming all blade sizes are interchangeable.","El mango y la hoja tienen acoplamientos correspondientes; no suponga que todos los tamaños son intercambiables.","Handle number, blade fitting, material, validated reprocessing instructions","Número de mango, acoplamiento, material e instrucciones de reprocesamiento"],["disposable scalpels","single-use scalpel","bisturí desechable","A disposable scalpel combines a blade and a handle in a single product. The blade number, handle format and protective packaging distinguish the catalogue references.","El bisturí desechable combina hoja y mango. El número de hoja, formato del mango y envase distinguen las referencias.","Blade profile, steel, handle design, packaging and sterility","Perfil, acero, diseño de mango, embalaje y esterilidad"],["surgical blades","sterile surgical scalpel blades","hojas estériles de bisturí","Blade families differ in cutting-edge geometry, steel and handle fitting. Carbon steel and stainless steel may differ in corrosion resistance; compare the exact alloy and edge specifications.","Las familias de hojas difieren en geometría, acero y acoplamiento. Compare la aleación, resistencia a la corrosión y especificaciones del filo.","Blade number, steel, handle fitting, sterilization and pack quantity","Número de hoja, acero, acoplamiento, esterilización y cantidad"],["sutures","surgical sutures / surgical thread","suturas quirúrgicas / hilo quirúrgico","Sutures are distinguished by material, absorbability, filament structure, thread diameter and needle configuration. These attributes are not interchangeable; the exact retention and absorption data belong to the reference's technical sheet.","Las suturas se distinguen por material, absorción, estructura del hilo, diámetro y aguja. Los datos de resistencia y absorción corresponden a la ficha de cada referencia.","USP size, thread length, needle curve and point, material, sterility","Calibre USP, longitud, curvatura y punta de aguja, material y esterilidad"],["injection pen|pen injector","empty injection pen / pen injector","pluma inyectora vacía","Disposable and reusable pen injectors differ in cartridge format and service life. Dose selector increments, cartridge fit and delivery performance are configuration-specific; an empty device does not include medicine.","Las plumas desechables y reutilizables difieren en cartucho y vida de servicio. El incremento, ajuste y rendimiento dependen de la configuración; el dispositivo vacío no incluye medicamento.","Cartridge format, dose selector, needle interface, empty supply, packaging","Formato de cartucho, selector, conexión de aguja, suministro vacío y embalaje"],["insulin pen needle","pen needle","aguja para pluma","Pen needles differ by gauge, needle length and connection geometry. Verify fit with the specific pen rather than relying on a generic compatibility claim.","Las agujas varían en calibre, longitud y conexión. Verifique el ajuste con la pluma específica.","Gauge (G), needle length, pen fitting, sterile packaging","Calibre (G), longitud, conexión y embalaje estéril"],["glass syringe","glass syringe / prefillable syringe components","jeringa de vidrio / componentes precargables","Glass syringe components can differ by barrel format, tip and closure. A prefillable format does not mean a device is supplied with a pharmaceutical product.","Los componentes de vidrio difieren en cuerpo, punta y cierre. Un formato precargable no implica suministro de medicamento.","Nominal volume, barrel drawing, tip type, stopper and closure, fill status","Volumen nominal, plano del cuerpo, punta, tapón, cierre y estado de llenado"],["oral syringe","oral dosing syringe","jeringa dosificadora oral","Oral dosing syringes use a graduated barrel for volume measurement. Confirm the oral-only connection and labeling; do not assume an injection use.","Las jeringas orales usan un cuerpo graduado. Confirme la conexión y etiqueta para uso oral; no presuponga uso inyectable.","Volume, graduations, tip dimensions, cap, markings","Volumen, graduación, punta, tapa y marcados"],["insulin syringe","insulin syringe","jeringa de insulina","Volume, scale and needle configuration distinguish insulin syringe references. Confirm the concentration-specific markings and labeled intended use.","Volumen, escala y aguja distinguen las referencias. Confirme las marcas específicas de concentración y el uso indicado.","Nominal volume, scale, needle gauge and length, unit marking","Volumen, escala, calibre, longitud y unidades marcadas"],["syringe","plastic syringe / graduated syringe","jeringa de plástico graduada","A syringe is specified by nominal volume, graduations, plunger and tip geometry. Intended use and fluid-path requirements depend on the particular model.","La jeringa se especifica por volumen, graduación, émbolo y punta. El uso previsto y los requisitos de contacto dependen del modelo.","Volume, graduation scale, tip type, plunger, intended use","Volumen, graduación, punta, émbolo y uso previsto"],["stopcock","medical stopcock / flow control valve","llave de paso médica","Two-way and three-way stopcocks differ in port arrangement. Drawings, connector orientation and flow-path specifications are essential when selecting components for a system.","Las llaves de dos y tres vías difieren en puertos. Los planos, orientación de conexiones y vías de flujo son importantes para seleccionar componentes.","Port count, connector type, material, flow-path drawing and pack","Número de puertos, conexión, material, plano y envase"],["needle free connector","needleless connector / IV access connector","conector sin aguja","Needle-free connector designs differ by interface, displacement characteristics and priming volume. Extension-set versions also require tubing specifications.","Los conectores sin aguja difieren en interfaz, desplazamiento y volumen de cebado; con extensión requieren datos del tubo.","Connector interface, displacement type, priming volume, extension length","Interfaz, desplazamiento, volumen de cebado y longitud de extensión"],["female to female|luer lock connector","female-to-female Luer connector","conector Luer hembra-hembra","Luer adapters are defined by connection gender and locking geometry. Verify dimensional drawings and intended fluid-path compatibility.","Los adaptadores Luer se definen por tipo de conexión y bloqueo. Verifique planos y compatibilidad de la vía de fluido.","Connector gender, lock geometry, material, dimensions","Tipo de conexión, bloqueo, material y dimensiones"],["heparin cap","IV catheter cap / injection cap","tapón de catéter IV","Connector caps differ by interface and closure design. Confirm whether the reference has a puncturable membrane and its labeled use.","Los tapones difieren en interfaz y cierre. Confirme si la referencia incluye membrana perforable y su uso etiquetado.","Connector fit, cap design, membrane, sterility and packaging","Acoplamiento, diseño, membrana, esterilidad y embalaje"],["combi stopper","combination Luer stopper","tapón Luer combinado","Combination stoppers are closure accessories; compare the connection ends and exact sealing geometry before matching them to another component.","Los tapones combinados son accesorios de cierre; compare extremos y geometría de sellado antes de combinarlos.","Connector ends, sealing geometry, material and pack","Extremos de conexión, geometría, material y envase"],["Y injection site","Y injection site / Y connector","conector en Y","Y-site assemblies are selected by branch layout and connection type. Verify the exact design and the intended fluid path.","Los conectores en Y se seleccionan según disposición de ramas y conexión. Verifique diseño y vía prevista.","Branch geometry, joining method, material, lumen dimensions","Geometría de ramas, unión, material y dimensiones"],["hemostasis valve","hemostasis valve / introducer valve","válvula de hemostasia","Valve references differ by access diameter, connector layout and seal mechanism. Compare system drawings and documented compatibility.","Las válvulas difieren por diámetro de acceso, conexiones y mecanismo de sellado; compare planos y compatibilidad documentada.","French size, seal mechanism, connection layout, accessories","Calibre Fr, mecanismo de sellado, conexiones y accesorios"],["endoscopic injection needle","endoscopic injection needle / sclerotherapy needle","aguja de inyección endoscópica","Endoscopic injection needles are specified by needle diameter and length, sheath dimensions and working length. Match the accessory to the endoscope channel using its documentation.","Las agujas endoscópicas se especifican por diámetro, longitud, vaina y longitud útil. Verifique el canal del endoscopio con su documentación.","Needle gauge/diameter, needle length, sheath diameter, working length","Calibre o diámetro, longitud de aguja, vaina y longitud útil"],["multi-band ligator","endoscopic band ligator","ligador multibanda endoscópico","Band ligation devices vary by band count and compatible endoscope format. Confirm the complete kit contents and fitting range.","Los ligadores varían por número de bandas y formato del endoscopio. Confirme contenido del kit y ajuste.","Band count, cap dimensions, endoscope compatibility, kit contents","Número de bandas, dimensiones, compatibilidad y contenido"],["hemoclip","endoscopic hemostatic clip / rotatable clip","clip hemostático endoscópico","Clip delivery systems differ by jaw opening, working length and deployment mechanism. Endoscope channel requirements are model-specific.","Los sistemas de clips difieren en apertura, longitud útil y mecanismo de despliegue. El canal requerido depende de la referencia.","Clip opening, working length, shaft diameter, rotation mechanism","Apertura, longitud útil, diámetro y mecanismo de rotación"],["biopsy forceps","endoscopic biopsy forceps","pinza de biopsia endoscópica","Biopsy forceps are offered in different jaw and shaft formats across the industry. Compare cup design and working-channel requirements.","Las pinzas de biopsia existen con diversas bocas y ejes. Compare diseño de copa y requisitos de canal.","Cup shape, jaw size, shaft diameter, working length","Forma de copa, tamaño, diámetro y longitud útil"],["polypectomy snare","endoscopic polypectomy snare","asa de polipectomía endoscópica","Snare accessories differ by loop dimensions, wire design and electrical connection where applicable. Confirm the exact generator compatibility, if applicable.","Las asas difieren en dimensiones del lazo, diseño del alambre y conexión eléctrica cuando corresponda. Confirme compatibilidad.","Loop shape and size, working length, shaft, connector","Forma y tamaño del lazo, longitud útil, eje y conexión"],["electrosurgical knife","endoscopic electrosurgical knife","bisturí electroquirúrgico endoscópico","Electrosurgical knives differ by tip geometry and connection type. Match the exact accessory to its documented compatible system.","Los bisturíes electroquirúrgicos difieren en geometría de punta y conexión. Verifique el sistema compatible documentado.","Tip geometry, shaft diameter, working length, electrical connector","Geometría, diámetro, longitud útil y conexión eléctrica"],["balloon dilatation","endoscopic balloon dilation catheter","catéter de dilatación con balón","Balloon dilation catheters are distinguished by expanded balloon diameters, length and shaft design. Pressure and compatibility data must come from the exact reference.","Los catéteres con balón se distinguen por diámetros expandidos, longitud y eje. Presión y compatibilidad deben proceder de la ficha exacta.","Balloon diameter range, balloon length, working length, pressure chart","Diámetros del balón, longitud, longitud útil y tabla de presión"],["stone extraction basket","endoscopic retrieval basket","cesta endoscópica de extracción","Retrieval baskets differ by wire arrangement, opening shape and dimensions. Verify working length and compatible channel or sheath.","Las cestas difieren por alambres, forma y dimensiones de apertura. Verifique longitud útil y canal o vaina.","Basket opening, wire count, shape, shaft and working length","Apertura, número de alambres, forma, eje y longitud útil"],["gastrostomy|\\bPEG\\b","enteral feeding tube / gastrostomy device","dispositivo de gastrostomía / alimentación enteral","Gastrostomy devices are selected by French size, length, retention design and feeding connection. Low-profile buttons and conventional tubes have different configurations; accessories must match the exact reference.","Los dispositivos se seleccionan por calibre Fr, longitud, retención y conexión enteral. Botones y tubos convencionales tienen configuraciones distintas; confirme accesorios.","French size, shaft or stoma length, retention design, connector, extension set","Calibre Fr, longitud, retención, conexión y extensión"],["circumcision ring|plastibell","pediatric circumcision ring","anillo pediátrico de circuncisión","Ring-based circumcision devices differ in ring diameter and supplied components. The size range is a procurement specification, not a patient-sizing instruction.","Los dispositivos de anillo difieren en diámetro y componentes. La gama es una especificación de compra, no una instrucción de selección clínica.","Ring diameter, package contents, material, labels","Diámetro, contenido del envase, material y etiquetas"],["circumcision stapler","circumcision stapler device","dispositivo grapador de circuncisión","Stapler-based and ring-based circumcision devices are distinct product types. Confirm the stapler reference, size designation and supplied components.","Los dispositivos de grapas y anillos son tipos distintos. Confirme referencia, tamaño y componentes.","Reference size, kit contents, labeled intended use, packaging","Tamaño de referencia, contenido, uso declarado y embalaje"],["enema bag","silicone enema bag kit","kit de bolsa de enema de silicona","An enema bag kit is differentiated by reservoir capacity, tubing, accessories and cleaning instructions. Reuse status must follow the exact product labeling.","El kit se distingue por capacidad, tubo, accesorios e instrucciones de limpieza. La reutilización debe seguir la etiqueta exacta.","Reservoir capacity, bag material, tubing, accessories, reuse instructions","Capacidad, material, tubo, accesorios e instrucciones de reutilización"],["enema bulb|vaginal douche","bulb irrigation accessory","accesorio de irrigación con pera","Bulb-style products vary by reservoir volume and nozzle configuration. Confirm the labeled use, materials and cleaning instructions.","Los productos tipo pera varían por volumen y boquilla. Confirme uso etiquetado, materiales e instrucciones de limpieza.","Volume, bulb material, nozzle, labeled use","Volumen, material, boquilla y uso etiquetado"],["urine leg bag","urinary drainage leg bag","bolsa urinaria de pierna","Urine leg bags differ by capacity, inlet tubing, outlet design and attachment accessories.","Las bolsas de pierna difieren por capacidad, tubo de entrada, salida y accesorios de fijación.","Capacity, inlet tube, outlet valve, straps and packaging","Capacidad, tubo, válvula, correas y embalaje"],["ostomy|colostomy","ostomy pouch / colostomy bag","bolsa de ostomía","A one-piece pouch integrates the skin barrier and collection pouch; a two-piece system separates those components. Confirm the coupling system and opening format.","Una bolsa de una pieza integra barrera y bolsa; el sistema de dos piezas las separa. Confirme acoplamiento y abertura.","One- or two-piece design, barrier opening, coupling, drainage format","Una o dos piezas, abertura, acoplamiento y drenaje"],["foley catheter","Foley urinary catheter","catéter urinario Foley","Foley catheter references vary by French size, lumen configuration, balloon and length. Material and retention parameters are reference-specific.","Los catéteres Foley varían en calibre Fr, luces, balón y longitud. Material y retención dependen de la referencia.","French size, lumen count, balloon specification, length, material","Calibre Fr, número de luces, balón, longitud y material"],["ureteral stent","double-J ureteral stent","catéter ureteral doble J","Double-J stents are distinguished by French size, length, material and supplied accessories. Confirm the exact reference and radiographic specification.","Los catéteres doble J se distinguen por calibre, longitud, material y accesorios. Confirme referencia y especificaciones radiográficas.","French size, length, material, guidewire/accessories","Calibre Fr, longitud, material y guía/accesorios"],["hemodialysis catheter","hemodialysis catheter kit","kit de catéter de hemodiálisis","Dialysis catheter kits are differentiated by duration designation, lumen arrangement, French size and length. Kit contents and labeled use need model-specific verification.","Los kits se distinguen por duración declarada, luces, calibre y longitud. Verifique contenido y uso etiquetado.","Duration designation, lumen count, French size, length, kit components","Duración declarada, luces, calibre, longitud y componentes"],["central venous catheter","central venous catheter kit / CVC","kit de catéter venoso central","CVC kits differ in lumen count, diameter, catheter length and accessory configuration. Request the exact kit packing list.","Los kits CVC difieren en número de luces, diámetro, longitud y accesorios. Solicite lista de componentes.","Lumen count, French size, catheter length, kit components","Luces, calibre Fr, longitud y componentes"],["hysterosalpingography|HSG catheter","HSG catheter","catéter HSG","HSG catheter designs differ by shaft diameter, length, connector and retention configuration. Compare the model-specific technical drawing.","Los catéteres HSG difieren por diámetro, longitud, conexión y retención. Compare el plano técnico.","French size, shaft length, connection, retention configuration","Calibre Fr, longitud, conexión y retención"],["infusion pump","elastomeric infusion pump","bomba elastomérica de infusión","An elastomeric pump uses a resilient reservoir; capacity and flow specifications are reference-specific. Verify its performance data rather than assuming a fixed flow rate across models.","Una bomba elastomérica utiliza un reservorio elástico; capacidad y flujo dependen de la referencia. Verifique datos de rendimiento.","Reservoir volume, labeled flow rate, tubing configuration, performance data","Volumen, flujo declarado, tubo y datos de rendimiento"],["infusion set","IV infusion set","equipo de infusión IV","Infusion set configurations differ in tubing length, connector design, drip chamber and optional components. Select by exact labelled specifications.","Los equipos difieren en longitud, conector, cámara de goteo y componentes opcionales. Seleccione según ficha.","Tubing length, connector, drip chamber, filter and optional sites","Longitud, conector, cámara, filtro y sitios opcionales"],["bone marrow needle","bone marrow aspiration / biopsy needle","aguja de aspiración o biopsia de médula ósea","Aspiration and biopsy needles are distinct configurations. Gauge, shaft length, tip design and included components should be evaluated for the selected reference.","Las agujas de aspiración y biopsia son configuraciones distintas. Evalúe calibre, longitud, punta y componentes por referencia.","Gauge, shaft length, tip, aspiration/biopsy reference, accessories","Calibre, longitud, punta, referencia y accesorios"],["biopsy needle","core biopsy needle","aguja de biopsia","Automatic and semi-automatic biopsy needle systems have different mechanisms. Gauge, needle length and sample-notch specifications are model-specific.","Los sistemas automáticos y semiautomáticos difieren en mecanismo. Calibre, longitud y ranura dependen de la referencia.","Gauge, needle length, mechanism, sample notch, packaging","Calibre, longitud, mecanismo, ranura y envase"],["spinal needle","spinal puncture needle","aguja espinal","Spinal needles differ by gauge, shaft length and point geometry. Confirm all indicators from the technical datasheet and labeling.","Las agujas espinales difieren por calibre, longitud y geometría de punta. Verifique la ficha y etiqueta.","Gauge, shaft length, tip design, introducer and packaging","Calibre, longitud, punta, introductor y envase"],["epidural kit","epidural anesthesia kit","kit epidural","Epidural kits vary in needle, catheter and accessory configuration. Confirm the kit inventory and exact labeling.","Los kits epidurales varían en aguja, catéter y accesorios. Confirme inventario y etiqueta.","Needle and catheter specifications, connector, component list","Especificaciones de aguja y catéter, conexión y componentes"],["acupuncture needle","acupuncture needle","aguja de acupuntura","Acupuncture needle references differ by diameter, length, handle and package format. Request material and sterilization information by model.","Las agujas de acupuntura difieren por diámetro, longitud, mango y presentación. Solicite datos por modelo.","Diameter, length, handle, material and sterile packaging","Diámetro, longitud, mango, material y embalaje estéril"],["laryngeal mask","laryngeal mask airway / LMA","mascarilla laríngea","Laryngeal mask airways differ by size, cuff configuration and connector design. Size markings and intended use must follow the reference's labeling.","Las mascarillas laríngeas difieren en tamaño, manguito y conexión. Los tamaños y uso deben seguir la etiqueta.","Size, cuff design, connector, material, kit contents","Tamaño, manguito, conexión, material y componentes"],["oropharyngeal airway","Guedel oropharyngeal airway","cánula orofaríngea Guedel","Guedel-style airways are differentiated by length and size designations. Confirm the catalogue dimensions and color codes rather than assuming universal coding.","Las cánulas tipo Guedel se distinguen por longitud y tamaño. Confirme dimensiones y colores del catálogo.","Size number, length, material, color coding","Número, longitud, material y código de color"],["resuscitator","manual resuscitator / oxygen reservoir bag","resucitador manual / bolsa de oxígeno","Manual resuscitator sets vary by bag size, patient interface, valve and reservoir components. Confirm the exact set and technical documentation.","Los resucitadores varían en bolsa, interfaz, válvula y reservorio. Confirme conjunto y documentación.","Bag size, patient interface, valve design, oxygen reservoir","Tamaño, interfaz, válvula y reservorio de oxígeno"],["manual vacuum aspiration","manual vacuum aspiration kit","kit de aspiración manual al vacío","Manual vacuum aspiration kits are selected by device and accessory configuration. Verify labeled intended use and contents through current manufacturer documentation.","Los kits se seleccionan por configuración y accesorios. Verifique uso declarado y contenido con documentación vigente.","Device reference, component list, connector, packaging","Referencia, componentes, conexión y embalaje"],["vaginal speculum","disposable vaginal speculum","espéculo vaginal desechable","Speculum references vary by dimensions, locking design and material. Compare the exact size and packaging.","Los espéculos difieren por dimensiones, bloqueo y material. Compare tamaño y envase.","Size, blade dimensions, locking mechanism, material","Tamaño, dimensiones, bloqueo y material"],["lubricant jelly","medical lubricating jelly sachet","gel lubricante médico en sobre","Sachet products are differentiated by fill quantity, formulation and packaging. Ask for ingredients, labeling and intended-use documentation.","Los sobres se distinguen por cantidad, formulación y envase. Solicite ingredientes, etiqueta y uso previsto.","Fill weight, formulation, sachet material, shelf life","Peso, formulación, material del sobre y vida útil"],["ultrasound gel","ultrasound coupling gel","gel conductor de ultrasonido","Ultrasound coupling products vary by pack volume, formulation and labeled sterility. Confirm compatibility with the intended equipment and application.","Los geles varían en volumen, formulación y esterilidad declarada. Confirme compatibilidad con el equipo y uso.","Pack volume, formulation, sterility status, storage","Volumen, formulación, esterilidad y conservación"],["burn dressing","burn dressing / burn gel","apósito o gel para quemaduras","Dressings and gels are differentiated by formulation, size, pack type and intended-use labeling. Obtain the exact composition before procurement.","Los apósitos y geles se distinguen por formulación, tamaño, envase y uso etiquetado. Solicite composición exacta.","Formulation, dressing size or fill volume, packaging, labeling","Formulación, tamaño o volumen, envase y etiqueta"],["surgical pack","universal surgical procedure pack","kit quirúrgico universal","Surgical packs consolidate specified components in one kit. Material layers, drape sizes and pack contents should be confirmed line by line.","Los kits reúnen componentes especificados. Confirme capas, dimensiones de paños y contenido línea por línea.","Pack inventory, drape dimensions, fabric material, packaging","Inventario, dimensiones, tejido y embalaje"],["pipette tips","laboratory pipette tips","puntas de pipeta de laboratorio","Pipette tips differ by nominal volume, fit, filter status and packaging. Compatibility must be checked against the pipette model.","Las puntas varían en volumen, ajuste, filtro y envase. Verifique compatibilidad con la pipeta.","Volume, pipette fit, filter, rack/bulk format, sterility status","Volumen, ajuste, filtro, gradilla o granel y esterilidad"],["centrifuge tube","conical centrifuge tube / sample tube","tubo cónico de centrífuga","Centrifuge tubes differ in nominal volume, cap type, material and rated conditions. Verify rotor fit and documented centrifugation rating.","Los tubos varían en volumen, tapa, material y condiciones nominales. Verifique ajuste al rotor y clasificación.","Volume, tube geometry, cap, rated RCF, packaging","Volumen, geometría, tapa, RCF nominal y embalaje"],["vacuum urine container","vacuum urine specimen collection container","recipiente de muestras de orina al vacío","Vacuum-transfer specimen containers differ in collection volume and tube-interface design. Confirm intended specimen type and transfer compatibility.","Los recipientes de transferencia al vacío difieren en volumen e interfaz. Confirme tipo de muestra y compatibilidad.","Container capacity, closure, transfer interface, tube format","Capacidad, cierre, interfaz y formato de tubo"],["urine collection cup","urine specimen collection cup","vaso de recogida de orina","Specimen cups vary by capacity, closure design and labeling. Verify leak-resistance documentation and whether the model is sterile.","Los vasos varían en capacidad, cierre y etiqueta. Verifique documentación de resistencia a fugas y esterilidad.","Volume, closure type, material, labeling and packaging","Volumen, cierre, material, etiqueta y embalaje"],["dental articulator","dental laboratory articulator","articulador dental de laboratorio","Dental articulators are differentiated by frame geometry, mounting format and adjustment features. Compare the intended model dimensions.","Los articuladores se distinguen por geometría, montaje y ajustes. Compare dimensiones del modelo.","Frame size, mounting format, material, adjustment design","Tamaño, montaje, material y ajuste"],["shoe cover dispenser","automatic shoe cover dispenser","dispensador automático de cubrecalzado","Shoe-cover dispensers differ by compatible cover format, mechanism and loading capacity. Confirm cover consumables and replacement availability.","Los dispensadores difieren por cubrecalzado compatible, mecanismo y capacidad. Confirme consumibles y repuestos.","Compatible shoe cover format, loading capacity, mechanism, dimensions","Formato de cubrecalzado, capacidad, mecanismo y dimensiones"],["suture practice pad|silicone skin kit","silicone suturing practice pad","almohadilla de práctica de sutura","Practice pads are training products, not patient-use medical devices. Compare the layer construction, dimensions and included training accessories.","Las almohadillas son productos de formación, no de uso en pacientes. Compare capas, dimensiones y accesorios.","Pad dimensions, layers, material and included practice accessories","Dimensiones, capas, material y accesorios de práctica"]];
function detailKnowledge(source, es) {
  const n=String(source.name||'');
  const row=detailProfiles.find(x=>new RegExp(x[0],'i').test(n));
  const t=(en,sp)=>es?sp:en;
  const alias=row ? row[es?2:1] : n;
  const explanation=row ? row[es?4:3] : t('Compare the product reference, technical drawing, labeling and complete package contents before selecting a configuration.','Compare la referencia, plano técnico, etiqueta y contenido completo antes de seleccionar una configuración.');
  const selectors=row ? row[es?6:5] : t('Product reference, dimensions, materials, compatibility and packaging','Referencia, dimensiones, materiales, compatibilidad y embalaje');
  const questions=[
    {question:t('What should distributors check when comparing '+alias+' options?','¿Qué deben verificar los distribuidores al comparar opciones de '+alias+'?'),answer:t('Compare '+selectors.charAt(0).toLowerCase()+selectors.slice(1)+'. Request the exact reference and supporting technical sheet before ordering.','Compare '+selectors.charAt(0).toLowerCase()+selectors.slice(1)+'. Solicite la ficha de la referencia exacta antes de realizar el pedido.')},
    {question:t('How do I choose a manufacturer or supplier of '+alias+' in China?','¿Cómo evalúo a un fabricante o proveedor de '+alias+' en China?'),answer:t('Verify the legal manufacturer, applicable model documentation, labeling, sample quality, confirmed packing and quotation terms. INNOKANG is a medical products export supplier based in Qingdao, China. Ask for manufacturer-specific documentation for the exact product selected.','Verifique el fabricante legal, documentos de la referencia, etiquetado, calidad de muestra, embalaje y condiciones de cotización. INNOKANG es un proveedor exportador de productos médicos en Qingdao, China. Solicite los documentos del fabricante para la referencia elegida.')}
  ];
  const tableRows=[
    [t('Technical selection criteria','Criterios técnicos'),selectors],
    [t('Sample and product verification','Verificación y muestra'),t('Request a technical sheet and sample availability for the required reference.','Solicite ficha técnica y disponibilidad de muestras para la referencia requerida.')],
    [t('Packaging and documentation','Embalaje y documentación'),t('Confirm pack quantities, labeling, applicable storage or sterility information, and market-specific documentation.','Confirme cantidades, etiquetado, conservación o esterilidad aplicable y documentación del mercado.')],
    [t('Wholesale ordering','Compra al por mayor'),t('Provide quantities per reference and destination country; request MOQ, lead time and freight terms.','Indique cantidad por referencia y país de destino; consulte pedido mínimo, plazo y transporte.')]
  ];
  return {questions,alias,markup:'<section class="pd-knowledge" id="product-knowledge"><h2>'+escapeHtml(t('Product knowledge & selection','Información y selección del producto'))+'</h2><p>'+escapeHtml(explanation)+'</p><h3>'+escapeHtml(t('Technical purchasing checklist','Lista de verificación técnica'))+'</h3><div class="pd-table-scroll"><table><tbody>'+tableRows.map(([k,v])=>'<tr><th scope="row">'+escapeHtml(k)+'</th><td>'+escapeHtml(v)+'</td></tr>').join('')+'</tbody></table></div></section>'};
}
function detailRelated(source,catalog,es) {
  const items=catalog.filter(p=>p.id!==source.id&&p.category_id===source.category_id);
  if(!items.length)return '';
  const words=String(source.name||'').toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>3&&!['medical','disposable','sterile','surgical'].includes(w));
  const score=p=>words.filter(w=>String(p.name||'').toLowerCase().includes(w)).length;
  const sorted=items.map((p,i)=>({p,i,score:score(p)})).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,4).map(x=>x.p);
  return '<section class="pd-related" id="related-products"><h2>'+(es?'Productos relacionados':'Related products')+'</h2><div class="pd-related-grid">'+sorted.map(p=>{
    const label=matchingCopy(p)?.[es?'es':'en']?.title||(es&&p.name_es)||p.name;
    const image=imageUrl(p);
    return '<a class="pd-related-card" href="'+escapeHtml(localizedPath(productPath(p),es))+'">'+(image?'<img loading="lazy" decoding="async" src="'+escapeHtml(image)+'" alt="'+escapeHtml(label)+'">':'')+'<span>'+escapeHtml(label)+'</span></a>';
  }).join('')+'</div></section>';
}
const detailLayoutCss = `
.page-hero{background:#f2f7f9!important;color:#375467!important;padding:16px 0!important;border-bottom:1px solid #dce6ea}.page-hero .breadcrumbs{color:#375467!important;margin:0!important;line-height:1.55}.page-hero .breadcrumbs a{color:#15546d!important}.page-hero .quick-quote{display:none!important}
#detail[data-product-id]{display:block!important;max-width:none;color:#17374b}
#detail[data-product-id]>.pd-intro{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,54px);align-items:center;min-height:0;margin-bottom:32px}
#detail .pd-media{border:1px solid #e0e8ec;border-radius:18px;background:#fff;padding:clamp(16px,3vw,32px);min-width:0}
#detail .pd-media>a{display:block;cursor:zoom-in}
#detail .pd-media>a>img{width:100%;height:auto;max-height:460px;aspect-ratio:1;object-fit:contain;display:block}
#detail .pd-summary{min-width:0;padding:10px 0}
#detail .pd-summary .pill{display:inline-block;max-width:100%;white-space:normal}
#detail .pd-summary h1{font-size:clamp(26px,3.2vw,39px);line-height:1.18;margin:15px 0;color:#12304a;overflow-wrap:anywhere}
#detail .pd-summary p{line-height:1.7;color:#455f70;margin:12px 0;overflow-wrap:anywhere}
#detail .pd-short-spec{border-left:3px solid #07819a;background:#f0f7f9;padding:14px 16px;margin:16px 0;color:#244458;line-height:1.6;overflow-wrap:anywhere}
#detail .pd-short-spec strong{display:block;color:#12304a;font-size:13px;margin-bottom:4px}
#detail .pd-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:20px}
#detail .pd-actions .btn{white-space:normal;text-align:center;display:inline-flex;align-items:center;justify-content:center;min-height:44px}
#detail .pd-actions .pd-outline{background:white;color:#08758d;border:1px solid #08758d}
#detail .pd-nav{display:flex;gap:8px 22px;flex-wrap:wrap;border-block:1px solid #dce6ea;padding:14px 0;margin:0 0 28px}
#detail .pd-nav a{font-weight:650;color:#15546d;text-decoration:none;padding:8px 4px;line-height:1.3}
#detail .pd-nav a:hover{text-decoration:underline}
#detail .detail-box{padding:clamp(18px,3.5vw,40px);border:1px solid #e0e8ec;border-radius:16px;background:#fff;min-width:0;overflow-wrap:anywhere}
#detail .detail-box h2,#detail .pd-related h2{font-size:clamp(21px,2.5vw,28px);color:#12304a;line-height:1.3;margin-top:0}
#detail .detail-box h3{color:#12304a}
#detail .detail-box>section,#detail .pd-knowledge{margin-top:28px}
#detail .pd-knowledge{border-top:1px solid #dce6ea;padding-top:24px}
#detail .pd-table-scroll{overflow:auto}
#detail .pd-knowledge table,#detail .product-overview table{width:100%;border-collapse:collapse;table-layout:auto;color:#284658;line-height:1.55}
#detail .pd-knowledge th,#detail .pd-knowledge td,#detail .product-overview th,#detail .product-overview td{padding:12px 15px;border:1px solid #d9e6eb;text-align:left;vertical-align:top;overflow-wrap:anywhere}
#detail .pd-knowledge th,#detail .product-overview th{background:#edf6f8;width:30%}
#detail .pd-related{margin:34px 0 0}
#detail .pd-related-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}
#detail .pd-related-card{border:1px solid #dce6ea;border-radius:12px;padding:13px;display:flex;flex-direction:column;gap:10px;min-width:0;color:#12304a;font-weight:650;text-decoration:none;background:#fff}
#detail .pd-related-card:hover{border-color:#07819a}
#detail .pd-related-card img{width:100%;height:auto;aspect-ratio:1.15;object-fit:contain;display:block}
#detail .pd-related-card span{line-height:1.4;overflow-wrap:anywhere}
#detail [id]{scroll-margin-top:120px}
#detail .blade-gallery{display:block}
#detail .blade-gallery figure{display:block;max-width:460px;margin:0 auto 20px}
#detail .blade-gallery figure a{display:block}
#detail .blade-gallery figure img{width:100%;height:auto;max-height:340px;object-fit:contain}
@media(max-width:760px){#detail[data-product-id]>.pd-intro{grid-template-columns:minmax(0,1fr);gap:18px}#detail .pd-media{padding:14px}#detail .pd-summary{padding:0}#detail .pd-related-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#detail .pd-knowledge th,#detail .pd-knowledge td,#detail .product-overview th,#detail .product-overview td{padding:9px;font-size:14px}#detail .pd-nav{gap:4px 14px}#detail .pd-actions .btn{flex:1 1 150px}}
`;

async function productPage(env, source, catalog, isSpanish = false) {
  // Localize a copy so related links always use the original English slug.
  const product = { ...source };
  const id = product.id;
  const copy = matchingCopy(source);
  const priority = copy ? priorityCopy(id, isSpanish) : undefined;
  const searchCopy = priority ? {...copy[isSpanish ? 'es' : 'en'], ...priority} : copy?.[isSpanish ? 'es' : 'en'];
  const guide = Object.keys(guideLinks).find(path => guideLinks[path].ids.includes(id));
  const isD2 = id === 'bf07a8c6-0ce7-426b-8e43-e9590a96079d';
  const links = copy ? productLinks(copy.related, catalog, isSpanish,
    isSpanish ? 'Referencias relacionadas' : 'Related resources', guide, !isD2) : '';
  const productUrlPath = productPath(product);

  if (searchCopy) {
    product.name = searchCopy.title;
    product.specifications = searchCopy.spec;
    product.description = searchCopy.intro || searchCopy.answer;
    if (isSpanish) product.category = spanishCategoryNames[product.category_id] || product.category;
  } else if (isSpanish) {
    const explicit = {
      name: product.name_es,
      specifications: product.specifications_es,
      description: product.description_es
    };
    const approvedTranslations = new Set();
    for (const field of Object.keys(explicit)) {
      const translated = String(explicit[field] || '').trim();
      const original = String(product[field] || '').trim();
      if (translated && translated !== original) {
        product[field] = translated;
        approvedTranslations.add(field);
      }
    }
    const missing = ['name', 'specifications', 'description'].filter(field =>
      !approvedTranslations.has(field) && String(product[field] || '').trim()
    );
    if (missing.length) {
      try {
        const translationRequest = new Request(siteOrigin + '/api/product-translation', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ product_id: id, language: 'es', fields: missing })
        });
        const translationResponse = await productTranslation(translationRequest, env);
        if (translationResponse.ok) {
          const data = await translationResponse.json();
          for (const [field, value] of Object.entries(data.translations || {})) {
            if (value) product[field] = value;
          }
        }
      } catch (error) {
        console.warn('Spanish product translation unavailable', { productId: id, error: String(error) });
      }
    }
    product.category = spanishCategoryNames[product.category_id] || product.category;
  }

  const name = product.name || (isSpanish ? 'Producto médico' : 'Medical Product');
  const description = String(product.description || product.specifications ||
    (isSpanish ? 'Información y especificaciones del producto de INNOKANG.' : 'Product information and specifications for ' + name + ' from INNOKANG.')).replace(/\s+/g, ' ').trim();
  const canonical = siteOrigin + productUrlPath;
  const photo = imageUrl(product, env);
  const meta = id === 'surgical-blades-medico' && searchCopy ? (isSpanish ? 'Hojas de bisturí estériles de acero al carbono o inoxidable desde China. Pedido mínimo de 100 cajas, plazo de 15–40 días. Solicite cotización.' : 'Wholesale surgical blades from China: sterile carbon or stainless steel blades, 100-box MOQ, 15–40 day lead time. Request a wholesale quote.') : searchCopy?.description || shortenText(name + '. ' + description, 155);
  const title = searchCopy ? searchCopy.title + ' | INNOKANG' : productTitle(name);
  const image = photo ? siteOrigin + photo : undefined;
  let faqs = isSpanish ? [
    { question: '¿Qué especificaciones debo confirmar para ' + name + '?', answer: 'Confirme la referencia exacta, las especificaciones del modelo, los materiales, las dimensiones o el tamaño, los accesorios compatibles, el embalaje, la esterilidad y las condiciones de almacenamiento cuando corresponda. Consulte la ficha técnica y las instrucciones de uso vigentes del fabricante.' },
    { question: '¿Qué información debo incluir al solicitar una cotización de ' + name + '?', answer: 'Indique el nombre o la referencia del producto, las especificaciones requeridas, la cantidad estimada, las necesidades de embalaje y etiquetado, el país de destino y los documentos necesarios.' },
    { question: '¿Puede INNOKANG confirmar la documentación reglamentaria de ' + name + '?', answer: 'Los documentos aplicables y los requisitos de importación dependen del producto y del mercado de destino. Solicite la documentación vigente del modelo exacto y verifique los requisitos locales antes de realizar el pedido.' }
  ] : [
    { question: 'What specifications should I confirm for ' + name + '?', answer: 'Confirm the exact product reference, model-specific specifications, materials, dimensions or size, compatible accessories, packaging, sterility status and storage information where applicable. Use the current manufacturer specification and instructions for use.' },
    { question: 'What information should I include in a quotation request for ' + name + '?', answer: 'Provide the product name or reference, required specifications, estimated order quantity, packaging and labeling needs, destination country and any documentation requirements.' },
    { question: 'Can INNOKANG confirm regulatory documents for ' + name + '?', answer: 'Applicable documents and import requirements depend on the exact product and destination market. Request current model-specific documentation and verify local requirements before ordering.' }
  ];
  if (priority) faqs = priority.faqs.map(([question,answer]) => ({question,answer}));
  const isBlade = Boolean(searchCopy && id === 'surgical-blades-medico');
  const catalogueBladeNumbers = '10, 11, 12, 12D, 13, 14, 15, 15C, 16, 17, 18, 19, 20, 21, 22, 23, 24, 24D, 25, 26, 27, 34, 36, 36D';
  if (isBlade) product.description = isSpanish ? 'INNOKANG exporta hojas de bisturí estériles desde Qingdao, China, para importadores, mayoristas y distribuidores de dispositivos médicos. Ofrecemos hojas de acero al carbono o inoxidable en las referencias del catálogo indicadas abajo. Pedido mínimo de 100 cajas; plazo de entrega de 15–40 días. Solicite precios por referencia, material, cantidad y destino.' : 'INNOKANG is a Qingdao-based China surgical blade supplier and exporter serving medical-device importers, wholesalers and distributors. Our sterile surgical blades are supplied in carbon steel or stainless steel across the catalogue references below. Minimum order: 100 boxes. Lead time: 15–40 days. Request wholesale pricing by blade number, material, quantity and destination.';
  const is10R = Boolean(searchCopy && id === 'dermaplaning-10r');
  const isMiniButton = Boolean(searchCopy && id === '3a23fccc-1921-421a-be6b-942627eb837a');
  const isGlassSyringe = Boolean(searchCopy && id === '0ebf00e8-c6f9-4189-a2dd-0a4c4e31e339');
  if (isGlassSyringe) faqs = isSpanish ? [{"question":"¿Qué volúmenes de jeringa de vidrio ofrece el catálogo?","answer":"El catálogo indica 1–5 ml. Solicite la lista exacta de volúmenes y planos por referencia."},{"question":"¿Se suministra vacía o precargada con medicamento?","answer":"Esta página describe componentes de jeringas. Confirme el estado de llenado y si incluye cuerpo, tapón, émbolo y cierre. No se ofrece ningún medicamento."},{"question":"¿Es compatible con una línea de llenado?","answer":"Solicite planos dimensionales, embalaje y datos de compatibilidad para la línea y referencia exactas."},{"question":"¿Cómo solicito una cotización mayorista?","answer":"Indique volumen, tipo de punta, configuración, cantidad y destino. Solicite pedido mínimo, plazo, esterilidad y documentación aplicable."}] : [{"question":"What glass syringe volumes are listed?","answer":"The catalogue lists 1–5 ml. Ask for the exact available volumes and reference drawings."},{"question":"Is it supplied empty or filled with medication?","answer":"This page describes syringe components. Confirm fill status and whether the barrel, stopper, plunger and tip closure are included. No medication is offered on this page."},{"question":"Can the glass syringe be used on a filling line?","answer":"Request dimensional drawings, packing format and compatibility information for your specific line and reference."},{"question":"How do I get wholesale glass syringe pricing from China?","answer":"Send nominal volume, tip type, configuration, quantity and destination. Ask for MOQ, lead time, sterility status and applicable documents."}];
  const isTwoWayStopcock = Boolean(searchCopy && id === '045ce01e-18d6-4ee5-a26b-6547b7fd6272');
  if (isTwoWayStopcock) faqs = isSpanish ? [
    {question:'¿De qué materiales es la llave de dos vías?',answer:'El catálogo indica polietileno (PE) y policarbonato (PC). Solicite la ficha técnica de la referencia exacta.'},
    {question:'¿Se suministra estéril y en envase individual?',answer:'El catálogo indica esterilización por óxido de etileno (OE) y blíster individual. Confirme la etiqueta, vida útil y documentación por referencia.'},
    {question:'¿Es igual a una llave de tres vías?',answer:'No. Compare el esquema de dos puertos con el modelo de tres vías. Confirme el tipo de conexión y la compatibilidad del circuito con la ficha técnica.'},
    {question:'¿Cómo solicito una cotización mayorista?',answer:'Indique la referencia, tipo de conexión, cantidad, envase y país de destino; solicite pedido mínimo, plazo y documentación aplicable.'}
  ] : [
    {question:'What materials are used in the two way stopcock?',answer:'The catalogue specifies polyethylene (PE) and polycarbonate (PC). Request the technical sheet for the exact reference.'},
    {question:'Is the two way medical stopcock individually packed and sterile?',answer:'The catalogue specifies EO sterilization and individual blister packaging. Verify the current model label, shelf life and supporting documents.'},
    {question:'What is the difference between a two way and three way stopcock?',answer:'Compare the two-port arrangement with the three-way model. Confirm the exact connector type and line compatibility using the reference drawing.'},
    {question:'How do I source wholesale two way stopcocks from China?',answer:'Send reference, connector type, order quantity, packaging and destination country. Ask for MOQ, lead time and applicable documentation.'}
  ];
  if (isMiniButton) faqs = isSpanish ? [
    {question:'¿Qué calibres tiene el botón de gastrostomía?',answer:'La gama indicada es de 12 a 24 Fr. Solicite la tabla de combinaciones disponibles de calibre y longitud del vástago.'},
    {question:'¿Qué material y características tiene?',answer:'Silicona de grado médico, balón flexible, línea radiopaca y código de color por calibre.'},
    {question:'¿Se incluyen extensiones y accesorios?',answer:'Confirme las referencias de las extensiones compatibles, los accesorios incluidos y el contenido del envase antes de realizar el pedido.'},
    {question:'¿Cómo solicito una cotización al por mayor?',answer:'Indique calibre Fr, longitud del vástago, cantidad por referencia, accesorios y país de destino. Solicite los documentos técnicos y reglamentarios aplicables al modelo.'}
  ] : [
    {question:'What French sizes are available for the mini button gastrostomy tube?',answer:'The listed range is 12–24 Fr. Request a confirmed table of available French size and shaft-length combinations.'},
    {question:'What material and features does the low-profile gastrostomy button have?',answer:'Medical-grade silicone, a flexible balloon, a radiopaque line and size color coding.'},
    {question:'Are extension sets and accessories included?',answer:'Confirm matching extension set references, included accessories and package contents for the exact model before ordering.'},
    {question:'How can I request wholesale gastrostomy button pricing from China?',answer:'Provide French size, shaft length, quantity per reference, accessory requirements and destination country. Request model-specific technical and regulatory documentation.'}
  ];
  const isSuture = guide === '/surgical-sutures-guide';
  const isRing = Boolean(searchCopy && id === '2ddfa0a2-72e1-4b2d-bc4d-ee026aa8ce13');
  if (is10R) faqs = isSpanish ? [
    {question:'¿Qué materiales están disponibles para las hojas 10R?',answer:'Acero al carbono y acero inoxidable. Indique el material y la cantidad de cajas en la consulta.'},
    {question:'¿Cuántas hojas 10R contiene una caja?',answer:'100 hojas en envases estériles individuales.'},
    {question:'¿Se incluye el transporte internacional?',answer:'La cotización de exportación excluye el transporte internacional. Envíe la cantidad y el destino para solicitar una estimación.'},
    {question:'¿Qué documentación puedo solicitar?',answer:'Solicite la ficha técnica, referencia de mango compatible y documentación ISO, CE y de la FDA pertinente para el modelo y mercado.'}
  ] : [
    {question:'What materials are available for 10R dermaplaning blades?',answer:'Carbon steel and stainless steel. Specify your required material and number of boxes when requesting a quote.'},
    {question:'How many 10R blades are in each box?',answer:'Each box contains 100 individually sterile-packed blades.'},
    {question:'Is international shipping included in the wholesale quote?',answer:'International freight is excluded from the export quotation. Share your quantity and destination for a shipping estimate.'},
    {question:'What documentation can buyers request?',answer:'Request the exact product specification, compatible handle reference and relevant ISO, CE and FDA-related documentation for the intended market.'}
  ];
  const quoteTip = isGlassSyringe ? (isSpanish ? 'Indique volumen nominal, punta, componentes requeridos, cantidad y país de destino.' : 'Specify nominal volume, tip type, component configuration, quantity and destination country.') : isTwoWayStopcock ? (isSpanish ? 'Indique la referencia, conexión, cantidad, embalaje y país de destino.' : 'Specify the stopcock reference, connector type, order quantity, packaging and destination country.') : isMiniButton ? (isSpanish ? 'Indique calibre Fr, longitud del vástago, cantidad por referencia, extensiones y país de destino.' : 'Specify French size, shaft length, quantity per reference, extension sets and destination country.') : is10R
    ? (isSpanish ? 'Indique acero al carbono o inoxidable, cantidad de cajas y país de destino.' : 'Specify carbon steel or stainless steel, number of 100-piece boxes and destination country.')
    : isRing
    ? (isSpanish ? 'Indique el tamaño en mm, las unidades por tamaño, el embalaje y el país de destino.' : 'List each ring size in mm, quantity per size, packaging preference and destination country.')
    : isBlade
    ? (isSpanish ? 'Indique número de hoja, referencia del mango, acero, cajas por tamaño y país de destino (pedido mínimo de 100 cajas).' : 'Send blade number, handle reference, steel type, number of boxes per size and destination country (MOQ 100 boxes).')
    : isSuture
      ? (isSpanish ? 'Indique material, calibre USP, longitud del hilo, tipo de aguja, cantidad y país de destino.' : 'Please specify the material, USP size, thread length, needle configuration, quantity and destination market.')
      : searchCopy ? (isSpanish ? 'Indique la variante, las unidades por referencia, el envase y el país de destino.' : 'Specify the variant, units per reference, packaging and destination country.') : '';
  let bladeDetails = '';
  if (isBlade) {
    const numbers = catalogueBladeNumbers;
    const specs = isSpanish ? [
      ['Números de hoja del catálogo', numbers],
      ['Material', 'Acero al carbono o inoxidable'],
      ['Mangos', 'N.º 3 y n.º 4 según la referencia; confirme el ajuste exacto.'],
      ['Envase estéril', 'Sobre individual de aluminio'],
      ['Esterilización', 'Radiación gamma'],
      ['Vida útil', '5 años, en envase intacto y según condiciones de conservación de la etiqueta'],
      ['Pedido mínimo (MOQ)', '100 cajas'],
      ['Plazo de entrega', '15–40 días; confirmar al realizar el pedido'],
      ['Embalaje de exportación', 'Cajas y embalaje exterior de transporte; confirmar unidades por caja, cajas por bulto, dimensiones y peso en la cotización'],
      ['Precio al por mayor', 'Cotización según referencia, material, cantidad y destino'],
      ['Documentación', 'Documentación ISO, CE y relacionada con la FDA disponible bajo consulta; confirmar alcance y vigencia por modelo']
    ] : [
      ['Catalogue blade numbers', numbers],
      ['Material', 'Carbon steel or stainless steel'],
      ['Scalpel handles', 'No. 3 and No. 4, depending on reference; confirm exact fit.'],
      ['Sterile packaging', 'Individually sealed aluminum foil pouch'],
      ['Sterilization', 'Gamma irradiation'],
      ['Shelf life', '5 years, in intact packaging under labeled storage conditions'],
      ['Minimum order quantity (MOQ)', '100 boxes'],
      ['Lead time', '15–40 days; confirm at order placement'],
      ['Export packing', 'Boxes and outer shipping packaging; confirm blades per box, boxes per carton, dimensions and weight in the quotation'],
      ['Wholesale pricing', 'Quote by blade number, material, quantity and destination'],
      ['Quality documentation', 'ISO, CE and FDA-related documentation available on request; confirm scope and validity for the model']
    ];
    const choices = [11, 15].map(number => {
      const profile = number === 11
        ? (isSpanish ? 'Perfil triangular alargado con punta fina.' : 'Elongated triangular profile with a pointed tip.')
        : (isSpanish ? 'Filo curvo corto. La n.º 15C es una referencia distinta.' : 'Short curved edge. No. 15C is a separate reference.');
      return '<section class="blade-choice" id="blade-' + number + '"><h3>' +
        (isSpanish ? 'Hoja de bisturí n.º ' + number : 'No. ' + number + ' Scalpel Blade') +
        '</h3><p>' + profile + '</p><a class="btn quote-link" data-quote-blade="' + number + '" href="#request-now">' +
        (isSpanish ? 'Cotizar la hoja n.º ' : 'Request a Quote for No. ') + number + '</a></section>';
    }).join('');
    bladeDetails = choices + '<p class="blade-fit">' +
      (isSpanish ? 'Ambas suelen usar el acoplamiento n.º 3. Confirme el modelo de mango y la ficha de cada hoja antes de comprar.' :
        'Both profiles commonly use a No. 3 fitting. Confirm your handle model against the specification for each blade before ordering.') +
      '</p><a class="blade-chart" href="' + localizedPath('/surgical-blades-guide', isSpanish) + '#size-chart">' +
      (isSpanish ? 'Ver la tabla de tamaños de hojas de bisturí' : 'View the surgical blade size chart') +
      '</a><table class="blade-specs"><caption>' + (isSpanish ? 'Especificaciones de las hojas' : 'Surgical blade specifications') +
      '</caption><tbody>' + specs.map(([k,v]) => '<tr><th scope="row">' + k + '</th><td>' + v + '</td></tr>').join('') +
      '</tbody></table><a class="btn quote-link" href="#request-now">' +
      (isSpanish ? 'Cotizar por número de hoja' : 'Request a Quote by Blade Number') + '</a>' +
      '<section class="buyer-checklist"><h3>' + (isSpanish ? 'Acero al carbono frente a acero inoxidable' : 'Carbon Steel vs. Stainless Steel Surgical Blades') + '</h3>' +
      '<table class="blade-specs"><caption>' + (isSpanish ? 'Comparación de materiales para compradores' : 'Material comparison for wholesale buyers') + '</caption><tbody>' +
      (isSpanish ? [
        ['Acero al carbono','Suele ofrecer buena retención del filo; es más sensible a la corrosión.'],
        ['Acero inoxidable','Suele presentar mayor resistencia a la corrosión; la retención del filo depende de la aleación y el tratamiento.'],
        ['Selección','Compare la ficha técnica, la calidad del filo, el envase y el precio del modelo exacto.']
      ] : [
        ['Carbon steel','Typically offers good edge retention but is more susceptible to corrosion.'],
        ['Stainless steel','Typically offers greater corrosion resistance; edge retention depends on grade and heat treatment.'],
        ['Buying decision','Compare the technical specification, edge quality, packaging and quoted cost for the exact reference.']
      ]).map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') +
      '</tbody></table></section><section class="buyer-checklist"><h3>' + (isSpanish ? 'Documentación de calidad y exportación' : 'Quality & Regulatory Documentation') + '</h3><p>' +
      (isSpanish ? 'Solicite la documentación ISO, CE y de la FDA pertinente, la ficha técnica, la información de esterilización, el etiquetado y la trazabilidad del lote. Confirme el alcance, la vigencia y los requisitos del mercado de destino. El registro o listado FDA no equivale a aprobación.' :
      'Request relevant ISO, CE and FDA-related documentation, the technical specification, sterilization information, labeling and lot traceability. Confirm scope, validity and destination-market requirements. FDA registration or listing is not FDA approval.') +
      '</p><a class="btn quote-link" href="#request-now">' + (isSpanish ? 'Solicitar documentos y precio mayorista' : 'Request Documents & Wholesale Pricing') + '</a></section><p>' +
      (isSpanish ? 'Para una cotización de exportación, indique el número de hoja, acero, número de cajas, destino y requisitos de embalaje. Confirme si el pedido mínimo puede combinar referencias y las condiciones de transporte.' :
      'For a wholesale export quote, specify blade number, steel, number of boxes, destination and packing needs. Confirm whether the minimum order can combine references and confirm shipping terms.') +
      '</p><p><a href="' + localizedPath('/product/10r-dermaplaning-blades', isSpanish) + '">' + (isSpanish ? 'Ver la referencia 10R de dermaplaning' : 'See the separate 10R dermaplaning blade product') + '</a></p>';
    faqs = isSpanish ? [
      {question:'¿Qué números de hoja figuran en el catálogo?',answer:'Las referencias son ' + numbers + '. Incluya las letras de cada código y confirme la disponibilidad del acero solicitado.'},
      {question:'¿Todas las hojas son compatibles con ambos mangos?',answer:'La compatibilidad depende de la referencia. Envíe el modelo de mango para solicitar la ficha correspondiente antes de hacer el pedido.'},
      {question:'¿Cuál es el pedido mínimo, plazo de entrega y vida útil?',answer:'100 cajas; 15–40 días; vida útil de 5 años en envase intacto y según la etiqueta. Confirme la combinación de referencias, condiciones de transporte y cantidades por caja.'},
      {question:'¿Qué documentos de calidad puedo solicitar?',answer:'Documentación ISO, CE y relacionada con la FDA según modelo y mercado, además de ficha técnica e información de esterilización. El registro o listado FDA no equivale a aprobación.'},
      {question:'¿Cómo pido una cotización al por mayor?',answer:quoteTip + ' Utilice una línea por referencia y especifique las unidades por caja.'},
      {question:'¿INNOKANG es fabricante de hojas de bisturí o proveedor exportador?',answer:'INNOKANG es una empresa comercial exportadora de productos médicos en Qingdao, China. Solicite la información del fabricante legal y documentación de la referencia exacta.'},
      {question:'¿Puedo comprar hojas de bisturí al por mayor desde China a través de INNOKANG?',answer:'Sí. INNOKANG es una empresa comercial de productos médicos en Qingdao que abastece a importadores y distribuidores internacionales. Solicite una cotización por referencia, material y cantidad; confirme el embalaje, pedido mínimo, condiciones de entrega y documentación de destino.'}
    ] : [
      {question:'Which blade numbers are available?',answer:'The catalogue lists ' + numbers + '. Include any letter suffix and confirm the steel option for each reference.'},
      {question:'Will each blade fit both handle sizes?',answer:'Fit depends on the blade reference. Send your handle model and request the matching specification before ordering.'},
      {question:'What is the MOQ, lead time and shelf life?',answer:'100 boxes, 15–40 days, and 5 years in intact packaging under labeled storage conditions. Confirm mixed references, box quantities and shipping terms.'},
      {question:'What quality documentation is available?',answer:'Request relevant ISO, CE and FDA-related documentation for the model and market, along with technical specifications and sterilization information. FDA registration or listing is not FDA approval.'},
      {question:'What should I include in a bulk order request?',answer:quoteTip + ' Use one line per reference and specify units per box.'},
      {question:'Is INNOKANG a China surgical blade manufacturer or an export supplier?',answer:'INNOKANG is a medical products trading company and export supplier in Qingdao, China. For an order, request the legal manufacturer information and model-specific product documentation.'},
      {question:'Can I source wholesale surgical blades from China through INNOKANG?',answer:'Yes. INNOKANG is a Qingdao-based medical products trading company supplying international importers and distributors. Request a quote by blade reference, material and quantity; confirm packaging, MOQ, delivery terms and destination-market documentation before ordering.'}
    ];
  }
  if (isRing) {
    faqs = isSpanish ? [
      {question:'¿Qué tamaños tiene el anillo de circuncisión pediátrico?',answer:'Hay nueve tamaños, de 11 a 19 mm en intervalos de 1 mm.'},
      {question:'¿Cómo solicito varios tamaños en un pedido?',answer:'Indique las unidades por tamaño en líneas separadas. Solicite confirmación del pedido mínimo por tamaño y de la posibilidad de combinar tamaños en una caja.'},
      {question:'¿Qué incluye el embalaje pediátrico?',answer:'La ficha identifica el anillo con mango y la ligadura. Confirme las unidades por caja, el etiquetado y la documentación para su país antes de comprar.'}
    ] : [
      {question:'What pediatric circumcision ring sizes are available?',answer:'The pediatric range includes nine sizes from 11 mm to 19 mm in 1 mm increments.'},
      {question:'Can I request several ring sizes in one quote?',answer:'Yes. List each size and quantity on a separate line. Ask about minimum quantities per size and whether sizes can be combined in one carton.'},
      {question:'What comes with the pediatric ring?',answer:'The listed components are the ring with handle and a separate ligature. Confirm units per box, labeling and documentation for your destination market before ordering.'}
    ];
  }
  const ringOverview = isRing ? `<section class="product-overview">
    <h3 id="ring-sizes">${isSpanish?'Tabla de tamaños pediátricos':'Pediatric circumcision ring size chart'}</h3>
    <table aria-labelledby="ring-sizes">
      <tr><th scope="row">${isSpanish?'Tamaños (mm)':'Sizes (mm)'}</th><td>11, 12, 13, 14, 15, 16, 17, 18, 19</td></tr>
    </table>
    <a class="btn" href="#request-now">${isSpanish?'Cotizar por tamaño':'Request a quote by ring size'}</a></section>` : '';
  const buyingNote = searchCopy?.question;
  if (buyingNote && !priority) faqs = [];
  const checklist = isSpanish
    ? 'Antes de realizar un pedido, confirme el modelo exacto, las especificaciones requeridas, el material, las dimensiones o el tamaño, los accesorios compatibles, el embalaje, el etiquetado, la esterilidad y las condiciones de almacenamiento cuando corresponda, la cantidad y la documentación exigida en el mercado de destino. Verifique los detalles específicos del producto con la documentación vigente del fabricante.'
    : 'Before ordering, confirm the exact model, required specifications, material, dimensions or size, compatible accessories, packaging, labeling, sterility and storage information where applicable, order quantity and destination-market documentation. Product-specific details must be checked against current manufacturer documents.';
  const bladeGallery = isBlade ? '<div class="blade-gallery"><p class="blade-caption">' +
    (isSpanish ? 'Foto de referencia de la gama. Solicite una foto del modelo exacto.' :
      'Example from the range. Ask for a photo of the exact blade number.') + '</p><figure><a href="/assets/surgical-blades-pack.webp">' +
    '<img src="/assets/surgical-blades-pack.webp" width="632" height="632" loading="lazy" alt="' +
    (isSpanish ? 'Hojas de bisturí, sobre individual y caja de ejemplo' : 'Scalpel blades with an individual foil packet and a sample box') +
    '"></a><figcaption>' + (isSpanish ? 'Ejemplo de envase. Confirme las unidades por caja para cada referencia.' :
      'Packaging example. Confirm the box count for each blade number.') + '</figcaption></figure>' +
    bladeReading(isSpanish) + '<p>' + dermaLink(isSpanish) + '</p><p>' + wholesale10rLink(isSpanish) + '</p></div>' : '';
  const bladeInput = isBlade ? '<label class="request-message">' +
    (isSpanish ? 'Números de hoja' : 'Blade numbers') +
    '<input id="blade-numbers" dir="ltr" maxlength="90" placeholder="11, 15, 15C"></label>' : '';
  const showRingGallery = isRing && hasRingCover(product);
  const show10RGallery = is10R && Boolean(photo);
  const tenRPhoto = '/assets/10r-dermaplaning-blades-wholesale.png';
  const tenRRows = isSpanish ? [
    ['Referencia','10R (butter blade)'],['Material','Acero al carbono o acero inoxidable'],['Envase','Estéril individual'],['Unidades por caja','100 hojas'],['Contenido','Solo hojas; mango no incluido'],['Cotización','Por material y cantidad; transporte internacional excluido']
  ] : [
    ['Blade reference','No. 10R (Butter Blade)'],['Material','Carbon steel or stainless steel'],['Packaging','Individually sterile-packed'],['Box quantity','100 blades per box'],['Contents','Blades only; handle not included'],['Quotation','By material and order quantity; international freight excluded']
  ];
  const tenRDetails = is10R ? '<section class="product-overview"><h3>' + (isSpanish ? 'Especificaciones de compra' : '10R Blade Specifications') + '</h3><table><tbody>' +
    tenRRows.map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') + '</tbody></table><p>' +
    (isSpanish ? 'Para distribuidores y comercios de belleza, solicite una muestra aprobada de cada material. Confirme el mango, envase estéril individual, unidades por caja, etiqueta y requisitos del destino. Indique cantidades separadas de hojas 10R de acero al carbono e inoxidable; solicite precio por caja de 100 hojas y transporte internacional por separado.' : 'For retail beauty-supply and distributor orders, request an approved sample for each material. Confirm the exact handle reference, individual sterile packaging, box count, labeling and destination-market requirements. Send separate quantities for carbon steel and stainless steel 10R blades; request price per 100-blade box and international freight separately.') +
    '</p><a class="btn" href="#request-now">' + (isSpanish ? 'Solicitar precio mayorista' : 'Request 10R Wholesale Pricing') + '</a></section>' : '';
  const tenRLinks = is10R ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Guías de compra de hojas 10R' : '10R Dermaplaning Buyer Guides') + '</h2><ul><li>' + wholesale10rLink(isSpanish) + '</li><li>' + dermaLink(isSpanish) + '</li></ul></section>' : '';

  const injectionWholesaleCta = id === 'injection-pen-di-disposable-01'
    ? '<section class="buyer-checklist injection-wholesale-cta" aria-label="' +
      (isSpanish ? 'Compra al por mayor de plumas inyectoras vacías' : 'Empty injection pen wholesale purchasing') +
      '" style="margin:24px 0;padding:22px 24px;border:1px solid #cfe5e9;border-radius:14px;background:linear-gradient(120deg,#eff8fa,#f8fbfc)">' +
      '<p style="margin:0 0 6px;color:#087e9b;font-size:11px;font-weight:800;letter-spacing:1px">' +
      (isSpanish ? 'PARA DISTRIBUIDORES E IMPORTADORES' : 'FOR DISTRIBUTORS &amp; IMPORTERS') +
      '</p><h3 style="margin:0 0 8px;color:#12304a">' +
      (isSpanish ? 'Compra al por mayor de plumas inyectoras vacías' : 'Empty Injection Pen Wholesale') +
      '</h3><p>' +
      (isSpanish ? 'Consulte opciones de suministro al por mayor para el modelo D1. Indique la cantidad y el mercado de destino para solicitar una cotización.' : 'Explore bulk supply options for the D1 model. Share your required quantity and destination market to request a quotation.') +
      '</p><a class="btn quote-link" href="' + localizedPath('/empty-injection-pen-wholesale', isSpanish) + '">' +
      (isSpanish ? 'Ver opciones de compra al por mayor →' : 'View Wholesale &amp; Bulk Purchasing →') +
      '</a></section>'
    : '';
  const miniButtonDetails = isMiniButton ? '<section class="product-overview"><h3>' + (isSpanish ? 'Especificaciones del botón de gastrostomía' : 'Mini Button Gastrostomy Tube Specifications') + '</h3><table><tbody>' +
    (isSpanish ? [['Calibre','12–24 Fr'],['Material','Silicona de grado médico'],['Diseño','Perfil bajo, balón flexible'],['Identificación','Línea radiopaca y código de color por calibre'],['Longitud, volumen del balón y extensiones','Consultar por referencia']] :
    [['French size','12–24 Fr'],['Material','Medical-grade silicone'],['Design','Low-profile button with flexible retention balloon'],['Identification','Radiopaque line and size color coding'],['Shaft length, balloon volume and extension sets','Confirm by exact reference']]).map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') +
    '</tbody></table><p>' + (isSpanish ? 'Solicite la ficha técnica, los detalles de embalaje, el pedido mínimo, el plazo de entrega y la documentación para el país de destino.' : 'For distributors sourcing a button feeding tube from China, request a model-specific specification sheet, packaging details, MOQ, lead time and applicable destination-market documentation.') +
    '</p><a class="btn quote-link" href="#request-now">' + (isSpanish ? 'Solicitar cotización al por mayor' : 'Request a Wholesale Quote') + '</a></section>' : '';
  const glassDetails = isGlassSyringe ? '<section class="product-overview"><h3>' + (isSpanish ? 'Especificaciones de jeringas de vidrio' : 'Glass Syringe Specifications') + '</h3><table><tbody>' + (isSpanish ? [["Material del cuerpo","Vidrio; confirmar grado y ficha técnica"],["Volumen nominal","Gama de catálogo: 1–5 ml; confirmar referencias"],["Conexión","Luer Lock, según catálogo"],["Componentes","Confirmar cuerpo, tapón, émbolo y cierre"],["Embalaje","Confirmar formato y cantidad por envase"],["Estado de llenado y esterilidad","Confirmar por referencia"],["Pedido mínimo y plazo","Consultar según configuración y cantidad"]] : [["Barrel material","Glass; confirm grade and technical sheet"],["Nominal volume","Catalogue range: 1–5 ml; confirm references"],["Connection","Luer Lock, as listed in catalogue"],["Components","Confirm barrel, stopper, plunger and tip closure"],["Packaging","Confirm packing format and units per pack"],["Fill status and sterility","Confirm by exact reference"],["MOQ and lead time","Request based on configuration and quantity"]]).map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') + '</tbody></table><h3>' + (isSpanish ? 'Compra al por mayor de jeringas de vidrio' : 'Wholesale Glass Syringe Buying Checklist') + '</h3><p>' + (isSpanish ? 'Confirme dibujos dimensionales, cierre, compatibilidad con la línea de llenado, embalaje y documentación del mercado de destino. Solicite precios por volumen y configuración.' : 'Confirm dimensional drawings, closure configuration, filling-line compatibility, packaging and destination-market documentation. Request bulk pricing by volume and configuration.') + '</p><a class="btn quote-link" href="#request-now">' + (isSpanish ? 'Solicitar cotización mayorista' : 'Request a Wholesale Glass Syringe Quote') + '</a></section>' : '';
  const stopcockDetails = isTwoWayStopcock ? '<section class="product-overview"><h3>' + (isSpanish ? 'Especificaciones de la llave de dos vías' : 'Two Way Stopcock Specifications') + '</h3><table><tbody>' +
    (isSpanish ? [['Configuración','Dos vías'],['Material','Polietileno (PE) y policarbonato (PC)'],['Esterilización','Óxido de etileno (OE), según catálogo'],['Embalaje','Blíster individual'],['Conexiones y compatibilidad','Confirmar por referencia']] :
    [['Configuration','Two way'],['Material','Polyethylene (PE) and polycarbonate (PC)'],['Sterilization','Ethylene oxide (EO), as listed in catalogue'],['Packaging','Individual blister'],['Connector type and compatibility','Confirm by exact reference']]).map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') +
    '</tbody></table><p>' + (isSpanish ? 'Solicite planos, conexiones, ficha técnica, presentación, pedido mínimo, plazo y documentación para el mercado de destino.' : 'For medical valve sourcing from China, request a reference drawing, connector specifications, intended-use documentation, packaging details, MOQ and lead time. Confirm whether a specific fitting is available before ordering.') +
    '</p><a class="btn quote-link" href="#request-now">' + (isSpanish ? 'Solicitar cotización al por mayor' : 'Request a Wholesale Stopcock Quote') + '</a></section>' : '';
  const priorityDetails = priority ? '<section class="product-overview"><h3>' + (isSpanish ? 'Especificaciones para distribuidores' : 'Distributor Purchasing Specifications') + '</h3><table><tbody>' +
    priority.rows.map(([k,v]) => '<tr><th scope="row">' + escapeHtml(k) + '</th><td>' + escapeHtml(v) + '</td></tr>').join('') +
    '</tbody></table><p>' + escapeHtml(priority.note) + '</p></section>' : '';
  const knowledge = detailKnowledge(source,isSpanish);
  faqs.push(knowledge.questions[0]);
  if (!faqs.some(f=>/manufacturer or|manufactur|fabricante/i.test(f.question))) faqs.push(knowledge.questions[1]);
  const accessoryMdr = source.category_id === 'ebb3bf77-e2a5-40e1-9efc-10ecda88d353' ? (() => {
    const es=isSpanish, t=(en,sp)=>es?sp:en;
    const certificate='/assets/medical-accessories-ce-mdr-certificate.webp';
    return '<section id="eu-mdr-certificate" class="product-overview" style="border:1px solid #dce6ea;border-radius:14px;padding:clamp(16px,3vw,28px);background:#f7fbfc">' +
      '<h2>'+t('EU MDR Quality Management System Certificate — Reference Copy','Certificado del sistema de gestión de calidad según el MDR de la UE — copia de referencia')+'</h2>'+
      '<p>'+t('Reference document supplied for the medical accessories range: EU Regulation 2017/745, Annex IX Chapters I and III, registration HZ 2184639-1. The stated scope concerns sterile conditions for Class I sterile flow regulators, extensions, stopcocks and caps or obturators.','Documento de referencia proporcionado para la gama de accesorios médicos: Reglamento (UE) 2017/745, anexo IX, capítulos I y III, registro HZ 2184639-1. El alcance declarado se refiere a las condiciones de esterilidad de reguladores de flujo, extensiones, llaves de paso y tapones u obturadores de clase I estériles.')+'</p>'+
      '<p><strong>'+t('Model-specific coverage has not been verified.','No se ha verificado la cobertura del modelo concreto.')+'</strong> '+t('This redacted first page is provided for reference only; it does not establish that this product or INNOKANG is certified. Request the complete certificate and applicable product documentation before ordering.','Esta primera página con datos ocultos se proporciona solo como referencia; no demuestra que este producto ni INNOKANG estén certificados. Solicite el certificado completo y la documentación aplicable al producto antes de realizar el pedido.')+'</p>'+
      '<figure style="margin:18px 0 8px;max-width:420px"><a href="'+certificate+'" target="_blank" rel="noopener" style="display:block;cursor:zoom-in"><img src="'+certificate+'" loading="lazy" width="581" height="805" alt="'+t('Redacted EU MDR quality management system certificate reference','Copia de referencia del certificado MDR de la UE con datos ocultos')+'" style="display:block;width:100%;height:auto;border:1px solid #dce6ea;border-radius:8px;background:white"></a><figcaption style="margin-top:8px;font-size:14px;color:#455f70"><a href="'+certificate+'" target="_blank" rel="noopener">'+t('View full-size certificate image','Ver imagen del certificado a tamaño completo')+'</a></figcaption></figure></section>';
  })() : '';
  const legacyBody = '<div>' + (show10RGallery ? ringGallery(isSpanish, [photo,tenRPhoto], isSpanish ? ['Hoja 10R de acero inoxidable','Hojas 10R y envases individuales de 100 unidades por caja'] : ['10R stainless steel dermaplaning blade','10R blades and individually sterile-packed 100-piece boxes']) : showRingGallery ? ringGallery(isSpanish) : photo ? '<a href="' + escapeHtml(photo) + '" target="_blank" rel="noopener" aria-label="' + (isSpanish?'Ampliar imagen':'Enlarge product image') + '"><img fetchpriority="high" src="' + escapeHtml(photo) + '" alt="' + escapeHtml(name) + '"></a>' : '') +
    bladeGallery + '</div><div class="detail-box"><a class="pill" href="' + localizedPath(categoryPath(product.category_id), isSpanish) + '">' +
    escapeHtml(product.category || (isSpanish ? 'Productos médicos' : 'Medical Products')) + '</a>' +
    (buyingNote ? '<h2 class="buying-question" id="buying-question">' + escapeHtml(buyingNote) + '</h2>' :
      (isBlade ? '<h2>' : '<h2 data-product-field="name">') + escapeHtml(isBlade ? (isSpanish ? 'Hojas de bisturí estériles al por mayor' : 'Wholesale Surgical Blades') :
        isGlassSyringe ? (isSpanish ? 'Jeringas de vidrio al por mayor' : 'Wholesale Prefilled Glass Syringe Components') : isTwoWayStopcock ? (isSpanish ? 'Llaves de paso médicas de dos vías al por mayor' : 'Wholesale Two Way Medical Stopcocks') : isMiniButton ? (isSpanish ? 'Botones de gastrostomía de perfil bajo al por mayor' : 'Wholesale Low-Profile Gastrostomy Button Tubes') : isRing ? (isSpanish ? 'Componentes del anillo' : 'Ring and ligature') : name) + '</h2>') +
    (isBlade ? '<p data-product-field="description">' + escapeHtml(product.description) + '</p>' + bladeDetails +
      '<section class="buyer-checklist"><h3>' + (isSpanish ? 'Cómo comprar hojas de bisturí desde China' : 'Buying Surgical Blades from China') + '</h3><p>' +
      (isSpanish ? 'Como empresa comercial exportadora, INNOKANG ayuda a los compradores a confirmar la referencia, el acero, el envase, el etiquetado y la documentación aplicable al mercado de destino. Solicite la cantidad mínima por referencia, el plazo de entrega y las condiciones de envío antes de realizar el pedido.' :
        'As a medical products trading company and export supplier, INNOKANG helps buyers confirm blade references, steel options, packaging, labeling and documentation for the destination market. Ask for the MOQ per reference, lead time and shipping terms before placing an order.') +
      '</p><a class="btn quote-link" href="#request-now">' + (isSpanish ? 'Solicitar cotización de exportación' : 'Request a Wholesale Export Quote') + '</a></section>' : (is10R ? tenRDetails : product.specifications ? '<div class="product-overview pd-catalog-spec"><h3>' + (isSpanish ? 'Especificaciones del modelo' : 'Model specifications') + '</h3><div class="pd-table-scroll"><table><tbody><tr><th scope="row">' + (isSpanish ? 'Referencia del catálogo' : 'Catalogue reference') + '</th><td>' + escapeHtml(id==='injection-pen-di-disposable-01'?'D1':name) + '</td></tr><tr><th scope="row">' + (isSpanish ? 'Especificaciones disponibles' : 'Available specifications') + '</th><td data-product-field="specifications">' + escapeHtml(product.specifications) + '</td></tr></tbody></table></div></div>' : '') +
    '<p data-product-field="description"' + (buyingNote ? ' id="buying-answer"' : '') + '>' + escapeHtml(product.description || (isSpanish ? 'Contáctenos para obtener más información sobre el producto.' : 'Please contact us for more product information.')) + '</p>' + ringOverview + miniButtonDetails + stopcockDetails + glassDetails + priorityDetails) +
    (isSuture || buyingNote ? '<a class="btn quote-link" href="#request-now">' +
      (isSuture ? (isSpanish ? 'Cotizar esta sutura' : 'Request a Suture Quote') :
        (isSpanish ? 'Solicitar ficha técnica y cotización' : 'Request Specifications and a Quote')) + '</a>' : '') +
    (isBlade || is10R ? bladeOrder(is10R,isSpanish) : '') +
    (searchCopy && id==='injection-pen-di-disposable-01' ? d1Details(isSpanish) : '') +
    injectionWholesaleCta +
    (isD2 ? d2Sourcing(isSpanish) : '') +
    (searchCopy || isSuture ? '' : '<section class="buyer-checklist"><h3>' + (isSpanish ? 'Lista de verificación para compradores' : 'Buyer Checklist') + '</h3><p>' + checklist + '</p></section>') +
    knowledge.markup + faqMarkup(faqs, 'buyer-faq', isSpanish) + links + tenRLinks +
    (['suture-pb-medico','suture-pds-pdo-medico','suture-cc-medico','suture-pga-medico','suture-pgla-medico'].includes(id) ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Comparación de suturas' : 'Related Suture Comparison') + '</h2><p>' + sutureCompareLink(isSpanish) + '</p></section>' : '') +
    (isGlassSyringe ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Guía de compra de jeringas de vidrio' : 'Glass Syringe Buying Guide') + '</h2><p>' + glassGuideLink(isSpanish) + '</p></section>' : '') +
    (['045ce01e-18d6-4ee5-a26b-6547b7fd6272','9b9e5833-a21c-4db8-9944-6ab605b27b15'].includes(id) ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Guía de compra de llaves de paso' : 'Medical Stopcock Buying Guide') + '</h2><p>' + stopCompareLink(isSpanish) + '</p></section>' : '') +
    (['gastro-13','3a23fccc-1921-421a-be6b-942627eb837a'].includes(id) ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Guía de comparación' : 'Gastrostomy Tube Buying Guide') + '</h2><p>' + gastroCompareLink(isSpanish) + '</p></section>' : '') +
    (isBlade ? '<section class="catalog-links"><h2>' + (isSpanish ? 'Recursos de compra de hojas de bisturí' : 'Surgical Blade Sourcing Resources') + '</h2><ul><li><a href="' + localizedPath('/china-surgical-blade-supplier', isSpanish) + '">' + (isSpanish ? 'Cómo elegir fabricante o proveedor de hojas en China' : 'How to Choose a China Surgical Blade Manufacturer or Supplier') + '</a></li><li><a href="' + localizedPath('/surgical-blade-wholesale', isSpanish) + '">' + (isSpanish ? 'Compra al por mayor de hojas de bisturí desde China' : 'Wholesale Surgical Blades from China: Bulk Buying Guide') + '</a></li><li><a href="' + localizedPath('/carbon-vs-stainless-steel-surgical-blades', isSpanish) + '">' + (isSpanish ? 'Proveedor de hojas de acero al carbono' : 'Carbon Steel Surgical Blade Supplier Guide') + '</a></li><li><a href="' + localizedPath('/product/10r-dermaplaning-blades', isSpanish) + '">' + (isSpanish ? 'Hojas 10R al por mayor' : '10R Dermaplaning Blades Wholesale') + '</a></li><li><a href="' + localizedPath('/surgical-blades-guide', isSpanish) + '">' + (isSpanish ? 'Tabla de tamaños y perfiles' : 'Surgical Blade Sizes and Profiles') + '</a></li></ul></section>' : '') +
    accessoryMdr +
    '<section class="request-now" id="request-now"><h3>' + (isSpanish ? 'SOLICITAR INFORMACIÓN' : 'REQUEST NOW') + '</h3><p class="request-intro">' + (quoteTip || (isSpanish ? 'Envíenos su consulta y nuestro equipo se pondrá en contacto con usted.' : 'Send us your inquiry and our team will get back to you.')) + '</p>' +
    '<form id="product-inquiry-form"><input type="hidden" name="product_id" value="' + escapeHtml(id) + '">' +
    '<div class="request-grid">' + bladeInput + '<label>' + (isSpanish ? 'Nombre completo *' : 'Full Name *') + '<input name="full_name" autocomplete="name" maxlength="120" required placeholder="' + (isSpanish ? 'Su nombre completo' : 'Your full name') + '"></label>' +
    '<label>' + (isSpanish ? 'Correo electrónico *' : 'Email Address *') + '<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="name@company.com"></label>' +
    '<label>' + (isSpanish ? 'Teléfono / WhatsApp (opcional)' : 'Phone / WhatsApp (Optional)') + '<input name="phone" type="tel" autocomplete="tel" maxlength="60" placeholder="' + (isSpanish ? 'Código de país + número de teléfono (opcional)' : 'Country code + phone number (optional)') + '"></label>' +
    '<label class="request-message">' + (isSpanish ? 'Detalles de la consulta *' : 'Inquiry Details *') + '<textarea name="message" maxlength="' + (isBlade ? '4880' : '5000') + '" required placeholder="' + (quoteTip || (isSpanish ? 'Indique la cantidad, las especificaciones, el mercado de destino y cualquier pregunta.' : 'Please tell us the quantity, specifications, destination market and any questions.')) + '"></textarea></label></div>' +
    '<label class="request-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
    '<button class="request-submit" type="submit">' + (isSpanish ? 'ENVIAR CONSULTA' : 'SUBMIT INQUIRY') + '</button><p class="request-status" id="inquiry-status" role="status" aria-live="polite"></p></form></section></div>';

  // Keep existing specifications, guides, enquiry form, FAQ and schema; only reorganize their presentation.
  const mediaEnd=legacyBody.indexOf('</div><div class="detail-box">');
  const media=legacyBody.slice(5,mediaEnd).replace(bladeGallery||'__no_blade_gallery__','');
  const detail=legacyBody.slice(mediaEnd+6).replace('<div class="detail-box">','<div class="detail-box" id="model-specifications">');
  const summary=shortenText(String(product.description||description).replace(/\s+/g,' ').trim(),300);
  const related=detailRelated(source,catalog,isSpanish);
  const tt=(en,sp)=>isSpanish?sp:en;
  const body='<div class="pd-intro"><div class="pd-media">'+media+'</div><div class="pd-summary">'+
    '<a class="pill" href="'+escapeHtml(localizedPath(categoryPath(product.category_id),isSpanish))+'">'+escapeHtml(product.category||tt('Medical products','Productos médicos'))+'</a>'+
    '<h1 id="title">'+escapeHtml(isBlade?tt('China Surgical Blade Supplier','Proveedor de hojas de bisturí en China'):name)+'</h1><p>'+escapeHtml(summary)+'</p>'+
    (product.specifications?'<div class="pd-short-spec"><strong>'+tt('Catalogue specifications','Especificaciones del catálogo')+'</strong>'+escapeHtml(shortenText(String(product.specifications),220))+'</div>':'')+
    '<div class="pd-actions"><a class="btn" href="#request-now">'+tt('Request wholesale pricing','Solicitar precio mayorista')+'</a><a class="btn pd-outline" href="#model-specifications">'+tt('View specifications','Ver especificaciones')+'</a></div></div></div>'+
    '<nav class="pd-nav" aria-label="'+tt('Product sections','Secciones del producto')+'"><a href="#model-specifications">'+tt('Specifications','Especificaciones')+'</a><a href="#product-knowledge">'+tt('Product knowledge','Información del producto')+'</a><a href="#request-now">'+tt('Get a quote','Solicitar cotización')+'</a>'+(related?'<a href="#related-products">'+tt('Related products','Productos relacionados')+'</a>':'')+'</nav>'+
    detail.replace('<div class="detail-box" id="model-specifications">','<div class="detail-box" id="model-specifications">'+bladeGallery)+related;
  return {
    title,
    image,
    imageAlt: name,
    heading: isBlade ? (isSpanish ? 'Proveedor de hojas de bisturí en China' : 'China Surgical Blade Supplier') : name,
    description: meta,
    canonical,
    body,
    categoryHref: localizedPath(categoryPath(product.category_id), isSpanish),
    categoryLabel: product.category || (isSpanish ? 'Productos médicos' : 'Medical Products'),
    productId: id,
    editorial: Boolean(searchCopy),
    priorityBuyer: Boolean(priority),
    isRing,
    showRingGallery: showRingGallery || show10RGallery,
    isBlade,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Organization', '@id': siteOrigin + '/#organization', name: 'INNOKANG', url: siteOrigin + '/' },
        {
          '@type': 'WebPage', '@id': canonical + '#webpage',
          name, description: meta, url: canonical,
          inLanguage: isSpanish ? 'es' : 'en',
          primaryImageOfPage: image ? { '@type': 'ImageObject', contentUrl: image, caption: name } : undefined,
          publisher: {'@id':siteOrigin + '/#organization'},
          dateModified: (isBlade || is10R || id==='injection-pen-di-disposable-01') ? '2026-12-29' : priority ? sutureCompareDate : (isMiniButton || isTwoWayStopcock) ? '2026-12-23' : (Date.parse(source.updated_at) > Date.parse(catalogRevision) ? source.updated_at : catalogRevision),
          isPartOf: {'@id':siteOrigin + categoryPath(product.category_id)},
          ...(buyingNote ? {hasPart:{'@type':'Question','@id':canonical+'#buying-question',name:buyingNote,
            acceptedAnswer:{'@type':'Answer','@id':canonical+'#buying-answer',text:product.description}}} : {}),
          ...(searchCopy && !isBlade ? {abstract: [product.specifications,product.description].filter(Boolean).join(' — ')} : {}),
          ...(isRing ? {
            mainEntity: {
              '@type': 'MedicalDevice', '@id': canonical + '#device',
              name, description: meta, image: showRingGallery ? ringImages.map(path => siteOrigin + path) : image, url: canonical,
              alternateName: isSpanish ? 'Dispositivo de circuncisión pediátrico' : 'Pediatric circumcision device'
            }
          } : isBlade ? { mainEntity: {
            '@type': 'Product', '@id': canonical + '#item', name: isSpanish ? 'Hojas de bisturí estériles' : 'Sterile Surgical Blades',
            description: meta, url: canonical, image,
            material: isSpanish ? 'Acero al carbono o inoxidable' : 'Carbon steel or stainless steel',
            additionalProperty: [
              {'@type':'PropertyValue',name:isSpanish ? 'Números de hoja' : 'Blade numbers',value:catalogueBladeNumbers},
              {'@type':'PropertyValue',name:isSpanish ? 'Esterilización' : 'Sterilization',value:isSpanish ? 'Radiación gamma' : 'Gamma irradiation'},
              {'@type':'PropertyValue',name:isSpanish ? 'Vida útil' : 'Shelf life',value:isSpanish ? '5 años' : '5 years'},
              {'@type':'PropertyValue',name:isSpanish ? 'Pedido mínimo' : 'Minimum order quantity',value:isSpanish ? '100 cajas' : '100 boxes'},
              {'@type':'PropertyValue',name:isSpanish ? 'Plazo de entrega' : 'Lead time',value:isSpanish ? '15–40 días' : '15–40 days'}
            ]
          } } : isMiniButton ? { mainEntity: {
            '@type':'Product', '@id':canonical+'#item', name: isSpanish ? 'Botón de gastrostomía de perfil bajo' : 'Mini Button Gastrostomy Tube', description:meta, url:canonical, image,
            material:isSpanish ? 'Silicona de grado médico' : 'Medical-grade silicone', additionalProperty:[
              {'@type':'PropertyValue',name:isSpanish ? 'Calibre' : 'French size',value:'12–24 Fr'},
              {'@type':'PropertyValue',name:isSpanish ? 'Diseño' : 'Design',value:isSpanish ? 'Perfil bajo, balón flexible' : 'Low-profile button with flexible retention balloon'}
            ]
          } } : isTwoWayStopcock ? { mainEntity: {
            '@type':'Product', '@id':canonical+'#item', name: isSpanish ? 'Llave de paso médica de dos vías' : 'Two Way Medical Stopcock', description:meta, url:canonical, image,
            material:isSpanish ? 'Polietileno y policarbonato' : 'Polyethylene and polycarbonate', additionalProperty:[
              {'@type':'PropertyValue',name:isSpanish ? 'Configuración' : 'Configuration',value:isSpanish ? 'Dos vías' : 'Two way'},
              {'@type':'PropertyValue',name:isSpanish ? 'Embalaje' : 'Packaging',value:isSpanish ? 'Blíster individual' : 'Individual blister'},
              {'@type':'PropertyValue',name:isSpanish ? 'Esterilización' : 'Sterilization',value:isSpanish ? 'Óxido de etileno, según catálogo' : 'Ethylene oxide, as listed in catalogue'}
            ]
          } } : { mainEntity: { '@type':'Thing', '@id':canonical+'#item', name, url:canonical,
            description: [name,product.specifications].filter(Boolean).join(' — '), image: show10RGallery ? [image,siteOrigin + tenRPhoto] : image } })
        },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: isSpanish ? 'Inicio' : 'Home', item: siteOrigin + '/' },
          { '@type': 'ListItem', position: 2, name: product.category || (isSpanish ? 'Productos médicos' : 'Medical Products'), item: siteOrigin + categoryPath(product.category_id) },
          { '@type': 'ListItem', position: 3, name, item: canonical }
        ]},
        ...(faqs.length ? [faqSchema(faqs)] : [])
      ]
    }
  };
}

function categoryMenuMarkup(activeCategories, isSpanish = false) {
  return activeCategories.map(category => {
    const name = isSpanish ? (spanishCategoryNames[category.id] || category.name || 'Productos médicos') : (category.name || 'Medical Products');
    const description = isSpanish
      ? (spanishCategoryDescriptions[category.id] || 'Explore productos médicos y consumibles sanitarios de INNOKANG.')
      : ('Explore ' + String(category.name || 'medical products').toLowerCase() + ' and related healthcare supplies from INNOKANG.');
    return '<a class="product-menu-card" href="' + localizedPath(categoryPath(category.id), isSpanish) + '"><strong>' + escapeHtml(name) + '</strong><span>' + escapeHtml(description) + '</span>' + '</a>';
  }).join('');
}
function catalogueCards(categories, catalog, es) {
  return categories.map((category, index) => {
    const items = catalog.filter(product => product.category_id === category.id);
    const cover = items.find(product => product.image_url);
    const title = (es && spanishCategoryNames[category.id]) || category.name;
    const href = localizedPath(categoryPath(category.id), es);
    const description = (es ? spanishCategoryDescriptions : categoryDescriptions)[category.id] || title;
    const count = items.length + (es ? (items.length === 1 ? ' PRODUCTO' : ' PRODUCTOS') : (items.length === 1 ? ' PRODUCT' : ' PRODUCTS'));
    return '<article class="category-card"><a class="category-select" href="' + escapeHtml(href) + '">' +
      '<div class="category-visual"><span class="category-number">' + String(index + 1).padStart(2, '0') + '</span>' +
      (cover ? '<img loading="lazy" src="' + escapeHtml(cover.image_url) + '" alt="' + escapeHtml(matchingCopy(cover)?.[es ? 'es' : 'en'].title || (es && cover.name_es) || cover.name) + '">' : '') +
      '<span class="category-mark">' + escapeHtml(title.slice(0,3)) + '</span></div>' +
      '<div class="category-copy"><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(description) + '</p>' +
      '<div class="category-meta"><span class="category-count">' + count + '</span><span class="category-action">' +
      (es ? 'VER PRODUCTOS →' : 'VIEW PRODUCTS →') + '</span></div></div></a></article>';
  }).join('');
}

function homeCategoryMarkup(activeCategories, catalog, isSpanish = false) {
  const fallbackImage = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="440" viewBox="0 0 900 440"><rect width="900" height="440" fill="#edf6f8"/><circle cx="450" cy="174" r="86" fill="#fff" stroke="#c6e1e6" stroke-width="5"/><path d="M425 119h50v30h30v50h-30v30h-50v-30h-30v-50h30z" fill="#0a829c"/><text x="450" y="324" font-family="Arial,sans-serif" font-size="31" text-anchor="middle" fill="#476174" letter-spacing="6">INNOKANG</text><text x="450" y="365" font-family="Arial,sans-serif" font-size="18" text-anchor="middle" fill="#72889a" letter-spacing="3">MEDICAL SUPPLIES</text></svg>';
  const image = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(fallbackImage);
  const descriptions = isSpanish ? spanishCategoryDescriptions : categoryDescriptions;
  return activeCategories.map((category, index) => {
    const id = escapeHtml(category.id);
    const name = isSpanish ? (spanishCategoryNames[category.id] || category.name || 'Productos médicos') : (category.name || 'Medical Products');
    const listed = catalog.filter(product => product.category_id === category.id);
    const cover = listed.find(product => product.image_url);
    const count = listed.length + (listed.length === 1
      ? (isSpanish ? ' PRODUCTO' : ' PRODUCT')
      : (isSpanish ? ' PRODUCTOS' : ' PRODUCTS'));
    const teaser = descriptions[category.id] || name;
    return '<article class="cat" data-category-id="' + id + '"><a class="cat-image-link" href="' + localizedPath(categoryPath(category.id), isSpanish) + '" aria-label="' + escapeHtml(isSpanish ? 'Ver todos los productos de ' + name : 'View all products in ' + name) + '"><img class="category-cover" src="' + escapeHtml(cover?.image_url || image) + '" alt="' + escapeHtml((isSpanish && cover?.name_es) || cover?.name || name) + '" loading="lazy" decoding="async"/></a><div class="catbody"><small>' + String(index+1).padStart(2,'0') + '</small><h3>' + escapeHtml(name) + '</h3><p>' + escapeHtml(teaser) + '</p>' + '<a href="' + localizedPath(categoryPath(category.id), isSpanish) + '">' + (isSpanish ? 'VER CATEGORÍA →' : 'VIEW CATEGORY →') + '</a><span class="category-count">' + count + '</span></div></article>';
  }).join('');
}
const youtubeChannel = "https://www.youtube.com/@%E5%AE%8B%E5%A4%A9-c6w";
const instagramProfile = "https://www.instagram.com/my1222m/";
const instagramAttrs = 'href="' + instagramProfile + '" target="_blank" rel="noopener noreferrer"';
const youtubeAttrs = 'href="' + youtubeChannel + '" target="_blank" rel="noopener noreferrer"';
const youtubeIcon = '<a class="innokang-social-icon" title="YouTube" aria-label="YouTube" ' + youtubeAttrs + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 7.1a2.8 2.8 0 0 0-2-2C18.3 4.6 12 4.6 12 4.6s-6.3 0-8 .5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.5 12a29 29 0 0 0 .5 4.9 2.8 2.8 0 0 0 2 2c1.7.5 8 .5 8 .5s6.3 0 8-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-4.9 29 29 0 0 0-.5-4.9ZM9.8 15.4V8.6l5.8 3.4z"/></svg></a>';
const instagramIcon = '<a class="innokang-social-icon" title="Instagram" aria-label="Instagram" ' + instagramAttrs + '><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="instagram-dot" cx="17.7" cy="6.5" r="1"/></svg></a>';
const socialIconsMarkup = "<div class=\"innokang-topbar-social\" aria-label=\"INNOKANG social media\"><span class=\"innokang-social-icon\" title=\"LinkedIn\" aria-label=\"LinkedIn\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5.2 8.8H2.4V21h2.8zM3.8 7.1a1.65 1.65 0 1 0 0-3.3 1.65 1.65 0 0 0 0 3.3ZM21.6 13.9c0-3.7-2-5.4-4.7-5.4-2.1 0-3 1.2-3.5 2V8.8h-2.8V21h2.8v-6.1c0-1.6.3-3.1 2.3-3.1s2.1 1.8 2.1 3.2V21h2.8z\"/></svg></span>" + youtubeIcon + "<span class=\"innokang-social-icon\" title=\"Facebook\" aria-label=\"Facebook\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13.7 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6H17V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.8V21z\"/></svg></span>" + instagramIcon + "</div>";
const homeTopbarMarkup = "<div class=\"innokang-topbar\"><div class=\"innokang-topbar-inner\"><div class=\"innokang-topbar-contacts\"><a href=\"mailto:maggiesongmeiyan@hotmail.com\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3.5 6.5h17v11h-17z\"/><path d=\"m4 7 8 6 8-6\"/></svg><span>maggiesongmeiyan@hotmail.com</span></a><a href=\"tel:+8618724771925\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 3.8 4.8 5c-.9.5-1.3 1.6-.9 2.6 2.4 5.6 6.9 10.1 12.5 12.5 1 .4 2.1 0 2.6-.9l1.2-2.2-4.2-3.1-2 2a15.7 15.7 0 0 1-5.4-5.4l2-2z\"/></svg><span>+86 187 2477 1925</span></a></div>" + socialIconsMarkup + '</div></div>';
const whatsappFloatMarkup = "<a class=\"innokang-whatsapp-float\" href=\"https://wa.me/8618724771925?text=Hello%20INNOKANG%2C%20I%20would%20like%20to%20enquire%20about%20your%20medical%20products.\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"WhatsApp INNOKANG: +86 187 2477 1925\"><svg viewBox=\"0 0 24 24\" width=\"25\" height=\"25\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.768.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.496.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.437-9.884 9.893-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.002 5.45-4.437 9.884-9.891 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.89c0 2.096.547 4.142 1.588 5.946L.05 24l6.305-1.655a11.88 11.88 0 005.684 1.447h.005c6.554 0 11.89-5.335 11.893-11.89a11.82 11.82 0 00-3.473-8.414\"/></svg><span>WhatsApp: +86 187 2477 1925</span></a>";
const globalContactStyles = ".innokang-topbar{width:100%;background:#18244f;color:#f4f7ff;font-size:12px;letter-spacing:.12px}\n.innokang-topbar-inner{width:min(1200px,92%);min-height:42px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap;padding:0}\n.innokang-topbar-contacts,.innokang-topbar-social{display:flex;align-items:center}\n.innokang-topbar-contacts{gap:30px}\n.innokang-topbar-contacts a{display:inline-flex;align-items:center;gap:9px;color:#f4f7ff;text-decoration:none;white-space:nowrap;transition:color .18s ease}\n.innokang-topbar-contacts a:hover{color:#8fe0e4}\n.innokang-topbar-contacts svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}\n.innokang-topbar-social{gap:19px}\n.innokang-social-icon{display:inline-flex;align-items:center;justify-content:center;width:18px;height:22px;color:#f4f7ff;transition:color .18s ease,transform .18s ease}\n.innokang-social-icon:hover{color:#8fe0e4;transform:translateY(-1px)}\n.innokang-social-icon svg{display:block;width:17px;height:17px;fill:currentColor}\n.innokang-social-icon[title=\"Instagram\"] svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n.innokang-social-icon[title=\"Instagram\"] .instagram-dot{fill:currentColor;stroke:none}\n.cat-image-link{display:block;line-height:0;cursor:pointer}\n.cat-image-link:focus-visible{outline:3px solid #087e9b;outline-offset:3px}\n.innokang-whatsapp-float{position:fixed;right:22px;bottom:22px;z-index:2147483000;display:inline-flex;align-items:center;gap:9px;padding:13px 18px;max-width:calc(100vw - 28px);white-space:nowrap;border-radius:999px;background:#25D366;color:#fff!important;text-decoration:none!important;font:700 14px/1 Arial,Helvetica,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22);transition:transform .18s ease,box-shadow .18s ease}\n.innokang-whatsapp-float:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(0,0,0,.25)}\n.innokang-whatsapp-float:focus-visible{outline:3px solid #12304a;outline-offset:3px}\n.innokang-whatsapp-float svg{display:block;flex:0 0 auto}\n@media(max-width:640px){.innokang-topbar-inner{justify-content:center;gap:9px;padding:8px 0}.innokang-topbar-contacts{gap:12px;flex-wrap:wrap;justify-content:center}.innokang-topbar-contacts a{font-size:11px}.innokang-topbar-contacts svg{width:13px;height:13px}.innokang-topbar-social{gap:16px}.innokang-social-icon{width:17px;height:20px}.innokang-social-icon svg{width:16px;height:16px}.innokang-whatsapp-float{right:12px;bottom:12px;padding:12px 13px;font-size:12px;gap:8px}}";

function suturePost(es = false) {
  return {
    '@type': 'BlogPosting',
    headline: es ? 'Tipos y materiales de suturas quirúrgicas' : 'Surgical Suture Types and Materials',
    url: siteOrigin + (es ? '/es' : '') + '/surgical-sutures-guide',
    description: es ? spanishStaticSeo['/surgical-sutures-guide'].description : 'Compare nine surgical suture materials by absorption and construction. Check thread size, length and needle options before requesting a distributor quote.',
    datePublished: '2026-12-18',
    image: siteOrigin + '/media/db-289cc149-443d-4ade-bb2e-7f7c1236b443'
  };
}

function enemaPost(es = false) {
  return {
    '@type': 'BlogPosting',
    headline: es ? 'Cómo usar una bolsa de enema de silicona' : 'How to Use a Silicone Enema Bag',
    url: siteOrigin + (es ? '/es' : '') + '/silicone-enema-bag-guide',
    description: es ? spanishStaticSeo['/silicone-enema-bag-guide'].description : 'Learn how to identify the rectal tip, set up a silicone enema bag, control the flow with the clamp and clean reusable parts. Know when to stop.',
    datePublished: '2026-12-18',
    image: siteOrigin + '/assets/silicone-enema-bag-kit.webp'
  };
}

function staticPageSchema(pathname) {
  const publisher = { '@id': siteOrigin + '/#organization' };
  if (pathname === '/blog') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': siteOrigin + '/blog#blog',
      name: 'INNOKANG Medical Product Insights',
      url: siteOrigin + '/blog',
      description: 'Practical product guides and sourcing information for global medical-device distributors, importers and professional buyers.',
      publisher,
      inLanguage: 'en',
      blogPost: [
        sutureSupplierPost(siteOrigin,false), comparePensPost(siteOrigin,false), sutureComparePost(siteOrigin, false),
        glassGuidePost(siteOrigin, false),
        stopComparePost(siteOrigin, false),
        gastroComparePost(siteOrigin, false),
        wholesale10rPost(siteOrigin, false),
        dermaPost(siteOrigin, false),
        sourcePost(siteOrigin, false),
        chartPost(siteOrigin, false),
        penPost(siteOrigin, false),
        ...bladePosts(siteOrigin, false),
        suturePost(),
        enemaPost(),
        {
          '@type': 'BlogPosting',
          headline: 'How Is a Plastibell Circumcision Device Used?',
          url: siteOrigin + '/plastibell-circumcision-guide',
          datePublished: '2026-12-14',
          image: siteOrigin + '/media/db-e1acb13d-93ac-45d3-a876-6dc14537ca41'
        },
        {
          '@type': 'BlogPosting',
          headline: 'Injection Pens: Product Types, Key Features and Sourcing Considerations',
          url: siteOrigin + '/injection-pen-guide',
          datePublished: '2026-12-10',
          image: siteOrigin + '/assets/injection-pens.webp'
        },
        {
          '@type': 'BlogPosting',
          headline: 'Surgical Blade Size Chart and Profiles',
          url: siteOrigin + '/surgical-blades-guide',
          datePublished: '2026-12-09',
          dateModified: bladeRevision, image: siteOrigin + '/assets/scalpel-blade-profiles.webp'
        }
      ]
    };
  }
  const articles = {
    [sutureSupplierPath]: sutureSupplierPost(siteOrigin,false),
    [comparePensPath]: comparePensPost(siteOrigin,false),
    [sutureComparePath]: sutureComparePost(siteOrigin, false),
    [glassGuidePath]: glassGuidePost(siteOrigin, false),
    [stopComparePath]: stopComparePost(siteOrigin, false),
    [gastroComparePath]: gastroComparePost(siteOrigin, false),
    [wholesale10rPath]: wholesale10rPost(siteOrigin, false),
    [dermaPath]: dermaPost(siteOrigin, false),
    [sourcePath]: sourcePost(siteOrigin, false),
    [chartPath]: chartPost(siteOrigin, false),
    [penPath]: penPost(siteOrigin, false),
    ...Object.fromEntries(bladePosts(siteOrigin, false).map((post, i) => [guidePaths[i], post])),
    '/surgical-sutures-guide': suturePost(),
    '/silicone-enema-bag-guide': enemaPost(),
    '/injection-pen-guide': {
      headline: 'Injection Pens: Product Types, Key Features and Sourcing Considerations',
      description: 'A buyer\'s guide to injection pen types, cartridge compatibility, dose settings, packaging and documentation for medical device distributors.',
      image: siteOrigin + '/assets/injection-pens.webp',
      datePublished: '2026-12-10'
    },
    '/plastibell-circumcision-guide': {
      headline: 'How Is a Plastibell Circumcision Device Used?',
      description: 'A professional overview of the Plastibell circumcision device, patient assessment, clinician-led use, aftercare, safety considerations and buyer questions.',
      image: siteOrigin + '/media/db-e1acb13d-93ac-45d3-a876-6dc14537ca41',
      datePublished: '2026-12-14'
    }
  };
  const article = articles[pathname];
  if (!article) return undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': siteOrigin + pathname + '#article',
        ...article,
        author: { '@type': 'Organization', name: 'INNOKANG', url: siteOrigin + '/' },
        publisher,
        mainEntityOfPage: { '@type': 'WebPage', '@id': siteOrigin + pathname },
        inLanguage: 'en'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteOrigin + '/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: siteOrigin + '/blog' },
          { '@type': 'ListItem', position: 3, name: article.headline, item: siteOrigin + pathname }
        ]
      }
    ]
  };
}

function spanishStaticPageSchema(pathname) {
  const publisher = { '@id': siteOrigin + '/#organization' };
  const posts = [
    {
      headline: '¿Cómo se utiliza el dispositivo de circuncisión Plastibell?',
      url: siteOrigin + '/es/plastibell-circumcision-guide',
      datePublished: '2026-12-14',
      image: siteOrigin + '/media/db-e1acb13d-93ac-45d3-a876-6dc14537ca41'
    },
    {
      headline: 'Plumas inyectoras: tipos, características clave y aspectos de compra',
      url: siteOrigin + '/es/injection-pen-guide',
      datePublished: '2026-12-10',
      image: siteOrigin + '/assets/injection-pens.webp'
    },
    {
      headline: 'Tabla de tamaños y perfiles de hojas de bisturí',
      url: siteOrigin + '/es/surgical-blades-guide',
      datePublished: '2026-12-09',
      dateModified: bladeRevision, image: siteOrigin + '/assets/scalpel-blade-profiles.webp'
    }
  ];
  if (pathname === '/blog') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': siteOrigin + '/es/blog#blog',
      name: 'Guías de productos médicos INNOKANG',
      url: siteOrigin + '/es/blog',
      description: spanishStaticSeo['/blog'].description,
      publisher,
      inLanguage: 'es',
      blogPost: [sutureSupplierPost(siteOrigin,true),comparePensPost(siteOrigin,true),sutureComparePost(siteOrigin, true), glassGuidePost(siteOrigin, true), stopComparePost(siteOrigin, true), gastroComparePost(siteOrigin, true), wholesale10rPost(siteOrigin, true), dermaPost(siteOrigin, true), sourcePost(siteOrigin, true), chartPost(siteOrigin, true), penPost(siteOrigin, true), ...bladePosts(siteOrigin, true), suturePost(true), enemaPost(true), ...posts]
    };
  }
  const articles = {
    [sutureSupplierPath]: sutureSupplierPost(siteOrigin,true),
    [comparePensPath]: comparePensPost(siteOrigin,true),
    [sutureComparePath]: sutureComparePost(siteOrigin, true),
    [glassGuidePath]: glassGuidePost(siteOrigin, true),
    [stopComparePath]: stopComparePost(siteOrigin, true),
    [gastroComparePath]: gastroComparePost(siteOrigin, true),
    [wholesale10rPath]: wholesale10rPost(siteOrigin, true),
    [dermaPath]: dermaPost(siteOrigin, true),
    [sourcePath]: sourcePost(siteOrigin, true),
    [chartPath]: chartPost(siteOrigin, true),
    [penPath]: penPost(siteOrigin, true),
    ...Object.fromEntries(bladePosts(siteOrigin, true).map((post, i) => [guidePaths[i], post])),
    '/surgical-sutures-guide': suturePost(true),
    '/silicone-enema-bag-guide': enemaPost(true),
    '/injection-pen-guide': {
      headline: posts[1].headline,
      description: 'Cómo comparar plumas inyectoras vacías, compatibilidad de cartuchos, ajustes de dosis, embalaje y documentación antes de solicitar una cotización.',
      image: posts[1].image,
      datePublished: posts[1].datePublished
    },
    '/surgical-blades-guide': {
      headline: posts[2].headline,
      description: 'Compare los perfiles y números de hojas de bisturí, compruebe el mango y solicite una cotización de hojas de acero inoxidable o al carbono.',
      image: posts[2].image,
      datePublished: posts[2].datePublished, dateModified: posts[2].dateModified
    },
    '/plastibell-circumcision-guide': {
      headline: posts[0].headline,
      description: 'Guía profesional del dispositivo de circuncisión Plastibell, uso clínico, cuidados posteriores, seguridad y preguntas de compra.',
      image: posts[0].image,
      datePublished: posts[0].datePublished
    }
  };
  const article = articles[pathname];
  if (!article) return undefined;
  const canonical = siteOrigin + '/es' + pathname;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': canonical + '#article',
        ...article,
        author: { '@type': 'Organization', name: 'INNOKANG', url: siteOrigin + '/' },
        publisher,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        inLanguage: 'es'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteOrigin + '/es/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: siteOrigin + '/es/blog' },
          { '@type': 'ListItem', position: 3, name: article.headline, item: canonical }
        ]
      }
    ]
  };
}
function spanishHref(href) {
  if (!href || /^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return href;
  try {
    const target = new URL(href, siteOrigin);
    if (target.origin !== siteOrigin) return href;
    const path = target.pathname;
    if (/^\/(?:api|assets|media|uploads|admin)(?:\/|$)/i.test(path) ||
        path === '/robots.txt' || path === '/sitemap.xml' || path === '/favicon.ico') return href;
    if (path === '/es' || path.startsWith('/es/')) return href;
    target.pathname = path === '/' ? '/es/' : '/es' + path;
    return target.pathname + target.search + target.hash;
  } catch (error) {
    return href;
  }
}
function languageAlternateUrl(value, toSpanish) {
  const url = new URL(value);
  if (toSpanish) {
    if (!url.pathname.startsWith('/es/')) url.pathname = spanishPath(url.pathname);
  } else if (url.pathname === '/es' || url.pathname === '/es/') {
    url.pathname = '/';
  } else if (url.pathname.startsWith('/es/')) {
    url.pathname = url.pathname.slice(3) || '/';
  }
  return url.toString();
}

function inquiryButton(page, es) {
  if (!page.productId) return whatsappFloatMarkup;
  const greeting = es ? 'Hola, INNOKANG. ¿Podrían cotizar este producto?' :
    'Hello INNOKANG, could you quote this product?';
  const details = es ? 'Cantidad y país de destino: ' : 'Quantity and destination country: ';
  const message = [greeting, page.imageAlt, page.canonical, details].join('\n');
  return whatsappFloatMarkup.replace(/\?text=[^"]+/, '?text=' + encodeURIComponent(message));
}

function rewritePage(response, page, pathname, activeCategories = [], catalog = [], isSpanish = false) {
  const isProductPage = pathname === '/product' || pathname === '/product.html' || pathname.startsWith('/product/');
  const writer = new HTMLRewriter()
    .on('footer .social', {
      element(container) {
        if (pathname === '/') container.setInnerContent(socialIconsMarkup, { html: true });
      }
    })
    .on('footer.site-footer .footlinks a[href^="https://wa.me/"]', {
      element(whatsapp) {
        whatsapp.after('<a ' + youtubeAttrs + '>YouTube</a><a ' + instagramAttrs + '>Instagram</a>', { html: true });
      }
    })
    .on('footer h4', { element(heading) {
      heading.tagName = 'h2';
      heading.setAttribute('style', 'font-size:1em;color:white;margin:5px 0 12px');
    }})
    .on('html', { element(html) { html.setAttribute('lang', isSpanish ? 'es' : 'en'); } })
    .on('a[href]', {
      element(anchor) {
        if (isSpanish) {
          const href = anchor.getAttribute('href');
          const localized = spanishHref(href);
          if (localized !== href) anchor.setAttribute('href', localized);
        }
      }
    })
    .on('.products-dropdown-grid', { element(grid) { grid.setInnerContent(categoryMenuMarkup(activeCategories, isSpanish), { html: true }); } })
    .on('section#products .grid', { element(grid) { grid.setInnerContent(homeCategoryMarkup(activeCategories, catalog, isSpanish), { html: true }); } })
    .on('.article-cta', {
      element(cta) {
        const guide = guideLinks[pathname];
        if (!guide) return;
        // Each suture row already links to its product. Link to the full category here.
        if (pathname === '/surgical-sutures-guide') {
          const href = localizedPath(categoryPath('cat-surgical'), isSpanish);
          cta.before('<section class="catalog-links"><h2>' + (isSpanish ? 'Catálogo quirúrgico' : 'Surgical catalogue') +
            '</h2><a href="' + href + '">' + (isSpanish ? 'Ver todas las suturas y hojas de bisturí' : 'Browse surgical sutures and blades') +
            '</a><p>' + sutureCompareLink(isSpanish) + '</p><p>' + sutureSupplierLink(isSpanish) + '</p></section>', { html: true });
          return;
        }
        const isRingGuide = pathname === '/plastibell-circumcision-guide';
        if (isRingGuide) cta.before('<p>' + chartLink(isSpanish) + '</p>', {html:true});
        const heading = isRingGuide
          ? (isSpanish ? 'Tamaños y cotización de anillos pediátricos' : 'Pediatric ring sizes and distributor quotes')
          : (isSpanish ? 'Productos de esta guía' : 'Products in this guide');
        const links = productLinks(guide.ids, catalog, isSpanish, heading);
        if (links) cta.before(links, { html: true });
      }
    })
    .on('header.site-header', {
      element(header) { if (pathname === '/') header.prepend(homeTopbarMarkup, { html: true }); }
    })
    .on('body', {
      element(body) {
        body.append(inquiryButton(page, isSpanish), { html: true });
        if (page.isCategory) body.setAttribute('class', 'category-view');
      }
    })
    .on('link[rel="canonical"]', { element(link) { link.remove(); } })
    .on('meta[name="description"]', {
      element(meta) {
        if (!isSpanish && pathname === '/about') meta.setAttribute('content',
          'INNOKANG, based in Qingdao, China, supplies surgical blades, sutures, injection pens and medical devices to international distributors and importers.');
      }
    })
    .on('script[type="application/ld+json"]', {
      element(script) { if (page.replaceStructuredData) script.remove(); }
    })
    .on('title', {
      element(title) {
        if (!page.title && pathname === '/') title.setInnerContent('INNOKANG | Surgical Blades, Sutures & Medical Devices');
      }
    })
    .on('head', {
      element(head) {
        head.append('<style>' + globalContactStyles + '</style>', { html: true });
        head.append('<link rel="canonical" href="' + escapeHtml(page.canonical) + '">', { html: true });
        const enUrl = languageAlternateUrl(page.canonical, false);
        const esUrl = languageAlternateUrl(page.canonical, true);
        head.append(
          '<link rel="alternate" hreflang="en" href="' + escapeHtml(enUrl) + '">' +
          '<link rel="alternate" hreflang="es" href="' + escapeHtml(esUrl) + '">' +
          '<link rel="alternate" hreflang="x-default" href="' + escapeHtml(enUrl) + '">',
          { html: true }
        );
        if (isSpanish) head.append('<meta property="og:locale" content="es_ES">', { html: true });
        if (isProductPage || guideLinks[pathname] || articlePaths.includes(pathname)) {
          head.append('<style>.product-overview{margin:24px 0;padding:18px 20px;border:1px solid #d8e8ec;border-radius:10px;background:#f5fafb}.product-overview h3{margin:0 0 8px;color:#12304a;font-size:18px}.product-overview .btn{white-space:normal;text-align:center}.product-overview p{font-size:14px;margin:8px 0 15px}.product-overview~.request-now{scroll-margin-top:105px}.catalog-links{margin:26px 0;padding:18px 20px;border-left:3px solid #087e9b;background:#f3f9fb}.catalog-links h2{font-size:19px;color:#12304a;margin:0 0 10px}.catalog-links ul{margin:0;padding-left:18px}.catalog-links li{margin:5px 0}.catalog-links a{color:#076782;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}</style>', { html: true });
        }
        if (page.image) {
          if (page.productId) head.append('<meta name="twitter:title" content="' + escapeHtml(page.title) + '"><meta name="twitter:description" content="' + escapeHtml(page.description) + '"><meta name="twitter:image" content="' + escapeHtml(page.image) + '"><meta name="twitter:image:alt" content="' + escapeHtml(page.imageAlt) + '">', {html:true});
          head.append('<meta property="og:image" content="' + escapeHtml(page.image) + '">' +
            '<meta property="og:image:alt" content="' + escapeHtml(page.imageAlt) + '">' +
            '<meta name="twitter:card" content="summary_large_image">' +
            '<meta name="robots" content="max-image-preview:large">', { html: true });
        }
        if (!page.schema && !page.ogTitle) return;
        const type = page.ogType || (isProductPage ? 'product' : 'website');
        const ogTitle = page.title || page.ogTitle;
        const ogDescription = page.description || page.ogDescription;
        if (ogTitle) head.append('<meta property="og:title" content="' + escapeHtml(ogTitle) + '">', { html: true });
        if (ogDescription) head.append('<meta property="og:description" content="' + escapeHtml(ogDescription) + '">', { html: true });
        head.append(
          '<meta property="og:type" content="' + type + '">' +
          '<meta property="og:url" content="' + escapeHtml(page.canonical) + '">' +
          (page.schema ? '<script type="application/ld+json">' + JSON.stringify(page.schema).replace(/</g, '\\u003c') + '</script>' : ''),
          { html: true }
        );
      }
    });
  if (page.title) {
    writer.on('title', { element(title) { title.setInnerContent(page.title); } })
      .on('meta[name="description"]', {
        element(meta) { meta.setAttribute('content', escapeHtml(page.description)); }
      });
  }
  if (page.isCategory || page.editorial) {
    writer.on('head', { element(head) {
      head.append('<style>.page-hero h1,.page-hero .breadcrumbs,.results-top h2,.detail-box h2,.product-card-body{overflow-wrap:anywhere}.results-top>div,.detail-box{min-width:0}@media(max-width:600px){.page-hero h1{font-size:clamp(20px,6.6vw,30px);line-height:1.22}.results-top h2{font-size:21px}.detail-box .buying-question{font-size:21px;line-height:1.3}}</style>', {html:true});
    }});
  }
  if (page.isCategory && !page.isSurgicalCategory) {
    const paths = { 'cat-injection': '/injection-pen-guide', 'cat-cleaning': '/silicone-enema-bag-guide',
      'cat-circumcision': '/plastibell-circumcision-guide' };
    const currentCategory = new URL(page.canonical).searchParams.get('category');
    const path = paths[currentCategory];
    if (path && guideLinks[path]) writer.on('#catalogue', { element(grid) {
      grid.after(productLinks([], catalog, isSpanish, isSpanish ? 'Guía de producto' : 'Product guide', path, false), {html:true});
    }});
  }
  if (page.isSurgicalCategory) {
    writer.on('#catalogue', { element(grid) {
      const guides = ['/surgical-blades-guide', '/surgical-sutures-guide'].map(path =>
        '<a class="btn" style="white-space:normal;text-align:center" href="' + localizedPath(path, isSpanish) + '">' +
        escapeHtml(guideLinks[path][isSpanish ? 'es' : 'en']) + '</a>');
      grid.before('<nav style="display:flex;flex-wrap:wrap;gap:12px;margin:0 0 24px" aria-label="' +
        (isSpanish ? 'Guías de compra' : 'Buying guides') + '">' + guides.join('') + '</nav>', { html: true });
    }});
  }
  if (page.productId) {
    writer.on('head',{element(el){el.append('<style>'+detailLayoutCss+'</style>',{html:true});}});
    writer.on('.page-hero .wrap',{element(el){
      const home=isSpanish?'/es/':'/';
      el.setInnerContent('<div class="breadcrumbs"><a href="'+home+'">'+(isSpanish?'Inicio':'Home')+'</a> / <a href="'+escapeHtml(page.categoryHref)+'">'+escapeHtml(page.categoryLabel)+'</a> / '+escapeHtml(page.heading)+'</div>',{html:true});
    }});
    writer.on('head', { element(el) {
      el.append('<style>.detail-box .catalog-spec{background:#f0f8fa;padding:13px 16px;border-left:3px solid #087e9b;margin:14px 0;overflow-wrap:anywhere}.catalog-spec dt{font-size:14px;color:#24526b;font-weight:600}.catalog-spec dd{margin:4px 0 0;color:#102f45;line-height:1.55}.detail-box [id^="buying-"]{scroll-margin-top:100px}.page-hero .quick-quote{display:inline-flex;align-items:center;min-height:44px;margin-top:14px;padding:10px 20px;border-radius:8px;color:white;background:#076782;font-weight:600;text-decoration:none}.page-hero .quick-quote:hover{background:#12304a}#request-now{scroll-margin-top:120px}@media(max-width:600px){.innokang-whatsapp-float span{display:none}.innokang-whatsapp-float{padding:12px}}</style>', {html:true});
    }});
  }
  if (!page.productId && page.editorial && !page.isBlade && !page.isRing) {
    writer.on('.page-hero p', { element(p) { p.setInnerContent(page.description); } });
  }
  if (!page.productId && page.isBlade) {
    writer.on('.page-hero p', { element(p) {
      p.setInnerContent(isSpanish ? 'Compare números de hoja, tipos de acero y envases para su pedido.' : 'Compare scalpel blade numbers, steel options and packaging for your order.');
    }});
  }
  if (page.priorityBuyer) writer.on('head', { element(h) { h.append('<style>.product-overview table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px;line-height:1.5;margin:14px 0}.product-overview th,.product-overview td{border:1px solid #cfe1e7;padding:10px;text-align:left;vertical-align:top;overflow-wrap:anywhere}.product-overview th{background:#eef7f9;width:36%}.product-overview td{background:#fff}.product-overview p{margin-bottom:16px}</style>',{html:true}); } });
  if (page.showRingGallery) {
    writer.on('head', { element(h) { h.append('<style>'+ringStyles+'</style>', {html:true}); } })
      .on('body', { element(b) { b.append('<script>('+initRingGallery.toString()+')();</script>', {html:true}); } });
  }
  if (!page.productId && page.isRing) {
    writer.on('.page-hero p', { element(p) {
      p.setInnerContent(isSpanish ? 'Tamaños de 11 a 19 mm para pedidos de distribuidores.' : '11–19 mm catalogue range for distributors and importers.');
    }}).on('.page-hero .eyebrow', { element(label) {
      label.setInnerContent(isSpanish ? 'Dispositivo pediátrico' : 'Pediatric circumcision device');
    }});
  }
  if (['/silicone-enema-bag-guide', '/surgical-sutures-guide', '/surgical-blades-guide'].includes(pathname)) {
    writer.on(isSpanish ? 'main[lang="en"]' : 'main[lang="es"]', {
      element(main) { main.remove(); }
    });
  }
  if (pathname === '/blog') {
    writer.on('main .grid', { element(grid) { grid.prepend(sutureSupplierCard(isSpanish) + comparePensCard(isSpanish) + sutureCompareCard(isSpanish) + glassGuideCard(isSpanish) + stopCompareCard(isSpanish) + gastroCompareCard(isSpanish) + wholesale10rCard(isSpanish) + dermaCard(isSpanish) + sourceCard(isSpanish) + chartCard(isSpanish) + penCard(isSpanish) + bladeCards(isSpanish), {html:true}); } });
  }
  if (pathname === '/') {
    writer.on('#home-latest-blogs', { element(grid) { grid.prepend(sutureSupplierCard(isSpanish,true) + comparePensCard(isSpanish,true) + sutureCompareCard(isSpanish, true) + glassGuideCard(isSpanish, true) + stopCompareCard(isSpanish, true) + gastroCompareCard(isSpanish, true) + wholesale10rCard(isSpanish, true) + dermaCard(isSpanish, true) + sourceCard(isSpanish, true) + chartCard(isSpanish, true) + penCard(isSpanish, true), {html:true}); } })
      .on('#home-latest-blogs .home-blog-card', { element(card) { card.remove(); } });
  }
  if (pathname === '/injection-pen-guide') {
    writer.on('main .article-cta', { element(cta) {
      cta.before(guideOffer(pathname,isSpanish) + '<p><strong>' + penClusterLinks(isSpanish) + '</strong></p><p>' + (isSpanish ? 'Lectura relacionada · ' : 'Related reading · ') + penLink(isSpanish) + '</p>', {html:true});
    } });
  }
  if (pathname === '/surgical-blades-guide') {
    writer.on('main .article-cta', { element(cta) { cta.before(guideOffer(pathname,isSpanish) + bladeReading(isSpanish) + '<p>' + dermaLink(isSpanish) + '</p><p>' + wholesale10rLink(isSpanish) + '</p>', {html:true}); } });
  }
  if (pathname === supplyPath || focusedPenPaths.includes(pathname)) {
    writer.on('head', { element(el) { el.append('<style>' + supplyCss + '</style>', {html:true}); } })
      .on('main[lang="' + (isSpanish ? 'en' : 'es') + '"]', { element(el) { el.remove(); } })
      .on('main[lang="' + (isSpanish ? 'es' : 'en') + '"]', { element(el) {
        el.setInnerContent(page.body + '<script>' + penRequestScript + '</script>', {html:true});
      }});
  }
  if (articlePaths.includes(pathname)) {
    if (pathname === sutureSupplierPath || pathname === comparePensPath || pathname === sutureComparePath || pathname === glassGuidePath || pathname === stopComparePath || pathname === gastroComparePath || pathname === wholesale10rPath || pathname === dermaPath || pathname === sourcePath || pathname === chartPath) writer.on("head", {element(head) { head.append("<style>@media(max-width:600px){.innokang-whatsapp-float span{display:none}.innokang-whatsapp-float{padding:10px;right:6px;bottom:8px}.page-hero h1{font-size:28px;text-wrap:balance}}</style>", {html:true}); }}); 
    // Reuse the bilingual chart shell. Only one localized article reaches the reader.
    writer.on('main[lang="' + (isSpanish ? 'en' : 'es') + '"]', { element(main) { main.remove(); } })
      .on('main[lang="' + (isSpanish ? 'es' : 'en') + '"]', { element(main) {
        const markup = pathname === sutureSupplierPath ? sutureSupplierArticle(isSpanish) : pathname === comparePensPath ? comparePensArticle(isSpanish) : pathname === sutureComparePath ? sutureCompareArticle(isSpanish) : pathname === glassGuidePath ? glassGuideArticle(isSpanish) : pathname === stopComparePath ? stopCompareArticle(isSpanish) : pathname === gastroComparePath ? gastroCompareArticle(isSpanish) : pathname === wholesale10rPath ? wholesale10rArticle(isSpanish) : pathname === dermaPath ? dermaArticle(isSpanish) + '<section class="wrap" style="padding-bottom:28px"><p>' + wholesale10rLink(isSpanish) + '</p></section>' : pathname === sourcePath ? sourceArticle(isSpanish) : pathname === chartPath ? chartArticle(isSpanish) : pathname === penPath ? penArticle(isSpanish) : bladeArticle(pathname, isSpanish);
         main.setInnerContent(markup + guideOffer(pathname,isSpanish) + ([sourcePath, penPath].includes(pathname) ? '<section class="wrap" style="padding-bottom:32px"><h2>' + (isSpanish ? 'Recursos de compra' : 'Related sourcing pages') + '</h2><p>' + penClusterLinks(isSpanish) + '</p></section>' : ''), {html:true});
      }});
  }
  if (isSpanish && (pathname === '/' || pathname === '/blog')) {
    for (const [tag, heading, summary, alt] of [
      ['sutures', 'Tipos y materiales de suturas quirúrgicas', 'Compare nueve materiales, desde PGA trenzado hasta nailon monofilamento, y prepare su solicitud de cotización.', 'Sutura de seda trenzada con aguja curva y envase individual'],
      ['blades', 'Tabla de tamaños y perfiles de hojas de bisturí', 'Compare números de hoja, perfiles, tipos de acero y envases antes de hacer un pedido al por mayor.', 'Perfiles de hojas de bisturí con filos curvos, puntiagudos y en forma de gancho']
    ]) {
      const selector = '[data-guide="' + tag + '"]';
      for (const [part, value] of [['h3',heading],['p',summary],['.pill','Guía de compra'],['a.btn','Leer la guía']]) {
        writer.on(selector + ' ' + part, { element(el) { el.setInnerContent(value); } });
      }
      writer.on(selector + ' img', { element(el) { el.setAttribute('alt',alt); } });
    }
    const card = '[data-guide="enema"]';
    writer.on(card + ' h3', { element(el) { el.setInnerContent(enemaPost(true).headline); } })
      .on(card + ' p', { element(el) { el.setInnerContent('Identifique las piezas de la foto, aprenda a regular el flujo con la pinza y compruebe qué piezas puede reutilizar.'); } })
      .on(card + ' img', { element(el) { el.setAttribute('alt', 'Bolsa azul de silicona para enema con tubo enrollado, pinza, conector, cánulas, gancho y funda'); } })
      .on(card + ' .pill', { element(el) { el.setInnerContent('Guía de producto'); } })
      .on(card + ' a.btn', { element(el) { el.setInnerContent('Leer la guía'); } });
  }
  if (!page.productId && page.heading) writer.on('h1', { element(heading) { heading.setInnerContent(page.heading); } });
  if (isProductPage || page.isCategory) {
    writer
      .on(isProductPage ? '#detail' : '#catalogue', {
        element(catalogue) {
          if(page.productId) catalogue.setAttribute('data-product-id',page.productId);
          if(page.editorial && isSpanish) catalogue.setAttribute('data-translation-lang','es');
          catalogue.setInnerContent(page.body, { html: true });
          if(!isProductPage && page.faqMarkup) catalogue.after(page.faqMarkup, { html: true });
        }
      });
    if (pathname === '/products') {
      writer.on('#back-categories', { element(link) { link.removeAttribute('hidden'); } })
        .on('#results-title', { element(heading) { heading.setInnerContent(page.heading); } })
        .on('#results-subtitle', { element(subtitle) { subtitle.setInnerContent(page.subtitle); } })
        .on('.page-hero p', { element(p) { p.setInnerContent(page.description); } });
    }
  }
  if (pathname === '/products' && !page.isCategory) {
    writer.on('#category-grid', { element(grid) {
      grid.setInnerContent(catalogueCards(activeCategories, catalog, isSpanish), { html: true });
    }}).on('#catalogue-results', { element(results) { results.remove(); } });
  }
  const rewritten = writer.transform(response);
  const headers = new Headers(rewritten.headers);
  headers.delete('etag');
  headers.delete('last-modified');
  if (isSpanish || page.title || page.schema || page.replaceStructuredData || page.ogTitle) headers.set('cache-control', 'no-cache');
  if (page.noindex) headers.set('x-robots-tag', 'noindex');
  return new Response(rewritten.body, { status: rewritten.status, headers });
}

async function handleRequest(req, env) {
  const url = new URL(req.url);
  const requestedPathname = url.pathname;
  if (requestedPathname === '/es') return Response.redirect(new URL('/es/' + url.search, url), 301);
  const isSpanish = requestedPathname === '/es/' || requestedPathname.startsWith('/es/');
  const pathname = isSpanish
    ? (requestedPathname === '/es/' ? '/' : requestedPathname.slice(3))
    : requestedPathname;
  if (pathname === '/assets/about-innokang.webp' && req.method === 'GET') {
    const image = await env.DB.prepare(
      'SELECT CAST(data AS TEXT) AS image_b64 FROM product_images WHERE id=?'
    ).bind('db-about-innokang').first();
    if (!image || !image.image_b64) return new Response('Image unavailable', { status: 404 });
    const binary = atob(image.image_b64);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new Response(bytes, {
      status: 200,
      headers: {
        'content-type': 'image/webp',
        'content-length': String(bytes.length),
        'cache-control': 'public, max-age=300, must-revalidate',
        'x-content-type-options': 'nosniff'
      }
    });
  }
  if (pathname.startsWith('/api/') || pathname.startsWith('/media/')) {
    try {
      return await api(req, env, url);
    } catch (error) {
      console.error('INNOKANG API failure', { method: req.method, path: pathname, error: String(error) });
      return json({
        error: '服务器处理失败，请检查 D1 数据库及图片存储配置',
        detail: env.ENVIRONMENT === 'development' ? String(error) : undefined
      }, 500);
    }
  }
  if (req.method === 'HEAD' && ([...[supplyPath,...focusedPenPaths,...articlePaths].map(path => path + '.html'), ...staticPages, '/product', '/product.html', '/products.html', '/about.html', '/contact.html', '/blog.html', '/injection-pen-guide.html', '/surgical-blades-guide.html', '/surgical-sutures-guide.html', '/plastibell-circumcision-guide.html', '/silicone-enema-bag-guide.html', '/sitemap.xml', '/robots.txt'].includes(pathname) || pathname.startsWith('/product/'))) {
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
  if (req.method === 'GET' && (pathname === '/product' || pathname === '/product.html')) {
    const legacyId = url.searchParams.get('id');
    if (!legacyId) return Response.redirect(new URL((isSpanish ? '/es' : '') + '/products', url), 301);
    // These catalogue items were permanently discontinued and must not be reindexed.
    if (['gastro-08', 'gastro-09'].includes(legacyId)) {
      return new Response('This product has been permanently discontinued.', {
        status: 410,
        headers: { 'cache-control': 'public, max-age=86400', 'x-robots-tag': 'noindex' }
      });
    }
    const legacyProduct = await env.DB.prepare(
      'SELECT p.*, c.name AS category FROM products p JOIN categories c ON p.category_id=c.id WHERE p.id=? AND c.is_active=1'
    ).bind(legacyId).first();
    if (!legacyProduct || !isPublished(legacyProduct)) return new Response('Page not found', { status: 404 });
    return Response.redirect(new URL((isSpanish ? '/es' : '') + productPath(legacyProduct), url), 301);
  }
  if (req.method === 'GET' && (pathname === '/products' || pathname === '/products.html') &&
      (url.searchParams.has('subcategory') || url.searchParams.get('category') === oldAccessoriesId)) {
    url.pathname = localizedPath('/products', isSpanish);
    url.searchParams.delete('subcategory');
    if (url.searchParams.get('category') === oldAccessoriesId) url.searchParams.set('category', accessoriesId);
    return Response.redirect(url.toString(), 301);
  }
  const cleanPathRedirects = {
    ...Object.fromEntries([supplyPath,...focusedPenPaths,...articlePaths].map(path => [path + '.html',path])),
    '/products.html': '/products',
    '/about.html': '/about',
    '/contact.html': '/contact',
    '/blog.html': '/blog',
    '/injection-pen-guide.html': '/injection-pen-guide',
    '/surgical-sutures-guide.html': '/surgical-sutures-guide',
    '/surgical-blades-guide.html': '/surgical-blades-guide',
    '/silicone-enema-bag-guide.html': '/silicone-enema-bag-guide',
    '/plastibell-circumcision-guide.html': '/plastibell-circumcision-guide'
  };
  if (req.method === 'GET' && cleanPathRedirects[pathname]) {
    const destination = new URL((isSpanish ? '/es' : '') + cleanPathRedirects[pathname] + url.search, url);
    return Response.redirect(destination, 301);
  }
  if (pathname === '/robots.txt' && req.method === 'GET') {
    const robots = [
      'User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /media/', '',
      'User-agent: OAI-SearchBot', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /media/', '',
      'User-agent: ChatGPT-User', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /media/', '',
      'User-agent: PerplexityBot', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /media/', '',
      'User-agent: ClaudeBot', 'Allow: /', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /media/', '',
      'Sitemap: ' + siteOrigin + '/sitemap.xml'
    ].join(String.fromCharCode(10)) + String.fromCharCode(10);
    return new Response(robots, {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=3600',
        'x-content-type-options': 'nosniff'
      }
    });
  }
  if (pathname === '/sitemap.xml' && req.method === 'GET') return sitemap(env);

  const isProductRoute = pathname.startsWith('/product/');
  if (req.method !== 'GET' || (!staticPages.includes(pathname) && !isProductRoute)) {
    return env.ASSETS.fetch(req);
  }

  const categoryId = pathname === '/products' && url.searchParams.get('category');
  const requestedSlug = isProductRoute ? decodeURIComponent(pathname.slice('/product/'.length)) : '';
  const [allCategories, allProducts] = await Promise.all([categories(env), products(env)]);
  const activeCategories = allCategories.filter(isPublished);
  const activeIds = new Set(activeCategories.map(category => category.id));
  const catalog = allProducts.filter(product => isPublished(product) && activeIds.has(product.category_id));
  const requestedProduct = isProductRoute
    ? (catalog.find(product => productSlug(product) === requestedSlug) ||
       catalog.find(product => productIdSuffix(product) === requestedSlug.split('-').pop()))
    : null;
  if (requestedProduct && productSlug(requestedProduct) !== requestedSlug) {
    return Response.redirect(new URL((isSpanish ? '/es' : '') + productPath(requestedProduct) + url.search, url), 301);
  }
  const staticSchema = isSpanish ? spanishStaticPageSchema(pathname) : staticPageSchema(pathname);
  const staticPageTitles = {
    '/silicone-enema-bag-guide': 'How to Use a Silicone Enema Bag | INNOKANG',
    '/blog': 'Medical Device Buying Guides | INNOKANG',
    '/surgical-sutures-guide': 'Surgical Suture Types and Materials | INNOKANG',
    '/surgical-blades-guide': 'Surgical Blade Size Chart | Scalpel Blade Types and Profiles',
    '/injection-pen-guide': 'Empty Injection Pen Buying Guide | INNOKANG',
    '/plastibell-circumcision-guide': 'Plastibell Circumcision Device Guide | INNOKANG'
  };
  const staticPageDescriptions = {
    '/silicone-enema-bag-guide': enemaPost().description,
    '/blog': 'Compare surgical blade sizes, surgical suture materials, empty injection pens and other medical supplies. Read product guides for distributors.',
    '/surgical-sutures-guide': suturePost().description,
    '/surgical-blades-guide': 'Compare common scalpel blade profiles, check blade numbers and handle references, then request a quote for carbon steel or stainless steel surgical blades.',
    '/injection-pen-guide': 'Sourcing empty injection pens? Compare device formats, cartridge requirements, dose settings and documentation for D1 and D2 model enquiries.',
    '/plastibell-circumcision-guide': 'Read a professional overview of the Plastibell circumcision device and follow the link to ring sizes, packaging enquiries and distributor quotations.'
  };
  const page = pathname === supplyPath ? penSupplyPage(catalog, isSpanish) : focusedPenPaths.includes(pathname) ? wholesalePage(pathname,isSpanish,siteOrigin) : categoryId ? categoryPage(categoryId, activeCategories, catalog, isSpanish) :
    isProductRoute ? (requestedProduct && await productPage(env, requestedProduct, catalog, isSpanish)) :
      {
        canonical: siteOrigin + pathname,
        schema: staticSchema,
        replaceStructuredData: ['/injection-pen-guide', '/silicone-enema-bag-guide', '/plastibell-circumcision-guide'].includes(pathname),
        ogTitle: staticPageTitles[pathname],
        ogDescription: staticPageDescriptions[pathname],
        ogType: guideLinks[pathname] ? 'article' : 'website'
      };
  if (!page) return new Response('Page not found', { status: 404 });
  if (articlePaths.includes(pathname)) {
    const post = staticSchema['@graph'][0];
    page.title = post.headline + ' | INNOKANG';
    page.description = post.description;
    page.ogType = 'article';
    page.image = post.image;
    page.imageAlt = post.headline;
    page.replaceStructuredData = true;
  }
  if (!isSpanish && staticPageTitles[pathname]) {
    page.title = staticPageTitles[pathname];
    page.description = staticPageDescriptions[pathname];
  }
  if (isSpanish) {
    const seo = !categoryId && !isProductRoute ? spanishStaticSeo[pathname] : null;
    if (seo) {
      page.title = seo.title;
      page.heading = ({
        '/': 'Suministros médicos para distribuidores e importadores',
        '/products': 'Productos médicos y suministros quirúrgicos',
        '/about': 'Proveedor de productos médicos en Qingdao',
        '/contact': 'Solicite una cotización de productos médicos',
        '/blog': 'Guías de compra de productos médicos'
      })[pathname] || staticSchema?.['@graph']?.find(item => item['@type'] === 'BlogPosting')?.headline;
      page.description = seo.description;
      page.ogTitle = seo.title;
      page.ogDescription = seo.description;
      page.ogType = guideLinks[pathname] ? 'article' : 'website';
    }
    const canonicalUrl = new URL(page.canonical || siteOrigin + pathname);
    if (!canonicalUrl.pathname.startsWith('/es/')) canonicalUrl.pathname = spanishPath(canonicalUrl.pathname);
    page.canonical = canonicalUrl.toString();
    if (page.schema) page.schema = localizeSchema(page.schema);
    page.replaceStructuredData = page.replaceStructuredData ||
      ['/blog', '/injection-pen-guide', '/surgical-blades-guide', '/surgical-sutures-guide', '/silicone-enema-bag-guide', '/plastibell-circumcision-guide'].includes(pathname);
  }

  if (guideLinks[pathname]) {
    const article = staticPageSchema('/blog').blogPost.find(post => post.url === siteOrigin + pathname);
    page.image = article?.image;
    page.imageAlt = page.heading || article?.headline || page.title;
  }

  // Validators from the static HTML template do not represent the rewritten page.
  const assetHeaders = new Headers(req.headers);
  assetHeaders.delete('if-none-match');
  assetHeaders.delete('if-modified-since');
  const assetUrl = new URL(req.url);
  if (isProductRoute) assetUrl.pathname = '/product.html';
  else if (pathname === supplyPath || focusedPenPaths.includes(pathname) || articlePaths.includes(pathname)) assetUrl.pathname = '/surgical-blades-guide.html';
  else if (pathname === '/') assetUrl.pathname = '/';
  else if (!pathname.includes('.')) assetUrl.pathname = pathname + '.html';
  else assetUrl.pathname = pathname;
  const response = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: req.method, headers: assetHeaders }));
  if (!response.ok) return response;
  return rewritePage(response, page, pathname, activeCategories, catalog, isSpanish);
}

export default { fetch: handleRequest };
