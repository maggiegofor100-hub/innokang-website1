export const chartPath = '/pediatric-circumcision-ring-size-chart';
export const chartDate = '2026-12-21';
const photo = '/assets/circumcision-ring-ligature.webp';
const product = '/product/plastibell-circumcision-ring-6aa8ce13';
const sizes = [11,12,13,14,15,16,17,18,19];
const copy = es => es ? {
  headline:'Anillos de circuncisión pediátricos de 11 a 19 mm',
  description:'Consulte la tabla de nueve tamaños de anillos de circuncisión pediátricos y prepare una solicitud de cotización con las unidades por tamaño.',
  alt:'Anillo de circuncisión pediátrico transparente con mango y ligadura por separado',
  intro:'Un pedido de 500 anillos de 11 a 19 mm deja una pregunta pendiente. ¿Cuántas unidades de cada tamaño necesita? La gama pediátrica de INNOKANG incluye nueve tamaños en intervalos de 1 mm. Use la tabla para preparar el desglose de su pedido.',
  heading:'Tabla de tamaños para distribuidores',
  note:'La tabla sirve para identificar las referencias de compra. No indica qué tamaño corresponde a un paciente ni establece equivalencias por edad.',
  caption:'Anillo con mango y ligadura. La fotografía muestra los componentes sin escala de medición.',
  example:'Ejemplo de pedido de varios tamaños',
  detail:'Un distribuidor solicita 100 unidades de 13 mm, 250 de 14 mm y 150 de 15 mm. El total es de 500 anillos. Las cantidades son ilustrativas y no representan mínimos de compra ni una distribución recomendada.',
  check:'Cómo comparar cotizaciones',
  points:['Pida el precio por unidad y la cantidad mínima por tamaño. Confirme si el mínimo se aplica a cada referencia o al pedido completo.','Compruebe cuántas unidades contiene cada caja. Si el embalaje exige redondear la cantidad, pida el total revisado por tamaño antes de aprobar la compra.','Indique el país de destino y solicite una muestra de la etiqueta, la ficha técnica y el plazo de entrega de cada tamaño.'],
  cta:'Solicite precios por tamaño', prompt:'Copie este ejemplo en el formulario y sustituya las cantidades y el destino por los datos de su pedido.',
  sample:'Solicito una cotización de anillos de circuncisión pediátricos. 13 mm × 100, 14 mm × 250, 15 mm × 150. Destino [país]. Por favor, confirmen precio por unidad, mínimo por tamaño, unidades por caja y plazo de entrega.'
} : {
  headline:'Pediatric Circumcision Ring Size Chart, 11–19 mm',
  description:'Compare all nine pediatric circumcision ring sizes from 11 to 19 mm. See a mixed-size order example and a sample quote request for distributors.',
  alt:'Clear pediatric circumcision ring with handle beside a separate ligature',
  intro:'An order for 500 rings in the 11–19 mm range leaves one question open. How many of each size do you need? INNOKANG lists nine pediatric circumcision ring sizes in 1 mm increments. Use the chart to break down a purchase request by size.',
  heading:'Size chart for distributors',
  note:'This chart identifies catalog sizes for purchasing. It does not match sizes to ages or guide selection for an individual patient.',
  caption:'The ring with its handle and the separate ligature. The photograph shows the components and is not to scale.',
  example:'A mixed-size order for 500 rings',
  detail:'For example, a distributor might request 100 rings at 13 mm, 250 at 14 mm and 150 at 15 mm. Those three lines add up to 500 rings. The quantities illustrate how to write an order and do not represent minimums or a recommended size mix.',
  check:'How to compare quotations',
  points:['Ask for the unit price and minimum quantity for each size. Check whether the minimum applies to each line or the whole order.','Confirm the number of rings per box. If full boxes change the requested quantities, ask for revised totals by size before approving the order.','Include the destination country and request a sample label, a product specification sheet and the lead time for each size.'],
  cta:'Request prices by ring size', prompt:'Copy this example into the inquiry form and replace the quantities and destination with your own.',
  sample:'Please quote pediatric circumcision rings in the following quantities. 13 mm × 100, 14 mm × 250, 15 mm × 150. Destination [country]. Please confirm unit prices, minimums by size, units per box and lead time.'
};
export function chartPost(origin,es) {
  const {headline,description}=copy(es);
  return {'@type':'BlogPosting',headline,description,url:origin+(es?'/es':'')+chartPath,datePublished:chartDate,image:origin+photo,inLanguage:es?'es':'en'};
}
export function chartLink(es) {
  return `<a href="${es?'/es':''}${chartPath}">${es?'Tabla de tamaños de anillos pediátricos (11–19 mm)':copy(es).headline}</a>`;
}
export function chartCard(es,home=false) {
  const d=copy(es),url=(es?'/es':'')+chartPath;
  const meta=`<span class="pill">${es?'Guía de compra':'Buying Guide'}</span><time class="blog-date" datetime="${chartDate}">${chartDate}</time>`;
  return `<article class="${home?'home-blog-card':'card blog-post-card'}" data-blog-published="true" data-published-date="${chartDate}">
<a class="${home?'home-blog-cover':'ring-cover'}" href="${url}"><img class="blog-card-image" src="${photo}" alt="${d.alt}" style="object-fit:contain;background:white"></a>
<div class="${home?'home-blog-body':'card-body'}">${home?'<div class="home-blog-meta">'+meta+'</div>':meta}
<h3>${d.headline}</h3><p>${d.description}</p><a class="btn" href="${url}">${es?'Ver tabla':'View size chart'}</a></div></article>`;
}
export function chartArticle(es) {
  const d=copy(es),base=es?'/es':'',url=base+product;
  return `<section class="page-hero"><div class="wrap"><div class="breadcrumbs"><a href="${base}/">${es?'Inicio':'Home'}</a> / <a href="${base}/blog">Blog</a> / ${es?'Tabla de tamaños':'Ring sizes'}</div>
<div class="eyebrow">${es?'Guía de compra':'Buying guide'}</div><h1>${d.headline}</h1></div></section>
<article class="article-wrap" style="max-width:800px">
<div class="article-meta">INNOKANG · <time datetime="${chartDate}">${es?'21 de diciembre de 2026':'December 21, 2026'}</time></div>
<p class="article-lead">${d.intro}</p>
<h2 id="sizes">${d.heading}</h2>
<ul aria-labelledby="sizes" style="display:grid;grid-template-columns:repeat(3,1fr);padding:0;gap:6px;list-style:none">${sizes.map(n=>`<li style="background:#e7f6f6;color:#104261;font-weight:700;text-align:center;padding:12px 0;margin:0;border-radius:6px">${n} mm</li>`).join('')}</ul>
<p>${d.note}</p>
<figure><a href="${url}"><img src="${photo}" alt="${d.alt}" width="715" height="668" style="width:100%;height:auto;max-width:390px"></a><figcaption>${d.caption}</figcaption></figure>
<p><a href="${url}">${es?'Ver fotos y especificaciones del anillo pediátrico':'View pediatric ring photos and specifications'} →</a></p>
<h2>${d.example}</h2><p>${d.detail}</p>
<h2>${d.check}</h2><ul>${d.points.map(item=>'<li>'+item+'</li>').join('')}</ul>
<div class="article-cta"><h2>${d.cta}</h2><p>${d.prompt}</p>
<p style="background:white;color:#14384e;padding:16px;border-left:4px solid #008799;user-select:all">${d.sample}</p>
<a class="btn" href="${url}#request-now">${es?'Solicitar cotización':'Request a quote'}</a></div>
<p><a href="${base}/blog">← ${es?'Volver al blog':'Back to the blog'}</a></p></article>`;
}
