// Localized buying guides use the same page shell and canonical URL rules as the size chart.
const profiles = '/assets/scalpel-blades-handle-chart.webp';
const pack = '/assets/surgical-blades-box.webp';
const sample = '/assets/surgical-blade-supplier-sample.webp';
const photo = '/media/db-4dbd7a77-0673-4040-aa6f-254271f7650c';
const blade = '/product/surgical-blades-esmedico';
const chart = '/surgical-blades-guide';
export const revision = '2026-12-21';
export const longTailRevision = '2026-12-25';
export const longTailPaths = ['/china-surgical-blade-supplier','/surgical-blade-wholesale','/carbon-vs-stainless-steel-surgical-blades'];
const guides = [
  {
    path: '/scalpel-blades-10-vs-11-vs-15', image: profiles, size: 760,
    en: {
      headline: 'No. 10 vs. 11 vs. 15 Scalpel Blades',
      description: 'Compare the broad curve of No. 10, the point of No. 11 and the short curve of No. 15. Check handle fit and suffixes before ordering.',
      alt: 'Numbered scalpel blade profiles with No. 3 and No. 4 handles',
      caption: 'Illustrative profiles. Confirm the exact blade and handle combination with the manufacturer.',
      body: `<p class="article-lead">A request for a “small curved blade for a No. 3 handle” still leaves room for a costly mix-up. Both No. 10 and No. 15 have curved edges. Ask for the blade number on the packet or the reference on the purchasing list before placing a repeat order.</p>
<h2>Three profiles at a glance</h2>
<table class="compare"><thead><tr><th scope="col">Blade</th><th scope="col">Edge profile</th><th scope="col">What to check</th></tr></thead><tbody>
<tr><th scope="row">No. 10</th><td>Broad curve</td><td>Match the full outline to the approved drawing. A curved edge alone could also describe No. 15.</td></tr>
<tr><th scope="row"><a href="/product/surgical-blades-esmedico#blade-11">No. 11</a></th><td>Elongated triangle with a pointed tip</td><td>Look for the long straight cutting edge in the drawing. Keep the blade number separate from the handle number.</td></tr>
<tr><th scope="row"><a href="/product/surgical-blades-esmedico#blade-15">No. 15</a></th><td>Short curved edge</td><td>Check the final character on the packet. No. 15C has its own catalogue entry.</td></tr>
</tbody></table>
<h2>Does a No. 3 handle settle the question?</h2>
<p>These three profiles commonly share the No. 3 fitting. The fitting identifies the connection to the handle, while the blade number identifies the shape. Give the supplier the handle brand and model and request written confirmation for the exact combination. For a dimensional check, ask for a drawing with units and tolerances.</p>
<h2>How to read a mixed order</h2>
<p>Suppose your customer requests 20 boxes of No. 11 and 10 boxes of No. 15. Ask how many individual blades each box contains before confirming the total. If the request says “15/15C”, ask which reference is approved or whether the buyer needs separate quantities for both.</p>
<aside class="article-note"><h2>Sample order line</h2><p>No. 15 replacement blades, stainless steel, individual foil packs, [quantity] blades. Please confirm the fit with [handle model] and supply a drawing for approval. Quote No. 15C separately if requested.</p></aside>`
    },
    es: {
      headline: 'Hojas de bisturí n.º 10, 11 y 15',
      description: 'Compare la curva amplia de la n.º 10, la punta de la n.º 11 y el filo corto de la n.º 15. Revise el mango y los sufijos antes de comprar.',
      alt: 'Perfiles numerados de hojas de bisturí junto a los mangos n.º 3 y 4',
      caption: 'Perfiles ilustrativos. Confirme con el fabricante la combinación exacta de hoja y mango.',
      body: `<p class="article-lead">Un pedido de «hojas pequeñas de filo curvo para mango n.º 3» puede dar lugar a confusiones. Tanto la n.º 10 como la n.º 15 tienen un filo curvo. Antes de repetir un pedido, pida el número del sobre o la referencia de la lista de compra.</p>
<h2>Comparación de los tres perfiles</h2>
<table class="compare"><thead><tr><th scope="col">Hoja</th><th scope="col">Perfil</th><th scope="col">Qué revisar</th></tr></thead><tbody>
<tr><th scope="row">N.º 10</th><td>Curva amplia</td><td>Compare todo el contorno con el plano aprobado. La n.º 15 también tiene filo curvo.</td></tr>
<tr><th scope="row"><a href="/product/surgical-blades-esmedico#blade-11">N.º 11</a></th><td>Triángulo alargado con punta fina</td><td>Busque el filo recto y largo en el plano. Distinga el número de hoja del número de mango.</td></tr>
<tr><th scope="row"><a href="/product/surgical-blades-esmedico#blade-15">N.º 15</a></th><td>Filo curvo corto</td><td>Compruebe el último carácter del envase. La n.º 15C tiene su propia referencia.</td></tr>
</tbody></table>
<h2>¿Basta con indicar el mango n.º 3?</h2>
<p>Los tres perfiles suelen compartir el acoplamiento n.º 3. El acoplamiento identifica la unión con el mango y el número de hoja identifica la forma. Indique la marca y el modelo del mango y solicite confirmación por escrito para esa combinación. Para comprobar las medidas, pida un plano con unidades y tolerancias.</p>
<h2>Cómo interpretar un pedido mixto</h2>
<p>Si el cliente solicita 20 cajas de la n.º 11 y 10 de la n.º 15, compruebe las unidades de cada caja antes de calcular el total. Si figura «15/15C», pregunte cuál está aprobada o si necesita cantidades distintas de ambas.</p>
<aside class="article-note"><h2>Ejemplo de pedido</h2><p>Hojas de repuesto n.º 15, acero inoxidable, sobres individuales de aluminio, [cantidad] hojas. Confirmen la compatibilidad con [modelo de mango] y adjunten el plano para aprobación. Coticen la n.º 15C por separado si se solicita.</p></aside>`
    }
  },
  {
    path: '/surgical-blade-packaging-sterilization', image: pack, size: 742,
    en: {
      headline: 'Surgical Blade Packaging and Sterilization',
      description: 'Check the foil pack, box label, lot records and sterilization details for a surgical blade order. Convert carton quantities to individual blades.',
      alt: 'Blue and white surgical blade box marked 100 pcs',
      caption: 'Example box. Confirm the pack count for each order code.',
      body: `<p class="article-lead">“Ten cartons” tells a freight forwarder how many pieces to collect. To tell a buyer how many blades will arrive, you need two more figures. Ask for boxes per carton and blades per box for each order code.</p>
<h2>Read the packaging from the inside out</h2>
<ol><li><strong>Individual packet.</strong> Request a readable photo of both sides. Match the blade number and suffix to the order. Ask where the lot code and expiry date appear.</li>
<li><strong>Inner box.</strong> Verify the order code, material and piece count. Ask whether a single box contains one reference or an assortment.</li>
<li><strong>Shipping carton.</strong> Get the box count, gross weight and dimensions for the freight quote. Request a packing list that identifies any mixed cartons.</li></ol>
<aside class="article-note"><h2>Example calculation</h2><p>For an illustrative pack of 50 blades per box and 20 boxes per carton, 3 cartons contain 3 × 20 × 50 = 3,000 blades. Replace both pack counts with the supplier’s confirmed figures before accepting the quote.</p></aside>
<h2>How to verify the sterilization statement</h2>
<p>INNOKANG’s catalogue specifies individual aluminum foil packs and gamma sterilization. A foil pack by itself cannot establish the sterilization method. Ask for the current label and product specification for the exact order code. If your quality team requires a batch record, agree on the document and when it will be available before ordering.</p>
<h2>Before shipment</h2><p>Agree on the remaining shelf life at arrival and the storage conditions shown on the label. Ask for a lot breakdown if the shipment contains several batches. Resolve discrepancies between the order, label and batch documents with the supplier before release.</p>`
    },
    es: {
      headline: 'Envasado y esterilización de hojas de bisturí',
      description: 'Revise el sobre, la etiqueta, el lote y la esterilización de las hojas de bisturí. Calcule las unidades por caja y por bulto.',
      alt: 'Caja azul y blanca de hojas de bisturí con la indicación de 100 unidades',
      caption: 'Ejemplo de caja. Confirme las unidades por envase para cada referencia.',
      body: `<p class="article-lead">«Diez bultos» indica al transportista cuántos paquetes debe retirar. Para saber cuántas hojas recibirá el comprador, faltan dos datos. Pida el número de cajas por bulto y de hojas por caja para cada referencia.</p>
<h2>Del sobre al embalaje exterior</h2>
<ol><li><strong>Sobre individual.</strong> Solicite fotos legibles de ambas caras. Compare el número de hoja y el sufijo con el pedido. Pregunte dónde aparecen el lote y la fecha de vencimiento.</li>
<li><strong>Caja interior.</strong> Verifique la referencia, el material y las unidades. Confirme si todas las hojas son del mismo modelo o si la caja contiene un surtido.</li>
<li><strong>Embalaje de transporte.</strong> Pida el número de cajas, el peso bruto y las medidas para cotizar el flete. Solicite una lista de empaque que identifique los bultos mixtos.</li></ol>
<aside class="article-note"><h2>Ejemplo de cálculo</h2><p>Si cada caja contiene 50 hojas y cada bulto lleva 20 cajas, 3 bultos suman 3 × 20 × 50 = 3.000 hojas. Sustituya estas cifras ilustrativas por las cantidades confirmadas antes de aceptar la oferta.</p></aside>
<h2>Cómo verificar el método de esterilización</h2>
<p>El catálogo de INNOKANG indica sobres individuales de aluminio y esterilización por radiación gamma. El sobre por sí solo no acredita el método. Pida la etiqueta vigente y la ficha técnica del código exacto. Si el equipo de calidad exige un registro del lote, acuerde el documento y la fecha de entrega antes de comprar.</p>
<h2>Antes del envío</h2><p>Acuerde la vida útil restante a la llegada y compruebe las condiciones de almacenamiento de la etiqueta. Si hay varios lotes, pida un desglose. Resuelva con el proveedor cualquier diferencia entre el pedido, la etiqueta y los documentos antes del despacho.</p>`
    }
  },
  {
    path: '/carbon-vs-stainless-steel-surgical-blades', image: photo,
    en: {
      headline: 'Carbon Steel Surgical Blade Supplier: Carbon vs. Stainless Steel',
      description: 'Buying carbon steel surgical blades from a China supplier? Compare carbon and stainless steel, sterile packaging, order terms and material-specific quotes.',
      alt: 'Surgical blade beside its labeled foil packet',
      body: `<p class="article-lead">A No. 11 blade can appear twice on a price list, once in carbon steel and once in stainless steel. Start with the material specified on the customer’s approved product sheet. If the sheet allows either option, ask for two prices for the same quantity.</p>
<h2>What changes with the steel?</h2>
<p>Stainless steel generally resists corrosion better than carbon steel because of its chromium content. The exact grade and surface finish still matter. For background on alloy composition, see the <a href="https://worldstainless.org/about-stainless/properties/stainless-steel-standards/">worldstainless overview of steel grades</a>.</p>
<table class="compare"><thead><tr><th scope="col">Material</th><th scope="col">Question for the supplier</th></tr></thead><tbody>
<tr><th scope="row">Carbon steel</th><td>Which grade and surface treatment are specified? Can you send the handling and storage information for the sealed pack?</td></tr>
<tr><th scope="row">Stainless steel</th><td>Which grade is used for this blade number? Does its order code differ from the carbon steel version?</td></tr></tbody></table>
<h2>Can the material tell me which blade is sharper?</h2>
<p>The steel name alone cannot settle that question. If edge performance is part of your tender, request the test method, acceptance criteria and sample results for each reference. Compare results obtained by the same method.</p>
<h2>Carbon steel surgical blade supplier in China</h2>
<p>INNOKANG supplies sterilized carbon steel surgical blades and stainless steel alternatives for distributors. Request a separate quote for each blade number and material. The ordinary blade catalogue lists individual aluminum foil packs, gamma sterilization and a five-year shelf life under labeled conditions. The stated minimum order is 100 boxes and the lead time is 15–40 days; confirm available references and order terms.</p>
<p>See <a href="/product/surgical-blades-esmedico">surgical blade specifications and quotation</a>. For beauty supply buyers, the <a href="/product/10r-dermaplaning-blades">10R dermaplaning blade</a> is listed separately in carbon steel or stainless steel, 100 individually sterile-packed blades per box.</p>
<h2>Ask for comparable prices</h2>
<p>Keep the profile, handle fitting, pack count, sterilization specification, currency and delivery terms the same. Divide each line total by the number of individual blades and list freight separately. A lower price per box may simply reflect a smaller pack.</p>
<aside class="article-note"><h2>Two-line quote request</h2><p>Line A — No. 11, carbon steel, [quantity] blades.<br>Line B — No. 11, stainless steel, same quantity and pack.<br>Please confirm available grades, order codes, minimum quantities and dispatch dates for both options.</p></aside>`
    },
    es: {
      headline: 'Proveedor de hojas de bisturí de acero al carbono: comparación con acero inoxidable',
      description: 'Compare hojas de bisturí de acero al carbono e inoxidable, envases estériles, condiciones de compra y cotizaciones por material desde China.',
      alt: 'Hoja de bisturí junto a su sobre de aluminio etiquetado',
      body: `<p class="article-lead">Una hoja n.º 11 puede figurar dos veces en la lista de precios, en acero al carbono y en acero inoxidable. Revise primero el material indicado en la ficha aprobada por su cliente. Si acepta ambos, solicite dos precios para la misma cantidad.</p>
<h2>¿Qué cambia con el acero?</h2>
<p>En general, el acero inoxidable resiste mejor la corrosión que el acero al carbono gracias a su contenido de cromo. También influyen el grado y el acabado superficial. Consulte la <a href="https://worldstainless.org/about-stainless/properties/stainless-steel-standards/">guía de worldstainless sobre los grados del acero</a>.</p>
<table class="compare"><thead><tr><th scope="col">Material</th><th scope="col">Pregunta para el proveedor</th></tr></thead><tbody>
<tr><th scope="row">Acero al carbono</th><td>¿Qué grado y tratamiento superficial se especifican? ¿Puede enviar las condiciones de manipulación y almacenamiento del envase cerrado?</td></tr>
<tr><th scope="row">Acero inoxidable</th><td>¿Qué grado se utiliza para este número de hoja? ¿Cambia el código respecto a la versión de acero al carbono?</td></tr></tbody></table>
<h2>¿El material indica qué hoja tiene mejor filo?</h2>
<p>El nombre del acero por sí solo no permite saberlo. Si el rendimiento del filo forma parte de la licitación, solicite el método de ensayo, los criterios de aceptación y los resultados de cada referencia. Compare resultados obtenidos con el mismo método.</p>
<h2>Proveedor de hojas de bisturí de acero al carbono en China</h2>
<p>INNOKANG suministra hojas estériles de acero al carbono y alternativas de acero inoxidable. Solicite cotizaciones separadas por número y material. El catálogo convencional indica sobres individuales de aluminio, esterilización gamma y vida útil de cinco años según la etiqueta. Pedido mínimo de 100 cajas y plazo de 15–40 días; confirmar referencias y condiciones.</p>
<p>Consulte <a href="/product/surgical-blades-esmedico">especificaciones y cotización de hojas</a>. Para el canal de belleza, la <a href="/product/10r-dermaplaning-blades">hoja 10R para dermaplaning</a> figura por separado en ambos materiales, 100 hojas en envases estériles individuales por caja.</p>
<h2>Cómo pedir precios comparables</h2>
<p>Mantenga iguales el perfil, el acoplamiento, las unidades por caja, la esterilización, la moneda y las condiciones de entrega. Divida el total de cada partida por el número de hojas y desglose el flete. Una caja más económica puede contener menos unidades.</p>
<aside class="article-note"><h2>Solicitud en dos partidas</h2><p>A — N.º 11, acero al carbono, [cantidad] hojas.<br>B — N.º 11, acero inoxidable, misma cantidad y envase.<br>Confirmen los grados disponibles, códigos, cantidades mínimas y fechas de despacho de ambas opciones.</p></aside>`
    }
  },
  {
    path: '/how-to-choose-a-surgical-blade-supplier', image: sample, size: 666,
    en: {
      headline: 'How to Choose a Surgical Blade Supplier',
      description: 'Use a sample order, a quote comparison and a document checklist to evaluate surgical blade suppliers for wholesale and repeat orders.',
      alt: 'Single surgical blade beside a green and white foil packet',
      caption: 'Compare the sample and its packet with the specification in the supplier’s quote.',
      body: `<p class="article-lead">Two suppliers quote the same price per blade. One accepts a mixed order of No. 11 and No. 15, while the other applies a minimum to each reference. The difference can determine how much inventory a distributor has to carry.</p>
<h2>1. Test the minimum order with your actual mix</h2>
<p>Imagine you need 800 No. 11 blades and 200 No. 15 blades. A combined minimum of 1,000 pieces would cover the order if the supplier accepts that split. A minimum of 1,000 per reference would require 2,000 pieces. These figures illustrate the calculation. Ask each supplier for its terms, including any full-box rounding.</p>
<h2>2. Match the sample to the offer</h2>
<p>Record the sample’s order code, steel type, handle fitting and pack label alongside the quotation. Ask who manufactures the blade and who issues the invoice. Have your quality team check the current product sheet and the documents required for your destination market. If the label and quotation use different codes, request a written cross-reference.</p>
<h2>3. Compare the delivery commitment</h2>
<table class="compare"><thead><tr><th scope="col">Quote item</th><th scope="col">Follow-up question</th></tr></thead><tbody>
<tr><th scope="row">Lead time</th><td>When does the clock start? Does the quoted time end at dispatch or arrival?</td></tr>
<tr><th scope="row">Delivered cost</th><td>Which freight charges, duties and local fees are included in the price to the named destination?</td></tr>
<tr><th scope="row">Repeat orders</th><td>Will you notify us before changing the manufacturing site, material, code or pack count?</td></tr>
</tbody></table>
<h2>4. Keep an approval record</h2>
<p>Save the accepted sample code, dated quote, agreed label and inspection criteria together. Record who will handle a complaint and which lot details they need. Use the same record when the next shipment arrives or when another supplier proposes a substitute.</p>`
    },
    es: {
      headline: 'Cómo elegir un proveedor de hojas de bisturí',
      description: 'Evalúe proveedores de hojas de bisturí con un pedido de ejemplo. Compare mínimos, muestras, documentación y plazos de entrega.',
      alt: 'Hoja de bisturí junto a un sobre individual verde y blanco',
      caption: 'Compare la muestra y el sobre con la ficha técnica de la oferta del proveedor.',
      body: `<p class="article-lead">Dos proveedores ofrecen el mismo precio por hoja. Uno acepta combinar las n.º 11 y 15, mientras que el otro aplica un mínimo a cada referencia. Esa diferencia puede cambiar el inventario que debe financiar el distribuidor.</p>
<h2>1. Calcule el mínimo con las cantidades que necesita</h2>
<p>Suponga que necesita 800 hojas n.º 11 y 200 n.º 15. Un mínimo conjunto de 1.000 unidades cubriría el pedido si se acepta esa combinación. Un mínimo de 1.000 por referencia obligaría a comprar 2.000 unidades. Las cifras son ilustrativas. Consulte las condiciones de cada proveedor y si exige cajas completas.</p>
<h2>2. Compare la muestra con la oferta</h2>
<p>Anote el código de la muestra, el acero, el acoplamiento del mango y la etiqueta junto a la cotización. Pregunte quién fabrica la hoja y quién emite la factura. Pida al equipo de calidad que revise la ficha vigente y los documentos exigidos en destino. Si los códigos de la etiqueta y la oferta difieren, solicite una equivalencia por escrito.</p>
<h2>3. Compare las condiciones de entrega</h2>
<table class="compare"><thead><tr><th scope="col">Concepto</th><th scope="col">Pregunta de seguimiento</th></tr></thead><tbody>
<tr><th scope="row">Plazo</th><td>¿Desde cuándo se cuenta? ¿Termina con el despacho o con la llegada?</td></tr>
<tr><th scope="row">Costo en destino</th><td>¿Qué fletes, aranceles y gastos locales incluye el precio hasta el lugar acordado?</td></tr>
<tr><th scope="row">Reposición</th><td>¿Avisarán antes de cambiar la planta, el material, el código o las unidades por caja?</td></tr>
</tbody></table>
<h2>4. Conserve un registro de aprobación</h2>
<p>Archive juntos el código de la muestra aceptada, la cotización fechada, la etiqueta y los criterios de inspección acordados. Anote quién atenderá los reclamos y qué datos del lote necesita. Consulte el registro al recibir otro envío o al evaluar un sustituto.</p>`
    }
  }
  ,
  {
    path: '/china-surgical-blade-supplier', image: sample, size: 760,
    en: {
      headline: 'How to Choose a China Surgical Blade Manufacturer or Supplier',
      description: 'Compare a China surgical blade manufacturer with an export supplier. Check quality documents, samples, traceability, bulk order terms and sterile blade specifications.',
      alt: 'Surgical blade supplier sample and sterile blade packaging',
      caption: 'Product presentation shown for sourcing reference. Confirm each specification against the current product documents.',
      body: `<p class="article-lead">When sourcing surgical blades from China, importers should compare more than the unit price. The blade reference, steel option, sterilization status, pack presentation and destination-market documentation all need to match the purchasing specification.</p>
<h2>Manufacturer or export supplier: what is the difference?</h2>
<p>A China surgical blade manufacturer produces blades and is responsible for the applicable production records and product specifications. An export supplier coordinates the sale, quotation, shipping and access to model-specific product documents. INNOKANG is a Qingdao-based medical products trading company and export supplier that coordinates purchasing and confirms manufacturer information for the selected reference.</p>
<table class="compare"><thead><tr><th>Check</th><th>What to verify before approval</th></tr></thead><tbody><tr><th scope="row">Production identity</th><td>Legal manufacturer and manufacturing location on the product documentation.</td></tr><tr><th scope="row">Quality and traceability</th><td>Current model specifications, relevant ISO/CE/FDA-related documents, lot and sterilization information.</td></tr><tr><th scope="row">Commercial responsibility</th><td>Identify the quotation issuer, shipping terms, samples, complaint process and product change notification.</td></tr></tbody></table>
<p>For an RFQ, send the approved blade reference and destination market. Ask the export supplier to confirm the legal manufacturer and provide applicable documents for the exact product. A regulatory listing is not proof of FDA approval.</p>
<h2>Confirmed INNOKANG supply range</h2>
<p>INNOKANG is an export supplier offering sterilized surgical blades in carbon steel and stainless steel. The currently confirmed blade numbers are 10, 10R, 11, 12, 15, 20, 21, 22, 23 and 24. Availability, packaging details and handle compatibility should be confirmed for each exact reference in the quotation.</p>
<h2>What to include in a sourcing enquiry</h2>
<ul><li>Blade number, including the exact suffix such as 10R.</li><li>Preferred material: carbon steel or stainless steel.</li><li>Required sterilization status and the supporting product documents.</li><li>Quantity by blade number and requested pack configuration.</li><li>Destination country and any applicable import-document requirements.</li></ul>
<h2>Check packaging and traceability</h2>
<p>Ask for current photos of the individual pack and outer carton, the number of blades per box, lot identification and the applicable sterilization documentation. Compare the label details with the quotation and product specification before approving an order.</p>
<h2>Confirm handle compatibility</h2>
<p>Do not assume every blade number fits every handle. Share the handle reference or approved drawing and request written confirmation for the exact blade model before placing an order.</p>
<h2>Request a quotation from China</h2>
<p>Send INNOKANG your blade-number mix, steel preference, quantity by reference and destination market. The sales team can then confirm the applicable product configuration and quote details.</p>`
    },
    es: {
      headline: 'Cómo elegir un fabricante o proveedor de hojas de bisturí en China',
      description: 'Compare fabricantes y proveedores de exportación en China: documentos, muestras, trazabilidad, términos de compra y especificación de hojas estériles.',
      alt: 'Muestra de proveedor de hojas de bisturí y envase estéril',
      caption: 'Presentación del producto como referencia de compra. Confirme cada especificación con la documentación vigente.',
      body: `<p class="article-lead">Al comprar hojas de bisturí en China, los importadores deben comparar más que el precio unitario. La referencia, el tipo de acero, la esterilización, el envase y los documentos para el mercado de destino deben coincidir con la especificación de compra.</p>
<h2>Fabricante o proveedor de exportación: ¿cuál es la diferencia?</h2>
<p>El fabricante produce las hojas y es responsable de la documentación de producción y especificaciones aplicables. El proveedor de exportación coordina cotización, venta, envío y acceso a documentación por modelo. INNOKANG es una empresa comercial exportadora de productos médicos en Qingdao que coordina las compras y confirma la información del fabricante de la referencia seleccionada.</p>
<table class="compare"><thead><tr><th>Control</th><th>Comprobar antes de aprobar</th></tr></thead><tbody><tr><th scope="row">Identidad de producción</th><td>Fabricante legal y lugar de producción en los documentos.</td></tr><tr><th scope="row">Calidad y trazabilidad</th><td>Ficha vigente, documentos ISO/CE/FDA pertinentes, lote y esterilización.</td></tr><tr><th scope="row">Responsabilidad comercial</th><td>Emisor de cotización, envío, muestras, reclamaciones y cambios de producto.</td></tr></tbody></table>
<p>Envíe la referencia aprobada y el destino. Solicite al exportador confirmación del fabricante legal y documentos aplicables. El listado de FDA no equivale a aprobación.</p>
<h2>Gama confirmada de INNOKANG</h2>
<p>INNOKANG es un proveedor de exportación de hojas de bisturí esterilizadas en acero al carbono e inoxidable. Los números confirmados son 10, 10R, 11, 12, 15, 20, 21, 22, 23 y 24. Confirme en la cotización la disponibilidad, el embalaje y la compatibilidad con el mango de cada referencia.</p>
<h2>Datos para solicitar una cotización</h2>
<ul><li>Número exacto de hoja, incluido el sufijo como 10R.</li><li>Material: acero al carbono o inoxidable.</li><li>Estado de esterilización y documentos del producto.</li><li>Cantidad por referencia y presentación solicitada.</li><li>País de destino y documentos de importación aplicables.</li></ul>
<h2>Revise el envase y la trazabilidad</h2>
<p>Solicite fotos actuales del envase individual y de la caja exterior, unidades por caja, identificación del lote y documentación de esterilización aplicable. Compare la etiqueta con la cotización y la ficha del producto.</p>
<h2>Confirme la compatibilidad del mango</h2>
<p>No suponga que todos los números de hoja son compatibles con todos los mangos. Envíe la referencia del mango o el plano aprobado y solicite confirmación por escrito.</p>
<h2>Solicite una cotización</h2>
<p>Envíe a INNOKANG los números de hoja, el material, la cantidad por referencia y el país de destino para confirmar la configuración y los detalles de la oferta.</p>`
    }
  },
  {
    path: '/surgical-blade-wholesale', image: pack, size: 760,
    en: {
      headline: 'Wholesale Surgical Blades from China: Bulk Buying Guide',
      description: 'Source wholesale surgical blades from China: sterile carbon or stainless steel, 100-box MOQ, 15–40 day lead time and an RFQ checklist for distributors.',
      alt: 'Sterile surgical blade boxes and individual foil packs',
      caption: 'Packaging illustration. Confirm the exact pack count and label for the quoted reference.',
      body: `<p class="article-lead">A useful wholesale enquiry makes it easy to quote each surgical blade reference accurately. Separate the requested blade numbers, material, quantity and destination instead of sending one combined estimate.</p>
<h2>Wholesale range</h2>
<p>INNOKANG currently confirms supply of sterilized carbon steel and stainless steel blades in numbers 10, 10R, 11, 12, 15, 20, 21, 22, 23 and 24. Confirm the selected material and current availability for each reference before order confirmation.</p>
<h2>Wholesale order terms from INNOKANG</h2>
<table class="compare"><tbody><tr><th scope="row">Minimum order</th><td>100 boxes; confirm the permitted mix of sizes and materials.</td></tr><tr><th scope="row">Lead time</th><td>15–40 days; confirm against order quantity and references.</td></tr><tr><th scope="row">Sterilization and shelf life</th><td>Gamma sterilization; 5 years in intact packaging under labeled storage conditions.</td></tr><tr><th scope="row">Export packaging</th><td>Individual foil packs; confirm blades per box, cartons, dimensions and gross weight.</td></tr></tbody></table>
<p>Order terms apply to the listed ordinary surgical blades. For 10R, see the <a href="/product/10r-dermaplaning-blades">10R dermaplaning blades wholesale</a> product listing for its separate packaging and material options.</p>
<h2>How to prepare a bulk order</h2>
<table class="compare"><thead><tr><th>Order field</th><th>What to provide</th></tr></thead><tbody>
<tr><th>Blade reference</th><td>One exact number per line, including suffixes such as 10R.</td></tr>
<tr><th>Material</th><td>Carbon steel or stainless steel for each reference.</td></tr>
<tr><th>Quantity</th><td>Units or boxes required for each blade number.</td></tr>
<tr><th>Packaging</th><td>Requested individual pack and outer-carton details; confirm actual configuration.</td></tr>
<tr><th>Destination</th><td>Country, delivery city and any documentation needed for import review.</td></tr>
</tbody></table>
<h2>Documents and quality checks</h2>
<p>Before placing a purchase order, request the current specification, label artwork or pack photo, lot traceability information and applicable sterilization records. Regulatory requirements differ by destination, so confirm which documents are available and which are required by the importing authority.</p>
<h2>Request wholesale pricing</h2>
<p>Use the product enquiry form or WhatsApp and include your blade-number mix, material, quantity per reference and destination country. Ask INNOKANG to confirm MOQ, units per box, carton packing, lead time and shipping terms in the quotation. These commercial details are confirmed per order rather than assumed on this page.</p>`
    },
    es: {
      headline: 'Hojas de bisturí al por mayor desde China: guía de compra',
      description: 'Compra mayorista desde China de hojas estériles de acero al carbono o inoxidable; pedido mínimo de 100 cajas, plazo de 15–40 días y lista de cotización.',
      alt: 'Cajas de hojas de bisturí estériles y sobres individuales',
      caption: 'Imagen de embalaje ilustrativa. Confirme las unidades y la etiqueta de la referencia cotizada.',
      body: `<p class="article-lead">Una solicitud de compra al por mayor debe identificar cada referencia, el material, la cantidad y el destino. Separe los números de hoja para que la cotización sea precisa.</p>
<h2>Gama al por mayor</h2>
<p>INNOKANG confirma actualmente el suministro de hojas esterilizadas de acero al carbono e inoxidable en los números 10, 10R, 11, 12, 15, 20, 21, 22, 23 y 24. Confirme el material y la disponibilidad de cada referencia antes de cerrar el pedido.</p>
<h2>Condiciones de compra al por mayor de INNOKANG</h2>
<table class="compare"><tbody><tr><th scope="row">Pedido mínimo</th><td>100 cajas; confirmar combinación de tamaños y materiales.</td></tr><tr><th scope="row">Plazo</th><td>15–40 días; confirmar según cantidad y referencias.</td></tr><tr><th scope="row">Esterilización y vida útil</th><td>Radiación gamma; 5 años con envase intacto y según condiciones de la etiqueta.</td></tr><tr><th scope="row">Embalaje</th><td>Sobres de aluminio individuales; confirmar unidades, bultos, dimensiones y peso.</td></tr></tbody></table>
<p>Condiciones de las hojas quirúrgicas convencionales. Para 10R, consulte <a href="/product/10r-dermaplaning-blades">hojas 10R al por mayor</a> y sus opciones específicas de envase y material.</p>
<h2>Datos para preparar el pedido</h2>
<table class="compare"><thead><tr><th>Campo</th><th>Información necesaria</th></tr></thead><tbody>
<tr><th>Referencia</th><td>Un número exacto por línea, incluidos sufijos como 10R.</td></tr>
<tr><th>Material</th><td>Acero al carbono o inoxidable para cada referencia.</td></tr>
<tr><th>Cantidad</th><td>Unidades o cajas por número de hoja.</td></tr>
<tr><th>Embalaje</th><td>Envase individual y detalles de la caja exterior; confirme la presentación real.</td></tr>
<tr><th>Destino</th><td>País, ciudad de entrega y documentos necesarios para revisar la importación.</td></tr>
</tbody></table>
<h2>Documentación y controles</h2>
<p>Antes de emitir el pedido, solicite la ficha vigente, la etiqueta o foto del envase, la trazabilidad del lote y los registros de esterilización aplicables. Los requisitos regulatorios dependen del destino; confirme los documentos disponibles y los exigidos por la autoridad importadora.</p>
<h2>Solicite precios al por mayor</h2>
<p>Incluya la combinación de números, material, cantidad por referencia y país de destino. Solicite confirmación de MOQ, unidades por caja, embalaje, plazo y condiciones de envío en la cotización.</p>`
    }
  }
];

export const guidePaths = guides.map(g => g.path);
export function bladePosts(origin, es) {
  return guides.map(g => {
    const {headline, description} = es ? g.es : g.en;
    return {'@type':'BlogPosting', headline, description, datePublished:revision, ...(longTailPaths.includes(g.path) ? {dateModified:longTailRevision} : {}),
      url:origin + (es ? '/es' : '') + g.path, image:origin + g.image};
  });
}
export function bladeCards(es) {
  return guides.map(g => {
    const {headline, description, alt} = es ? g.es : g.en;
    const url = (es ? '/es' : '') + g.path;
    return `<article class="card blog-post-card" data-blog-published="true" data-published-date="${revision}">
<a href="${url}"><img class="blog-card-image" src="${g.image}" alt="${alt}" style="object-fit:contain;background:white"></a>
<div class="card-body"><span class="pill">${es?'Guía de compra':'Buying Guide'}</span><time class="blog-date" datetime="${revision}">${revision}</time>
<h3>${headline}</h3><p>${description}</p><a class="btn" href="${url}">${es?'Leer la guía':'Read the Guide'}</a></div></article>`;
  }).join('');
}
export function bladeReading(es, omit = '') {
  const prefix = es ? '/es' : '';
  return `<section class="blade-reading"><h2>${es?'Guías para comprar hojas de bisturí':'Surgical blade buying guides'}</h2><ul>` +
    guides.filter(g => g.path !== omit).map(g => `<li><a href="${prefix + g.path}">${(es ? g.es : g.en).headline}</a></li>`).join('') + '</ul></section>';
}
export function bladeArticle(path, es) {
  const g = guides.find(item => item.path === path);
  const {headline, description, body, alt, caption} = es ? g.es : g.en;
  const figure = caption ? `<figure><a href="${g.image}"><img src="${g.image}" width="${g.size}" height="${g.size}" alt="${alt}" style="max-width:${g.image === profiles ? 620 : 420}px"></a><figcaption>${caption}</figcaption></figure>` : '';
  const content = figure ? body.replace('</p>', '</p>' + figure) : body;
  const prefix = es ? '/es' : '';
  return `<section class="page-hero"><div class="wrap">
<div class="breadcrumbs"><a href="${prefix}/">${es?'Inicio':'Home'}</a> / <a href="${prefix}/blog">Blog</a> / ${es?'Hojas de bisturí':'Scalpel blades'}</div>
<div class="eyebrow">${es?'Guía para distribuidores':'Distributor buying guide'}</div>
<h1>${headline}</h1><p>${description}</p></div></section>
<article class="article-wrap"><div class="article-meta">INNOKANG &nbsp;·&nbsp; <time datetime="${revision}">${es?'21 de diciembre de 2026':'December 21, 2026'}</time>${longTailPaths.includes(path)?(es?' · Actualizado: ':' · Updated: ')+'<time datetime="'+longTailRevision+'">'+longTailRevision+'</time>':''}</div>
${es ? content.replaceAll('href="/product/', 'href="/es/product/') : content}
<section class="catalog-links"><h2>${es?'Referencias y especificaciones':'Blade numbers and specifications'}</h2>
<ul><li><a href="${prefix + chart}">${es?'Tabla de tamaños y perfiles':'Surgical blade size chart'}</a></li>
<li><a href="${prefix + blade}">${es?'Hojas quirúrgicas al por mayor desde China':'Wholesale surgical blades from China'}</a></li><li><a href="${prefix + '/product/10r-dermaplaning-blades'}">${es?'Hojas 10R para dermaplaning al por mayor':'10R Dermaplaning Blades Wholesale'}</a></li>
<li><a href="${prefix + blade}#blade-11">${es?'Hoja de bisturí n.º 11':'No. 11 scalpel blade'}</a> · <a href="${prefix + blade}#blade-15">${es?'Hoja de bisturí n.º 15':'No. 15 scalpel blade'}</a></li></ul></section>
<div class="article-cta"><h2>${es?'¿Necesita una cotización para su pedido?':'Need a quote for a mixed order?'}</h2>
<p>${es?'Indique la cantidad de cada referencia, el acero y el país de destino.':'Include the number of blades per reference, steel preference and destination country.'}</p>
<a class="btn" href="${prefix + blade}#request-now">${es?'Cotizar hojas de bisturí':'Request a surgical blade quote'}</a></div>
${bladeReading(es, path)}<p><a href="${prefix}/blog">← ${es?'Volver al blog':'Back to Blog'}</a></p></article>`;
}
