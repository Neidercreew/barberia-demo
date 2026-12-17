/* Filo Insumos · panel de compras e inventario (demo)
   Todo corre en el navegador con datos de ejemplo: no se contacta a ningún
   proveedor, no se envía ningún correo y no se cobra nada. El estado se
   guarda en localStorage para que la demo recuerde lo que hiciste. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAY = 864e5, HR = 36e5, MIN = 6e4;

/* ---------- datos de ejemplo ---------- */
const SUP = [
  {id:'bw', n:'BarberWorld', lg:'BW', c:'#1f8a5b', kind:'cart', eta:2,
    es:{lead:'Bogotá · entrega en 1 a 3 días hábiles', terms:'Mayorista sin pedido mínimo', note:'Su tienda en línea funciona con Shopify, así que el pedido abre su checkout con estos productos ya en el carrito y pagas allá. Ojo: ese carrito muestra precio al detal; el precio mayorista se pide por WhatsApp.'},
    en:{lead:'Bogotá · delivery in 1 to 3 business days', terms:'Wholesale, no minimum order', note:'Their online store runs on Shopify, so the order opens their checkout with these items already in the cart and you pay there. Note: that cart shows retail prices; wholesale prices are requested by WhatsApp.'}},
  {id:'pb', n:'Para Barberos', lg:'PB', c:'#b5651d', kind:'mail', eta:2,
    es:{lead:'Bogotá, centro · domicilio gratis en el centro, según su sitio', terms:'Cuenta mayorista con registro · pago contra entrega', note:'Tiene cuenta mayorista. El pedido sale como orden de compra lista para enviar por correo, y se paga contra entrega.'},
    en:{lead:'Bogotá, downtown · free delivery downtown, per their site', terms:'Wholesale account with sign-up · pay on delivery', note:'They have a wholesale account. The order goes out as a purchase order ready to email, paid on delivery.'}},
  {id:'da', n:'Distribuidora Andina', lg:'DA', c:'#5b4bd6', kind:'mail', eta:2, fict:true, minOrder:300000,
    es:{lead:'Bogotá · entrega en 2 días', terms:'Crédito a 30 días · pedido mínimo $300.000', note:'Recibe la orden de compra por correo y factura a 30 días.'},
    en:{lead:'Bogotá · delivery in 2 days', terms:'30-day credit · $300,000 minimum order', note:'Takes the purchase order by email and invoices at 30 days.'}},
  {id:'is', n:'Importadora del Sur', lg:'IS', c:'#a33a5a', kind:'mail', eta:5, fict:true,
    es:{lead:'Cali · envío nacional en 4 a 5 días', terms:'De contado · 5% de descuento desde $1.000.000', note:'Recibe la orden de compra por correo. Conviene para lo que rota poco y se compra por volumen.'},
    en:{lead:'Cali · national shipping in 4 to 5 days', terms:'Cash · 5% off from $1,000,000', note:'Takes the purchase order by email. Good for slow movers bought in volume.'}}
];
const PROD = [
  {id:'maq', sup:'bw', cat:'maq', v:44010, cost:185000, price:249000, stock:4, min:3, es:'Máquina de corte inalámbrica', en:'Cordless hair clipper'},
  {id:'trim', sup:'bw', cat:'maq', v:44011, cost:120000, price:169000, stock:2, min:3, es:'Patillera inalámbrica', en:'Cordless trimmer'},
  {id:'cera', sup:'bw', cat:'cui', v:44012, cost:9500, price:18000, stock:5, min:12, es:'Cera mate para peinar 150 g', en:'Matte styling wax 150 g'},
  {id:'polvo', sup:'bw', cat:'cui', v:44013, cost:7000, price:15000, stock:14, min:10, es:'Polvo texturizador 20 g', en:'Texturizing powder 20 g'},
  {id:'cuch', sup:'pb', cat:'cuch', cost:18000, price:28000, stock:22, min:15, es:'Cuchillas de afeitar, caja x100', en:'Razor blades, box of 100'},
  {id:'nav', sup:'pb', cat:'cuch', cost:22000, price:38000, stock:9, min:5, es:'Navaja barbera de acero', en:'Steel barber razor'},
  {id:'cuello', sup:'pb', cat:'des', cost:11000, price:19000, stock:0, min:10, es:'Cuello desechable, 5 rollos', en:'Neck strips, 5 rolls'},
  {id:'aceite', sup:'da', cat:'cui', cost:8500, price:19000, stock:3, min:8, es:'Aceite para barba 30 ml', en:'Beard oil 30 ml'},
  {id:'gel', sup:'da', cat:'cui', cost:16000, price:27000, stock:11, min:6, es:'Gel de afeitar transparente 1 L', en:'Clear shaving gel 1 L'},
  {id:'alc', sup:'da', cat:'des', cost:7500, price:13000, stock:8, min:8, es:'Alcohol antiséptico 1 L', en:'Antiseptic alcohol 1 L'},
  {id:'capa', sup:'is', cat:'acc', cost:14000, price:26000, stock:18, min:6, es:'Capa de corte impermeable', en:'Waterproof cutting cape'},
  {id:'talco', sup:'is', cat:'des', cost:6500, price:12000, stock:25, min:10, es:'Talco para barbería 400 g', en:'Barber talc 400 g'},
  {id:'atom', sup:'is', cat:'acc', cost:5000, price:11000, stock:30, min:8, es:'Atomizador de agua', en:'Water spray bottle'}
];
const ICON = {
  maq:'<path d="M8 3h8l1 6H7zM7 9h10v4a5 5 0 0 1-10 0zM10 18v3h4v-3"/>',
  cuch:'<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M8 12h8M6 10v4M18 10v4"/>',
  cui:'<path d="M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z"/><path d="M7 12h10"/>',
  des:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><circle cx="12" cy="7" r="1.2"/>',
  acc:'<path d="M4 9h16v3H4zM6 12v6M9 12v6M12 12v6M15 12v6M18 12v6"/>'
};
const PAYS = ['cash', 'nequi', 'davi', 'card'];
const WPAYS = ['nequi', 'pse', 'card', 'davi'];
const CUST = ['Jhon P.', 'Marcela R.', 'Andrés G.', 'Barbería del barrio', 'Kelly M.', 'Duván C.', 'Sara L.'];

/* ---------- textos ---------- */
const EN = {panel:'Private panel',tour:'Walkthrough',tResumen:'Overview',tCompras:'Purchasing',tInv:'Inventory',tVenta:'In-shop sales',tOnline:'Online store',
  sumSub:'One stock count for the online store, the shop counter and supplier orders.',chartT:'Sales, last 7 days',local:'Shop',online:'Online',alertT:'To restock',suggest:'Build suggested orders',
  actT:'Recent activity',actSub:'Every item in and out is logged',cTitle:'Supplier purchasing',cSub:'Pick a supplier, build the order at cost price and send it. When the goods arrive, mark them received and the stock goes up on its own.',
  supT:'Suppliers',poT:'Purchase order',subtotal:'Subtotal at cost',clear:'Clear',ordT:'Orders',iTitle:'Inventory',iSub:'The same stock for the online store and the shop. Change a price and the margin updates instantly.',
  kardexT:'Stock ledger: in and out',kardexSub:'So you always know why the stock changed',pTitle:'Shop counter sale',pSub:'Tap products to log a sale at the counter. Stock goes down in the same inventory as the online store.',
  cartT:'Current sale',total:'Total',charge:'Log sale',todayLocal:'Shop sales today',oTitle:'Online store',oSub:'This is how customers see the store. When something sells out in the shop, it shows as sold out here, with nothing for you to do.',
  webOrders:'Online orders',live:'Simulate live orders',wompiNote:'On the real site payments are collected with Wompi (card, PSE, Nequi and more). Here everything is simulated: nothing is charged.',
  demo:'Fictional demo business. Sample products, costs and prices. BarberWorld and Para Barberos are real distributors used as supplier examples: nobody is contacted and no payment is made.',
  shProb:'The problem',shSol:'How the panel solves it',prev:'Back',next:'Next'};
const T = {
  es:{search:'Buscar producto',total:'Total',greet:['Buenas noches','Buenos días','Buenas tardes','Buenas noches'],hlLow:n => `${n} ${n === 1 ? 'producto por reponer' : 'productos por reponer'}`,hlArr:n => ` y ${n === 1 ? 'un pedido llega hoy' : n + ' pedidos llegan hoy'}`,hlOk:'Todo el inventario está al día',
    kSales:'Ventas de hoy',kSalesS:(n, l, o) => `${n} ventas · local ${l} · online ${o}`,kProfit:'Ganancia bruta de hoy',kProfitS:p => `margen promedio ${p}%`,kStock:'Valor del inventario',kStockS:v => `a precio de venta ${v}`,kLow:'Por reponer',kLowS:n => n ? `${n} ${n === 1 ? 'agotado' : 'agotados'}` : 'nada agotado',
    kSku:'Productos',kSkuS:n => `${n} unidades en total`,kMargin:'Margen promedio',kMarginS:'sobre precio de venta',
    left:(s, m) => `Quedan ${s} · mínimo ${m}`,outOf:'Agotado',incoming:n => `${n} en camino`,restock:'Reponer',allOk:'Nada por reponer. Todos los productos están sobre su mínimo.',
    mIn:'Entrada',mLocal:'Venta en local',mOnline:'Venta online',soldOut:'se agotó',now:'ahora',ago:(n, u) => `hace ${n} ${u}`,min:'min',h:'h',d:n => n === 1 ? 'día' : 'días',noMoves:'Todavía no hay movimientos.',
    sugT:n => `${n} ${n === 1 ? 'producto está' : 'productos están'} bajo el mínimo`,sugP:n => `El panel arma un pedido por proveedor (${n}) con lo que falta, y descuenta lo que ya viene en camino.`,sugBtn:'Armar pedidos sugeridos',sugDone:n => `Listo: ${n} ${n === 1 ? 'pedido sugerido' : 'pedidos sugeridos'}. Revisa cada proveedor y envíalo.`,
    real:'Distribuidor real · ejemplo',fict:'Ficticio',needN:n => `${n} ${n === 1 ? 'producto por reponer' : 'productos por reponer'}`,draftN:n => `Borrador: ${n} ${n === 1 ? 'producto' : 'productos'}`,
    mCart:'Abre su checkout',mMail:'Orden de compra por correo',costU:c => `costo ${c}`,stockU:(s, m) => `stock ${s} · mín. ${m}`,sugQ:q => `sugerido ${q}`,
    poEmpty:'Toca + en los productos para armar el pedido.',units:n => `${n} ${n === 1 ? 'unidad' : 'unidades'}`,margin:'margen',minWarn:(m, f) => `El pedido mínimo de este proveedor es ${m}. Faltan ${f}.`,
    sendCart:'Abrir su checkout',sendMail:'Ver orden de compra',
    ordN:n => `${n} ${n === 1 ? 'pedido' : 'pedidos'}`,stSent:'Enviado',stTransit:'En camino',stRecv:'Recibido',stPart:'Recibido incompleto',
    eta:d => d <= 0 ? 'llega hoy' : d === 1 ? 'llega mañana' : `llega en ${d} días`,late:'atrasado',sentAgo:a => `enviado ${a}`,recvAgo:a => `recibido ${a}`,shortN:n => `faltaron ${n}`,
    markRecv:'Marcar recibido',recvRest:'Recibir faltante',viewPo:'Ver orden',
    cartM:'Pedido a ',step1:'Armando el carrito con tus productos',step2:'Abriendo el checkout de ',step3:'Pagas en su tienda, con tu cuenta',
    simUrl:'Así se arma el enlace al carrito (simulado, no abre nada):',theirCart:'Su checkout',retail:'Precio en su tienda, al detal (ejemplo)',yourCost:'Tu costo mayorista acordado',
    gap:g => `El carrito cobraría ${g} más que tu precio mayorista. Pide el precio mayorista por WhatsApp antes de pagar.`,payThere:'Pagar en su tienda',paid:'Ya pagué allá',cancel:'Cancelar',
    cartFine:'Simulación: no se abrió la tienda real ni se cobró nada.',
    poTitle:'Orden de compra',poDate:'Fecha',poTo:'Proveedor',poFrom:'Comprador',poItem:'Producto',poQty:'Cant.',poCost:'Costo',poSub:'Subtotal',poTerms:'Condiciones',
    mailTo:'Para',mailSub:'Asunto',mailToV:'correo de pedidos del proveedor',mailSubV:id => `Orden de compra ${id} · Filo Insumos`,sendSim:'Enviar (simulado)',copyTxt:'Copiar texto del pedido',
    mailFine:'En el sitio real la orden sale en PDF al correo del proveedor. Aquí no se envía nada.',sentT:id => `Pedido ${id} enviado (simulado)`,
    recvT:id => `Recibir ${id}`,recvP:'Cuenta lo que llegó. Si falta algo, bájalo y queda pendiente.',ordered:(q, r) => r ? `pediste ${q} · ya llegaron ${r}` : `pediste ${q}`,short:n => `faltan ${n}`,confirmRecv:'Confirmar recepción',
    recvDone:(n, id) => `Entraron ${n} unidades de ${id}. El stock ya se actualizó.`,
    allF:'Todos',lowF:'Por reponer',outF:'Agotados',thP:'Producto',thS:'Stock',thC:'Costo prom.',thPr:'Precio',thM:'Margen',thSup:'Proveedor',noRes:'Nada coincide con la búsqueda.',minL:m => `mín. ${m}`,
    priceSaved:'Precio actualizado en la tienda online y en la caja',
    pay:{cash:'Efectivo',nequi:'Nequi',davi:'Daviplata',card:'Tarjeta',pse:'PSE'},cartEmpty:'Toca un producto para agregarlo.',received:'Recibido',change:'Vueltas',exact:'Exacto',
    noStock:'No hay más unidades de este producto',saleOk:id => `Venta ${id} registrada`,lowAfter:(n, s) => `Quedan ${s} de ${n}: está bajo el mínimo.`,outAfter:n => `${n} se agotó.`,
    localSum:(n, v) => `${n} ${n === 1 ? 'venta' : 'ventas'} · ${v}`,noSales:'Todavía no hay ventas hoy.',inStock:s => `${s} disp.`,
    shopHero:'Insumos para barbería',shopSub:'Envíos en Bogotá. Precios de ejemplo.',buy:'Comprar',soldOutB:'Agotado',lastN:n => `Últimas ${n}`,
    chk:'Pago',chkSub:'Pago con Wompi (simulado). No se cobra nada.',payBtn:v => `Pagar ${v}`,approved:'Pago aprobado',approvedSub:'El pedido ya está en la lista para despachar y el stock bajó.',done:'Listo',
    wPaid:'Pagado · por despachar',wShip:'Despachado',dispatch:'Despachar',noWeb:'Todavía no hay pedidos en línea.',newWeb:id => `Nuevo pedido en línea ${id}`,
    resetT:'La demo volvió a empezar con los datos de ejemplo',copied:'Pedido copiado',copyFail:'No se pudo copiar',
    cases:[
      ['#kpis', 'resumen', 'Saber cómo va el negocio', 'Sin sistema, el dueño no sabe qué tiene ni cuánto ganó hasta que cuenta a mano o un cliente pide algo que ya no hay.', 'Un tablero con lo vendido hoy, la ganancia, el valor del inventario y lo que hay que reponer, apenas se abre el panel.'],
      ['.a-tablecard', 'inventario', 'Dos inventarios que no cuadran', 'Si vende en el local y en la página con listas separadas, termina vendiendo en línea algo que ya se acabó en el mostrador.', 'Un solo stock para todo. Cada producto tiene un mínimo que avisa antes de que se acabe, y el margen se ve al cambiar el precio.'],
      ['#sugg', 'compras', 'Pedir de memoria', 'Hacer el pedido mirando estantes toma tiempo, y es fácil olvidar algo o pedir lo que ya viene en camino.', 'El panel arma un pedido sugerido por proveedor con lo que está bajo el mínimo, y descuenta lo que ya está pedido.'],
      ['#sups', 'compras', 'Cada proveedor trabaja distinto', 'Unos venden por su tienda en línea, otros por correo o WhatsApp, cada uno con su mínimo y su forma de pago.', 'Con una tienda Shopify como la de BarberWorld, el pedido abre su checkout con el carrito ya lleno. A los demás les sale una orden de compra lista para enviar.'],
      ['#ordersCard', 'compras', 'Llega mercancía incompleta', 'Cuando el proveedor manda menos de lo pedido, nadie anota lo que faltó y el stock del sistema queda mal.', 'Al recibir se cuenta lo que llegó: el stock sube solo, el costo promedio se actualiza y lo que faltó queda pendiente.'],
      ['#cart', 'venta', 'Ventas del mostrador sin registro', 'Lo que se vende en el local no queda anotado, así que el inventario y la plata del día no cuadran.', 'Una caja simple con efectivo y vueltas, Nequi, Daviplata y tarjeta. Cada venta baja el mismo stock de la tienda online.'],
      ['#phone', 'online', 'Vender lo que no hay', 'Una tienda en línea con stock manual sigue ofreciendo productos agotados, y toca devolver la plata.', 'Cuando algo se agota, la tienda lo muestra agotado al instante. Los pedidos pagados entran a una lista para despachar.']
    ]},
  en:{search:'Search products',total:'Total',greet:['Good evening','Good morning','Good afternoon','Good evening'],hlLow:n => `${n} ${n === 1 ? 'product to restock' : 'products to restock'}`,hlArr:n => ` and ${n === 1 ? 'one order arrives today' : n + ' orders arrive today'}`,hlOk:'All stock is above minimum',
    kSales:'Sales today',kSalesS:(n, l, o) => `${n} sales · shop ${l} · online ${o}`,kProfit:'Gross profit today',kProfitS:p => `average margin ${p}%`,kStock:'Inventory value',kStockS:v => `at retail ${v}`,kLow:'To restock',kLowS:n => n ? `${n} sold out` : 'nothing sold out',
    kSku:'Products',kSkuS:n => `${n} units in total`,kMargin:'Average margin',kMarginS:'on sale price',
    left:(s, m) => `${s} left · minimum ${m}`,outOf:'Sold out',incoming:n => `${n} on the way`,restock:'Restock',allOk:'Nothing to restock. Every product is above its minimum.',
    mIn:'Received',mLocal:'Shop sale',mOnline:'Online sale',soldOut:'sold out',now:'just now',ago:(n, u) => `${n} ${u} ago`,min:'min',h:'h',d:n => n === 1 ? 'day' : 'days',noMoves:'No activity yet.',
    sugT:n => `${n} ${n === 1 ? 'product is' : 'products are'} below minimum`,sugP:n => `The panel builds one order per supplier (${n}) with what's missing, minus what's already on the way.`,sugBtn:'Build suggested orders',sugDone:n => `Done: ${n} suggested ${n === 1 ? 'order' : 'orders'}. Review each supplier and send.`,
    real:'Real distributor · example',fict:'Fictional',needN:n => `${n} ${n === 1 ? 'product to restock' : 'products to restock'}`,draftN:n => `Draft: ${n} ${n === 1 ? 'product' : 'products'}`,
    mCart:'Opens their checkout',mMail:'Purchase order by email',costU:c => `cost ${c}`,stockU:(s, m) => `stock ${s} · min ${m}`,sugQ:q => `suggested ${q}`,
    poEmpty:'Tap + on products to build the order.',units:n => `${n} ${n === 1 ? 'unit' : 'units'}`,margin:'margin',minWarn:(m, f) => `This supplier's minimum order is ${m}. ${f} to go.`,
    sendCart:"Open their checkout",sendMail:'See purchase order',
    ordN:n => `${n} ${n === 1 ? 'order' : 'orders'}`,stSent:'Sent',stTransit:'On the way',stRecv:'Received',stPart:'Partly received',
    eta:d => d <= 0 ? 'arrives today' : d === 1 ? 'arrives tomorrow' : `arrives in ${d} days`,late:'late',sentAgo:a => `sent ${a}`,recvAgo:a => `received ${a}`,shortN:n => `${n} missing`,
    markRecv:'Mark received',recvRest:'Receive the rest',viewPo:'See order',
    cartM:'Order to ',step1:'Building the cart with your items',step2:'Opening the checkout of ',step3:'You pay in their store, with your account',
    simUrl:'This is how the cart link is built (simulated, opens nothing):',theirCart:'Their checkout',retail:'Price in their store, retail (example)',yourCost:'Your agreed wholesale cost',
    gap:g => `The cart would charge ${g} more than your wholesale price. Ask for wholesale pricing by WhatsApp before paying.`,payThere:'Pay in their store',paid:'I paid there',cancel:'Cancel',
    cartFine:'Simulation: the real store was not opened and nothing was charged.',
    poTitle:'Purchase order',poDate:'Date',poTo:'Supplier',poFrom:'Buyer',poItem:'Product',poQty:'Qty',poCost:'Cost',poSub:'Subtotal',poTerms:'Terms',
    mailTo:'To',mailSub:'Subject',mailToV:"supplier's orders email",mailSubV:id => `Purchase order ${id} · Filo Insumos`,sendSim:'Send (simulated)',copyTxt:'Copy order text',
    mailFine:"On the real site the order goes as a PDF to the supplier's email. Nothing is sent here.",sentT:id => `Order ${id} sent (simulated)`,
    recvT:id => `Receive ${id}`,recvP:'Count what arrived. If something is missing, lower it and it stays pending.',ordered:(q, r) => r ? `ordered ${q} · ${r} already in` : `ordered ${q}`,short:n => `${n} missing`,confirmRecv:'Confirm delivery',
    recvDone:(n, id) => `${n} units from ${id} are in. Stock is updated.`,
    allF:'All',lowF:'To restock',outF:'Sold out',thP:'Product',thS:'Stock',thC:'Avg. cost',thPr:'Price',thM:'Margin',thSup:'Supplier',noRes:'Nothing matches your search.',minL:m => `min ${m}`,
    priceSaved:'Price updated in the online store and at the counter',
    pay:{cash:'Cash',nequi:'Nequi',davi:'Daviplata',card:'Card',pse:'PSE'},cartEmpty:'Tap a product to add it.',received:'Received',change:'Change',exact:'Exact',
    noStock:'No more units of this product',saleOk:id => `Sale ${id} logged`,lowAfter:(n, s) => `${s} ${n} left: below minimum.`,outAfter:n => `${n} sold out.`,
    localSum:(n, v) => `${n} ${n === 1 ? 'sale' : 'sales'} · ${v}`,noSales:'No sales yet today.',inStock:s => `${s} in stock`,
    shopHero:'Barber supplies',shopSub:'Delivery in Bogotá. Sample prices.',buy:'Buy',soldOutB:'Sold out',lastN:n => `Last ${n}`,
    chk:'Checkout',chkSub:'Paid with Wompi (simulated). Nothing is charged.',payBtn:v => `Pay ${v}`,approved:'Payment approved',approvedSub:'The order is in the dispatch list and stock went down.',done:'Done',
    wPaid:'Paid · to dispatch',wShip:'Dispatched',dispatch:'Dispatch',noWeb:'No online orders yet.',newWeb:id => `New online order ${id}`,
    resetT:'The demo started over with the sample data',copied:'Order copied',copyFail:"Couldn't copy",
    cases:[
      ['#kpis', 'resumen', 'Knowing how the business is doing', "Without a system, the owner doesn't know what's in stock or what they earned until they count by hand or a customer asks for something that's gone.", "A dashboard with today's sales, profit, inventory value and what to restock, the moment the panel opens."],
      ['.a-tablecard', 'inventario', "Two stock lists that don't match", 'Selling in the shop and online from separate lists ends with selling online something that already ran out at the counter.', 'One stock count for everything. Each product has a minimum that warns before it runs out, and the margin shows as you change the price.'],
      ['#sugg', 'compras', 'Ordering from memory', "Ordering by looking at shelves takes time, and it's easy to forget something or reorder what's already on the way.", 'The panel builds a suggested order per supplier with everything below minimum, minus what is already ordered.'],
      ['#sups', 'compras', 'Every supplier works differently', 'Some sell through their online store, others by email or WhatsApp, each with its own minimum and payment terms.', "With a Shopify store like BarberWorld's, the order opens their checkout with the cart already filled. Others get a purchase order ready to send."],
      ['#ordersCard', 'compras', 'Deliveries arrive short', 'When a supplier sends less than ordered, nobody notes what was missing and the stock in the system is wrong.', 'On delivery you count what arrived: stock goes up on its own, the average cost updates and anything missing stays pending.'],
      ['#cart', 'venta', 'Counter sales with no record', "What sells in the shop isn't written down, so stock and the day's cash don't add up.", 'A simple register with cash and change, Nequi, Daviplata and card. Every sale lowers the same stock as the online store.'],
      ['#phone', 'online', "Selling what you don't have", 'An online store with manual stock keeps offering sold-out items, and you end up refunding.', 'When something sells out, the store shows it as sold out instantly. Paid orders land in a dispatch list.']
    ]}
};
const DS = {es:['dom','lun','mar','mié','jue','vie','sáb'], en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
const DAYS = {es:['domingo','lunes','martes','miércoles','jueves','viernes','sábado'], en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
const MON = {es:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], en:['January','February','March','April','May','June','July','August','September','October','November','December']};

let L = 'es';
const t = k => T[L][k];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + Math.round(n).toLocaleString(L === 'es' ? 'es-CO' : 'en-US');
const pd = id => PROD.find(p => p.id === id);
const sp = id => SUP.find(s => s.id === id);
const pname = id => pd(id)[L];
const icon = cat => `<svg viewBox="0 0 24 24">${ICON[cat]}</svg>`;

/* ---------- tiempo en Bogotá (UTC-5) ---------- */
const bog = ms => { const d = new Date(ms - 5 * HR); return {y:d.getUTCFullYear(), m:d.getUTCMonth(), d:d.getUTCDate(), dow:d.getUTCDay(), h:d.getUTCHours(), key:d.toISOString().slice(0, 10)}; };
const todayKey = () => bog(Date.now()).key;
const rel = ms => { const m = Math.max(0, Math.round((Date.now() - ms) / MIN)); if (m < 1) return t('now'); if (m < 60) return t('ago')(m, t('min')); const h = Math.round(m / 60); if (h < 24) return t('ago')(h, t('h')); const d = Math.round(h / 24); return t('ago')(d, t('d')(d)); };
const daysBetween = (a, b) => { const x = bog(a), y = bog(b); return Math.round((Date.UTC(y.y, y.m, y.d) - Date.UTC(x.y, x.m, x.d)) / DAY); };

/* ---------- estado ---------- */
const KEY = 'fb-admin-v1';
const seed = () => {
  const n = Date.now();
  const s = {
    seen:n, seq:{oc:40, v:1180, w:2051},
    stock:Object.fromEntries(PROD.map(p => [p.id, p.stock])),
    cost:Object.fromEntries(PROD.map(p => [p.id, p.cost])),
    price:Object.fromEntries(PROD.map(p => [p.id, p.price])),
    orders:[
      {id:'OC-0040', sup:'da', t:n - 2 * DAY - 3 * HR, st:'sent', lines:[{p:'aceite', q:12, c:8500, r:0}, {p:'gel', q:6, c:16000, r:0}]},
      {id:'OC-0039', sup:'bw', t:n - 6 * DAY, rt:n - 5 * DAY, st:'recv', lines:[{p:'cera', q:12, c:9500, r:12}, {p:'polvo', q:10, c:7000, r:10}]},
      {id:'OC-0038', sup:'pb', t:n - 9 * DAY, rt:n - 8 * DAY, st:'part', lines:[{p:'cuch', q:10, c:18000, r:10}, {p:'cuello', q:10, c:11000, r:6}]}
    ],
    sales:[
      {id:'V-1179', t:n - 18 * MIN, pay:'nequi', lines:[{p:'cera', q:2, pr:18000, c:9500}]},
      {id:'V-1178', t:n - 95 * MIN, pay:'cash', lines:[{p:'cuello', q:3, pr:19000, c:11000}, {p:'talco', q:1, pr:12000, c:6500}]},
      {id:'V-1177', t:n - 150 * MIN, pay:'davi', lines:[{p:'aceite', q:1, pr:19000, c:8500}, {p:'gel', q:1, pr:27000, c:16000}]}
    ],
    web:[
      {id:'W-2050', t:n - 52 * MIN, cust:'Marcela R.', pay:'card', st:'paid', lines:[{p:'maq', q:1, pr:249000, c:185000}]},
      {id:'W-2049', t:n - 195 * MIN, cust:'Jhon P.', pay:'pse', st:'ship', lines:[{p:'polvo', q:2, pr:15000, c:7000}, {p:'cera', q:1, pr:18000, c:9500}]}
    ],
    moves:[]
  };
  const mv = (t2, p, d, k, ref) => s.moves.push({t:t2, p, d, k, ref});
  s.sales.forEach(x => x.lines.forEach(l => mv(x.t, l.p, -l.q, 'local', x.id)));
  s.web.forEach(x => x.lines.forEach(l => mv(x.t, l.p, -l.q, 'online', x.id)));
  s.orders.filter(o => o.rt).forEach(o => o.lines.forEach(l => mv(o.rt, l.p, l.r, 'in', o.id)));
  return s;
};
let S;
try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
if (!S || !S.stock || !S.orders) S = seed();
// la demo "se congela" entre visitas: lo que pasó hace 20 minutos sigue viéndose así
const gap = Date.now() - (S.seen || Date.now());
if (gap > 2 * HR) {
  const sh = o => { if (o.t) o.t += gap; if (o.rt) o.rt += gap; };
  [...S.orders, ...S.sales, ...S.web, ...S.moves].forEach(sh);
}
const save = () => { S.seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
save();

let view = 'resumen', supSel = 'bw', invF = 'all', invQ = '', posQ = '', cart = {}, pay = 'cash', cashGiven = 0, drafts = {}, caseI = 0, tourOn = false, liveT = null, newWeb = null;

/* ---------- cálculos ---------- */
const incoming = id => S.orders.filter(o => o.st !== 'recv').reduce((a, o) => a + o.lines.filter(l => l.p === id).reduce((b, l) => b + (l.q - l.r), 0), 0);
const isLow = id => S.stock[id] <= pd(id).min;
const need = id => isLow(id) ? Math.max(0, pd(id).min * 2 - S.stock[id] - incoming(id)) : 0;
const lowList = () => PROD.filter(p => isLow(p.id)).sort((a, b) => S.stock[a.id] / a.min - S.stock[b.id] / b.min);
const marginP = id => { const pr = S.price[id]; return pr ? Math.round((pr - S.cost[id]) / pr * 100) : 0; };
const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
const tot = x => sum(x.lines, l => l.q * l.pr);
const prof = x => sum(x.lines, l => l.q * (l.pr - l.c));
const isToday = ms => bog(ms).key === todayKey();
const arriving = () => S.orders.filter(o => o.st === 'sent' && daysBetween(Date.now(), o.t + sp(o.sup).eta * DAY) <= 0);
const flyup = (el, txt, neg) => {
  if (RM || !el) return; const r = el.getBoundingClientRect(); const f = document.createElement('span');
  f.className = 'flyup' + (neg ? ' neg' : ''); f.textContent = txt; f.style.left = (r.left + r.width / 2 - 20) + 'px'; f.style.top = (r.top - 8) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1200);
};
let toastT;
const toast = (msg, btn, fn) => {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${btn ? `<button type="button">${esc(btn)}</button>` : ''}`;
  if (btn) $('button', el).onclick = () => { el.classList.remove('on'); fn(); };
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4200);
};
const countUp = (el, to, fmt) => {
  if (RM) { el.textContent = fmt(to); return; }
  const from = +el.dataset.v || 0; el.dataset.v = to; const t0 = performance.now();
  const step = n => { const k = Math.min(1, (n - t0) / 650), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

/* ---------- resumen ---------- */
const kpi = (id, label, val, fmt, small, warn) => `<div class="a-kpi${warn ? ' warn' : ''}" id="${id}"><span>${esc(label)}</span><strong data-to="${val}" data-f="${fmt}">${fmt === 'm' ? money(val) : fmt === 'p' ? val + '%' : val}</strong><small>${esc(small)}</small></div>`;
const animateKpis = root => $$('strong[data-to]', root).forEach(el => { const prev = el.closest('.a-kpi').id; const v = +el.dataset.to; const f = el.dataset.f === 'm' ? money : el.dataset.f === 'p' ? n => Math.round(n) + '%' : n => String(Math.round(n)); el.dataset.v = window['_k' + prev] ?? 0; window['_k' + prev] = v; countUp(el, v, f); });
const renderResumen = () => {
  const b = bog(Date.now());
  { const ds = L === 'es' ? `${DAYS.es[b.dow]} ${b.d} de ${MON.es[b.m]}` : `${DAYS.en[b.dow]}, ${MON.en[b.m]} ${b.d}`; $('#today').textContent = ds.charAt(0).toUpperCase() + ds.slice(1); }
  const low = lowList(), arr = arriving().length;
  $('#headline').textContent = low.length ? t('hlLow')(low.length) + (arr ? t('hlArr')(arr) : '') : t('hlOk');
  const ls = S.sales.filter(x => isToday(x.t)), ws = S.web.filter(x => isToday(x.t));
  const lv = sum(ls, tot), wv = sum(ws, tot), all = lv + wv, pf = sum(ls, prof) + sum(ws, prof);
  const inv = sum(PROD, p => S.stock[p.id] * S.cost[p.id]), invR = sum(PROD, p => S.stock[p.id] * S.price[p.id]);
  const outs = PROD.filter(p => !S.stock[p.id]).length;
  $('#kpis').innerHTML = kpi('k1', t('kSales'), all, 'm', t('kSalesS')(ls.length + ws.length, money(lv), money(wv)))
    + kpi('k2', t('kProfit'), pf, 'm', t('kProfitS')(all ? Math.round(pf / all * 100) : 0))
    + kpi('k3', t('kStock'), inv, 'm', t('kStockS')(money(invR)))
    + kpi('k4', t('kLow'), low.length, 'n', t('kLowS')(outs), low.length > 0);
  animateKpis($('#kpis'));
  // gráfica: 6 días de ejemplo + hoy real
  const days = Array.from({length:7}, (_, i) => { const ms = Date.now() - (6 - i) * DAY, d = bog(ms); if (i === 6) return {d, loc:lv, on:wv, today:true}; const r = k => { let h = 2166136261; for (const c of d.key + k) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }; const boost = d.dow === 6 ? 1.45 : d.dow === 5 ? 1.2 : d.dow === 0 ? .55 : 1; return {d, loc:Math.round((380000 + r('l') * 420000) * boost / 1000) * 1000, on:Math.round((140000 + r('o') * 360000) * boost / 1000) * 1000}; });
  const mx = Math.max(...days.map(x => x.loc + x.on), 1);
  const short = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', L === 'es' ? ',' : '.') + 'M' : Math.round(v / 1000) + 'k';
  $('#chart').innerHTML = days.map((x, i) => `<div class="a-day${x.today ? ' today' : ''}" title="${esc(money(x.loc + x.on))}"><b>${short(x.loc + x.on)}</b><div class="stk"><i class="on" style="height:${x.on / mx * 100}%;animation-delay:${i * 60}ms"></i><i class="loc" style="height:${x.loc / mx * 100}%;animation-delay:${i * 60 + 40}ms"></i></div><small>${x.today ? (L === 'es' ? 'hoy' : 'today') : DS[L][x.d.dow]}</small></div>`).join('');
  $('#alerts').innerHTML = low.length ? low.map((p, i) => { const inc = incoming(p.id); return `<li style="animation-delay:${i * 50}ms"><strong>${esc(p[L])}</strong><small>${S.stock[p.id] ? esc(t('left')(S.stock[p.id], p.min)) : `<span class="pill out">${t('outOf')}</span>`} · ${esc(sp(p.sup).n)}${inc ? ` · <span class="pill cob">${esc(t('incoming')(inc))}</span>` : ''}</small><button class="btn sm ghost" data-restock="${p.id}">${t('restock')}</button></li>`; }).join('') : `<li class="ok">${t('allOk')}</li>`;
  $('#suggestAll').hidden = !low.some(p => need(p.id) > 0);
  $('#movesHome').innerHTML = movesHTML(6);
};
const MICON = {in:'<path d="M12 4v12M6 10l6 6 6-6M5 20h14"/>', local:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>', online:'<path d="M4 6h2l2 10h10l2-7H7"/>'};
const movesHTML = n => {
  const list = [...S.moves].sort((a, b) => b.t - a.t).slice(0, n);
  if (!list.length) return `<li><span class="empty-l">${t('noMoves')}</span></li>`;
  return list.map((m, i) => { const o = S.orders.find(x => x.id === m.ref); const what = m.k === 'in' ? `${t('mIn')} ${m.ref} · ${o ? esc(sp(o.sup).n) : ''}` : `${m.k === 'local' ? t('mLocal') : t('mOnline')} ${m.ref}`; const cls = m.k === 'in' ? 'in' : m.k === 'online' ? 'web' : 'out'; return `<li style="animation-delay:${i * 35}ms"><span class="ic ${cls}"><svg viewBox="0 0 24 24">${MICON[m.k]}</svg></span><p>${esc(pname(m.p))}<small>${what} · ${esc(rel(m.t))}${m.zero ? ` · <span class="pill out">${t('soldOut')}</span>` : ''}</small></p><span class="q ${cls}">${m.d > 0 ? '+' : '−'}${Math.abs(m.d)}</span></li>`; }).join('');
};

/* ---------- compras ---------- */
const suggestFor = supId => { const d = {}; PROD.filter(p => p.sup === supId).forEach(p => { const q = need(p.id); if (q) d[p.id] = q; }); return d; };
const supsWithNeed = () => SUP.filter(s => PROD.some(p => p.sup === s.id && need(p.id) > 0));
const draft = () => drafts[supSel] || (drafts[supSel] = {});
const renderCompras = () => {
  const low = lowList(), sn = supsWithNeed();
  $('#sugg').innerHTML = sn.length ? `<span class="bolt"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span><div><strong>${esc(t('sugT')(low.length))}</strong><p>${esc(t('sugP')(sn.length))}</p></div><button class="btn primary sm" id="suggestBtn">${t('sugBtn')}</button>` : '';
  $('#sups').innerHTML = SUP.map(s => { const nn = PROD.filter(p => p.sup === s.id && need(p.id) > 0).length; const dn = Object.values(drafts[s.id] || {}).filter(Boolean).length; return `<button type="button" class="a-sup" data-sup="${s.id}" aria-pressed="${s.id === supSel}"><span class="top"><span class="lg" style="background:${s.c}">${s.lg}</span><strong>${esc(s.n)}</strong><span class="fict">${s.fict ? t('fict') : t('real')}</span></span><p>${esc(s[L].lead)}<br>${esc(s[L].terms)}</p><span class="pill cob">${s.kind === 'cart' ? t('mCart') : t('mMail')}</span>${dn ? `<span class="need">${esc(t('draftN')(dn))}</span>` : nn ? `<span class="need">${esc(t('needN')(nn))}</span>` : ''}</button>`; }).join('');
  renderBuilder(); renderOrders();
};
const renderBuilder = () => {
  const s = sp(supSel), d = draft();
  $('#bTitle').textContent = s.n;
  $('#bMethod').innerHTML = s.kind === 'cart' ? `<svg viewBox="0 0 24 24"><path d="M4 6h2l2 10h10l2-7H7"/></svg>${t('mCart')}` : `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>${t('mMail')}`;
  $('#bNote').textContent = s[L].note;
  $('#bLines').innerHTML = PROD.filter(p => p.sup === s.id).map(p => { const q = d[p.id] || 0, nq = need(p.id), inc = incoming(p.id); return `<li class="${q ? 'picked' : ''}"><div><strong>${esc(p[L])}</strong><small><span>${esc(t('costU')(money(S.cost[p.id])))}</span><span>${esc(t('stockU')(S.stock[p.id], p.min))}</span>${!S.stock[p.id] ? `<span class="pill out">${t('outOf')}</span>` : isLow(p.id) ? `<span class="pill low">${t('lowF')}</span>` : ''}${inc ? `<span class="pill cob">${esc(t('incoming')(inc))}</span>` : ''}${nq ? `<span class="pill okp">${esc(t('sugQ')(nq))}</span>` : ''}</small></div><div class="step"><button type="button" data-po="${p.id}" data-d="-1" aria-label="−" ${q ? '' : 'disabled'}>−</button><output id="q-${p.id}">${q}</output><button type="button" data-po="${p.id}" data-d="1" aria-label="+">+</button></div></li>`; }).join('');
  renderPo();
};
const poLines = () => Object.entries(draft()).filter(([, q]) => q > 0).map(([p, q]) => ({p, q, c:S.cost[p]}));
const renderPo = () => {
  const s = sp(supSel), ls = poLines(), total = sum(ls, l => l.q * l.c), units = sum(ls, l => l.q);
  $('#poList').innerHTML = ls.length ? ls.map(l => `<li><span>${l.q} × ${esc(pname(l.p))}</span><b>${money(l.q * l.c)}</b></li>`).join('') : `<li class="e">${t('poEmpty')}</li>`;
  $('#poTotal').textContent = money(total);
  const resale = sum(ls, l => l.q * S.price[l.p]);
  let meta = ls.length ? `${t('units')(units)} · ${t('margin')} ${resale ? Math.round((resale - total) / resale * 100) : 0}%` : '';
  if (s.minOrder && ls.length && total < s.minOrder) meta += `<br><b>${esc(t('minWarn')(money(s.minOrder), money(s.minOrder - total)))}</b>`;
  $('#poMeta').innerHTML = meta;
  $('#send').disabled = !ls.length;
  $('#sendTxt').textContent = s.kind === 'cart' ? t('sendCart') : t('sendMail');
  $('#clearPo').hidden = !ls.length;
};
const stLabel = o => o.st === 'recv' ? t('stRecv') : o.st === 'part' ? t('stPart') : t('stTransit');
const renderOrders = () => {
  const list = [...S.orders].sort((a, b) => b.t - a.t);
  $('#ordCount').textContent = t('ordN')(list.length);
  $('#orders').innerHTML = list.map((o, i) => {
    const s = sp(o.sup), total = sum(o.lines, l => l.q * l.c), short = sum(o.lines, l => l.q - l.r);
    let info = `${esc(s.n)} · ${money(total)} · ${esc(t('sentAgo')(rel(o.t)))}`;
    if (o.st === 'sent') { const dd = daysBetween(Date.now(), o.t + s.eta * DAY); info += ` · <b>${dd < 0 ? t('late') : t('eta')(dd)}</b>`; }
    if (o.rt) info += ` · ${esc(t('recvAgo')(rel(o.rt)))}`;
    if (o.st === 'part') info += ` · <span class="pill low">${esc(t('shortN')(short))}</span>`;
    const tr = [t('stSent'), t('stTransit'), o.st === 'part' ? t('stPart') : t('stRecv')].map((x, k) => `<span class="${k === 0 || k === 1 || o.st === 'recv' ? 'done' : o.st === 'part' && k === 2 ? 'part' : ''}">${esc(x)}</span>`).join('');
    const act = o.st === 'sent' ? `<button class="btn sm primary" data-recv="${o.id}">${t('markRecv')}</button>` : o.st === 'part' ? `<button class="btn sm primary" data-recv="${o.id}">${t('recvRest')}</button>` : '';
    return `<div class="a-ord" style="animation-delay:${i * 40}ms" id="o-${o.id}"><div><span class="id">${o.id}</span> <span class="pill ${o.st === 'recv' ? 'okp' : o.st === 'part' ? 'low' : 'cob'}">${esc(stLabel(o))}</span><p>${info}</p></div><div class="acts"><button class="btn sm ghost" data-viewpo="${o.id}">${t('viewPo')}</button>${act}</div><div class="a-track">${tr}</div></div>`;
  }).join('');
};
const setQ = (id, dlt) => {
  const d = draft(); d[id] = Math.max(0, (d[id] || 0) + dlt);
  const out = $('#q-' + id); if (out) { out.textContent = d[id]; out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump'); }
  const li = out?.closest('li'); if (li) { li.classList.toggle('picked', d[id] > 0); $('[data-d="-1"]', li).disabled = !d[id]; }
  renderPo(); $$('.a-sup').forEach(b => { if (b.dataset.sup === supSel) { const dn = Object.values(d).filter(Boolean).length; let n = $('.need', b); if (dn) { if (!n) { n = document.createElement('span'); n.className = 'need'; b.appendChild(n); } n.textContent = t('draftN')(dn); } } });
};
const buildSuggested = (only) => {
  const ss = only ? [sp(only)] : supsWithNeed(); ss.forEach(s => { drafts[s.id] = suggestFor(s.id); });
  supSel = ss[0]?.id || supSel; go('compras');
  renderCompras();
  setTimeout(() => { const b = $('#builder'); b.scrollIntoView({behavior:RM ? 'auto' : 'smooth', block:'start'}); b.classList.remove('a-hl'); void b.offsetWidth; b.classList.add('a-hl'); }, 60);
  if (!only) toast(t('sugDone')(ss.length));
};

/* ---------- modal ---------- */
let lastFocus = null;
const openModal = (title, html) => { lastFocus = document.activeElement; $('#mT').textContent = title; $('#mBody').innerHTML = html; $('#modal').hidden = false; $('#mX').focus(); };
const closeModal = () => { $('#modal').hidden = true; clearTimeout(cartTimer); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); };
$('#mX').onclick = closeModal;
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

let cartTimer;
const nextOcId = () => 'OC-' + String(++S.seq.oc).padStart(4, '0');
const placeOrder = (ls, id) => {
  S.orders.push({id, sup:supSel, t:Date.now(), st:'sent', lines:ls.map(l => ({p:l.p, q:l.q, c:l.c, r:0}))});
  drafts[supSel] = {}; save(); closeModal(); renderAll();
  toast(t('sentT')(id));
  setTimeout(() => { const el = $('#o-' + id); if (el) { el.scrollIntoView({behavior:RM ? 'auto' : 'smooth', block:'center'}); el.classList.add('a-hl'); } }, 80);
};
const checkoutCart = () => {
  const s = sp(supSel), ls = poLines(), id = 'OC-' + String(S.seq.oc + 1).padStart(4, '0');
  const ck = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
  openModal(t('cartM') + s.n, `<ol class="a-progress" id="prog"><li><i>${ck}</i>${t('step1')}</li><li><i>${ck}</i>${t('step2')}${esc(s.n)}</li><li><i>${ck}</i>${t('step3')}</li></ol><div id="ckOut"></div>`);
  const lis = $$('#prog li'); let k = 0;
  const tick = () => { if (k > 0) { lis[k - 1].classList.remove('on'); lis[k - 1].classList.add('ok'); } if (k < 2) { lis[k].classList.add('on'); k++; cartTimer = setTimeout(tick, RM ? 0 : 650); } else { lis[2].classList.add('ok'); showCk(); } };
  const showCk = () => {
    const path = '/cart/' + ls.map(l => `${pd(l.p).v}:${l.q}`).join(',');
    const retail = sum(ls, l => l.q * Math.round(l.c * 1.22 / 100) * 100), cost = sum(ls, l => l.q * l.c);
    $('#ckOut').innerHTML = `<p class="fine" style="margin:0 0 6px">${t('simUrl')}</p><div class="a-browser"><div class="bar"><i></i><i></i><i></i><code>${esc(path)}</code></div><div class="in"><h4>${t('theirCart')} · ${esc(s.n)}</h4>${ls.map(l => `<div class="ln"><span>${l.q} × ${esc(pname(l.p))}</span><b>${money(l.q * Math.round(l.c * 1.22 / 100) * 100)}</b></div>`).join('')}<div class="tot"><span>${t('retail')}</span><span>${money(retail)}</span></div><div class="tot" style="color:#1f7a4d"><span>${t('yourCost')}</span><span>${money(cost)}</span></div><div class="paybtn">${t('payThere')}</div></div></div><p class="fine"><b>${esc(t('gap')(money(retail - cost)))}</b></p><div class="row"><button class="btn primary" id="ckPaid">${t('paid')}</button><button class="btn ghost" id="ckCancel">${t('cancel')}</button></div><p class="fine">${t('cartFine')}</p>`;
    $('#ckPaid').onclick = () => placeOrder(ls, nextOcId());
    $('#ckCancel').onclick = closeModal;
  };
  tick();
};
const poDoc = (o, s, ls) => {
  const b = bog(o ? o.t : Date.now()), total = sum(ls, l => l.q * l.c);
  return `<div class="a-doc"><div class="dh"><div><strong>${t('poTitle')} ${esc(o ? o.id : 'OC-' + String(S.seq.oc + 1).padStart(4, '0'))}</strong><small>${t('poDate')}: ${b.d}/${b.m + 1}/${b.y}</small></div><div style="text-align:right"><small>${t('poFrom')}: Filo Insumos</small><small>${t('poTo')}: ${esc(s.n)}</small></div></div><table><thead><tr><th>${t('poItem')}</th><th class="r">${t('poQty')}</th><th class="r">${t('poCost')}</th><th class="r">${t('poSub')}</th></tr></thead><tbody>${ls.map(l => `<tr><td>${esc(pname(l.p))}</td><td class="r">${l.q}</td><td class="r">${money(l.c)}</td><td class="r">${money(l.q * l.c)}</td></tr>`).join('')}</tbody></table><div class="ft"><span>${t('total')}</span><strong>${money(total)}</strong></div><p class="tm">${t('poTerms')}: ${esc(s[L].terms)}</p></div>`;
};
const poText = (id, s, ls) => `${t('poTitle')} ${id}\n${t('poTo')}: ${s.n}\n${t('poFrom')}: Filo Insumos\n\n` + ls.map(l => `${l.q} x ${pname(l.p)} @ ${money(l.c)} = ${money(l.q * l.c)}`).join('\n') + `\n\n${t('total')}: ${money(sum(ls, l => l.q * l.c))}\n${t('poTerms')}: ${s[L].terms}`;
const checkoutMail = () => {
  const s = sp(supSel), ls = poLines(), id = 'OC-' + String(S.seq.oc + 1).padStart(4, '0');
  openModal(t('poTitle') + ' · ' + s.n, poDoc(null, s, ls) + `<div class="a-mail"><p><span>${t('mailTo')}</span><b>${t('mailToV')}</b></p><p><span>${t('mailSub')}</span><b>${esc(t('mailSubV')(id))}</b></p></div><div class="row"><button class="btn primary" id="mSend">${t('sendSim')}</button><button class="btn ghost" id="mCopy">${t('copyTxt')}</button></div><p class="fine">${t('mailFine')}</p>`);
  $('#mSend').onclick = () => placeOrder(ls, nextOcId());
  $('#mCopy').onclick = async () => { try { await navigator.clipboard.writeText(poText(id, s, ls)); toast(t('copied')); } catch (e) { toast(t('copyFail')); } };
};
const viewPo = id => { const o = S.orders.find(x => x.id === id); const s = sp(o.sup); openModal(t('poTitle') + ' · ' + s.n, poDoc(o, s, o.lines.map(l => ({p:l.p, q:l.q, c:l.c}))) + `<div class="row"><button class="btn ghost" id="mCopy">${t('copyTxt')}</button></div>`); $('#mCopy').onclick = async () => { try { await navigator.clipboard.writeText(poText(o.id, s, o.lines)); toast(t('copied')); } catch (e) { toast(t('copyFail')); } }; };
const receive = id => {
  const o = S.orders.find(x => x.id === id); const pend = o.lines.map(l => ({p:l.p, left:l.q - l.r, got:l.q - l.r})).filter(l => l.left > 0);
  const row = l => `<li data-p="${l.p}" class="${l.got < l.left ? 'short' : ''}"><div><strong>${esc(pname(l.p))}</strong><small>${esc(t('ordered')(o.lines.find(x => x.p === l.p).q, o.lines.find(x => x.p === l.p).r))}${l.got < l.left ? ' · ' + esc(t('short')(l.left - l.got)) : ''}</small></div><div class="step"><button type="button" data-rc="-1" aria-label="−" ${l.got ? '' : 'disabled'}>−</button><output>${l.got}</output><button type="button" data-rc="1" aria-label="+" ${l.got < l.left ? '' : 'disabled'}>+</button></div></li>`;
  openModal(t('recvT')(id), `<p class="fine" style="margin:0 0 4px">${t('recvP')}</p><ul class="a-recv" id="recvList">${pend.map(row).join('')}</ul><div class="row"><button class="btn primary" id="recvOk">${t('confirmRecv')}</button></div>`);
  $('#recvList').addEventListener('click', e => { const b = e.target.closest('[data-rc]'); if (!b) return; const li = b.closest('li'); const l = pend.find(x => x.p === li.dataset.p); l.got = Math.min(l.left, Math.max(0, l.got + +b.dataset.rc)); li.outerHTML = row(l); });
  $('#recvOk').onclick = () => {
    const n = Date.now(); let units = 0;
    pend.forEach(l => { if (!l.got) return; const ln = o.lines.find(x => x.p === l.p); const st = S.stock[l.p];
      S.cost[l.p] = Math.round((st * S.cost[l.p] + l.got * ln.c) / (st + l.got) / 100) * 100; // costo promedio ponderado
      S.stock[l.p] = st + l.got; ln.r += l.got; units += l.got; S.moves.push({t:n, p:l.p, d:l.got, k:'in', ref:o.id}); });
    o.rt = n; o.st = o.lines.every(l => l.r >= l.q) ? 'recv' : 'part';
    save(); closeModal(); renderAll(); toast(t('recvDone')(units, id));
    const el = $('#o-' + id); if (el) flyup($('.id', el), '+' + units);
  };
};

/* ---------- inventario ---------- */
const lvl = id => { const s = S.stock[id], m = pd(id).min, scale = Math.max(m * 3, s, 1); return `<div class="lvl"><b>${s}</b><span class="tr ${!s ? 'out' : s <= m ? 'low' : ''}"><i style="width:${s / scale * 100}%"></i><u style="left:${m / scale * 100}%"></u></span><small>${esc(t('minL')(m))}${incoming(id) ? ' · ' + esc(t('incoming')(incoming(id))) : ''}</small></div>`; };
const renderInv = () => {
  const units = sum(PROD, p => S.stock[p.id]), inv = sum(PROD, p => S.stock[p.id] * S.cost[p.id]), invR = sum(PROD, p => S.stock[p.id] * S.price[p.id]);
  $('#invKpis').innerHTML = kpi('i1', t('kSku'), PROD.length, 'n', t('kSkuS')(units)) + kpi('i2', t('kStock'), inv, 'm', t('kStockS')(money(invR))) + kpi('i3', t('kMargin'), invR ? Math.round((invR - inv) / invR * 100) : 0, 'p', t('kMarginS')) + kpi('i4', t('kLow'), lowList().length, 'n', t('kLowS')(PROD.filter(p => !S.stock[p.id]).length), lowList().length > 0);
  animateKpis($('#invKpis'));
  const nLow = lowList().length, nOut = PROD.filter(p => !S.stock[p.id]).length;
  $('#invFilt').innerHTML = [['all', t('allF'), PROD.length], ['low', t('lowF'), nLow], ['out', t('outF'), nOut]].map(([k, l, n]) => `<button type="button" data-f="${k}" aria-pressed="${invF === k}">${esc(l)}<b>${n}</b></button>`).join('');
  const q = invQ.trim().toLowerCase();
  const rows = PROD.filter(p => (invF === 'all' || (invF === 'low' ? isLow(p.id) : !S.stock[p.id])) && (!q || p.es.toLowerCase().includes(q) || p.en.toLowerCase().includes(q) || sp(p.sup).n.toLowerCase().includes(q)));
  $('#invTable').innerHTML = rows.length ? `<table class="a-tbl"><thead><tr><th>${t('thP')}</th><th>${t('thS')}</th><th class="num">${t('thC')}</th><th class="num">${t('thPr')}</th><th class="num">${t('thM')}</th><th>${t('thSup')}</th><th></th></tr></thead><tbody>${rows.map(p => { const m = marginP(p.id); return `<tr id="r-${p.id}"><td class="pn"><strong>${esc(p[L])}</strong></td><td class="lv">${lvl(p.id)}</td><td class="num" data-l="${t('thC')}">${money(S.cost[p.id])}</td><td class="num" data-l="${t('thPr')}"><label class="price-in">$<input type="text" inputmode="numeric" data-price="${p.id}" value="${S.price[p.id].toLocaleString(L === 'es' ? 'es-CO' : 'en-US')}" aria-label="${esc(t('thPr') + ' ' + p[L])}"></label></td><td class="num" data-l="${t('thM')}"><span class="mg ${m >= 45 ? 'hi' : m < 25 ? 'lo' : ''}" id="m-${p.id}">${m}%</span></td><td data-l="${t('thSup')}">${esc(sp(p.sup).n)}</td><td class="act">${isLow(p.id) && need(p.id) ? `<button class="btn sm ghost" data-restock="${p.id}">${t('restock')}</button>` : ''}</td></tr>`; }).join('')}</tbody></table>` : `<p class="a-muted" style="padding:16px 4px">${t('noRes')}</p>`;
  $('#movesAll').innerHTML = movesHTML(14);
};
$('#invQ').addEventListener('input', e => { invQ = e.target.value; renderInv(); $('#invQ').focus(); });
$('#invTable').addEventListener('input', e => {
  const i = e.target.closest('[data-price]'); if (!i) return; const id = i.dataset.price;
  const v = parseInt(i.value.replace(/\D/g, ''), 10) || 0; const pr = S.price[id]; S.price[id] = v; const m = marginP(id); S.price[id] = pr;
  const el = $('#m-' + id); el.textContent = m + '%'; el.className = 'mg ' + (m >= 45 ? 'hi' : m < 25 ? 'lo' : '');
});
$('#invTable').addEventListener('change', e => {
  const i = e.target.closest('[data-price]'); if (!i) return; const id = i.dataset.price;
  const v = parseInt(i.value.replace(/\D/g, ''), 10); if (!v) { i.value = S.price[id].toLocaleString(L === 'es' ? 'es-CO' : 'en-US'); return; }
  S.price[id] = Math.round(v / 100) * 100; i.value = S.price[id].toLocaleString(L === 'es' ? 'es-CO' : 'en-US'); save(); toast(t('priceSaved'));
  const r = $('#r-' + id); r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash');
});

/* ---------- venta en local ---------- */
const renderPos = () => {
  const q = posQ.trim().toLowerCase();
  $('#tiles').innerHTML = PROD.filter(p => !q || p.es.toLowerCase().includes(q) || p.en.toLowerCase().includes(q)).map(p => { const s = S.stock[p.id], c = cart[p.id] || 0; return `<button type="button" class="a-tile" data-sell="${p.id}" ${s - c <= 0 && !c ? 'disabled' : ''}>${c ? `<span class="qty">${c}</span>` : ''}<span class="gl">${icon(p.cat)}</span><strong>${esc(p[L])}</strong><span class="sk pill ${!s ? 'out' : s <= p.min ? 'low' : ''}">${!s ? t('outOf') : esc(t('inStock')(s - c))}</span><span class="pr">${money(S.price[p.id])}</span></button>`; }).join('');
  renderCart();
  const ls = S.sales.filter(x => isToday(x.t)).sort((a, b) => b.t - a.t);
  $('#localSum').textContent = t('localSum')(ls.length, money(sum(ls, tot)));
  $('#localSales').innerHTML = ls.length ? ls.map((x, i) => `<li style="animation-delay:${i * 35}ms"><span class="ic out"><svg viewBox="0 0 24 24">${MICON.local}</svg></span><p>${x.id} · ${esc(t('pay')[x.pay])}<small>${esc(x.lines.map(l => `${l.q} × ${pname(l.p)}`).join(', '))} · ${esc(rel(x.t))}</small></p><span class="q">${money(tot(x))}</span></li>`).join('') : `<li><span class="empty-l">${t('noSales')}</span></li>`;
};
const cartTotal = () => sum(Object.entries(cart), ([p, q]) => q * S.price[p]);
const renderCart = () => {
  const ent = Object.entries(cart).filter(([, q]) => q > 0), total = cartTotal();
  $('#cartList').innerHTML = ent.length ? ent.map(([p, q]) => `<li><strong>${esc(pname(p))}</strong><small>${money(S.price[p])} c/u · ${money(q * S.price[p])}</small><div class="step"><button type="button" data-cq="${p}" data-d="-1" aria-label="−">−</button><output>${q}</output><button type="button" data-cq="${p}" data-d="1" aria-label="+" ${q >= S.stock[p] ? 'disabled' : ''}>+</button></div></li>`).join('') : `<li class="e">${t('cartEmpty')}</li>`;
  $('#pay').innerHTML = PAYS.map(k => `<button type="button" role="radio" aria-checked="${pay === k}" data-pay="${k}">${esc(t('pay')[k])}</button>`).join('');
  if (pay === 'cash' && total) {
    const opts = [...new Set([total, Math.ceil(total / 10000) * 10000, Math.ceil(total / 20000) * 20000, Math.ceil(total / 50000) * 50000, Math.ceil(total / 100000) * 100000])].slice(0, 4);
    if (!opts.includes(cashGiven)) cashGiven = total;
    $('#cash').innerHTML = `<span>${t('received')}</span><b>${money(cashGiven)}</b><span>${t('change')}</span><b>${money(cashGiven - total)}</b><div class="chips">${opts.map(v => `<button type="button" data-cash="${v}" aria-pressed="${v === cashGiven}">${v === total ? t('exact') : money(v)}</button>`).join('')}</div>`;
  } else $('#cash').innerHTML = '';
  $('#cartTotal').textContent = money(total);
  $('#charge').disabled = !ent.length;
};
$('#posQ').addEventListener('input', e => { posQ = e.target.value; renderPos(); $('#posQ').focus(); });
const addCart = (id, d, el) => {
  const c = (cart[id] || 0) + d; if (c > S.stock[id]) { toast(t('noStock')); return; }
  cart[id] = Math.max(0, c); if (!cart[id]) delete cart[id]; $('#receipt').innerHTML = '';
  renderPos(); if (d > 0 && el) flyup(el, '+1');
};
const charge = () => {
  const ent = Object.entries(cart); if (!ent.length) return;
  const id = 'V-' + (++S.seq.v), n = Date.now(), warns = [];
  const sale = {id, t:n, pay, lines:ent.map(([p, q]) => ({p, q, pr:S.price[p], c:S.cost[p]}))};
  sale.lines.forEach(l => { const was = S.stock[l.p]; S.stock[l.p] -= l.q; const m = {t:n, p:l.p, d:-l.q, k:'local', ref:id}; if (!S.stock[l.p]) { m.zero = true; warns.push(t('outAfter')(pname(l.p))); } else if (S.stock[l.p] <= pd(l.p).min) warns.push(t('lowAfter')(pname(l.p), S.stock[l.p])); S.moves.push(m); });
  S.sales.push(sale); const total = tot(sale), given = pay === 'cash' ? cashGiven : total;
  cart = {}; cashGiven = 0; save(); renderAll();
  $('#receipt').innerHTML = `<h4><span>${id}</span><span>${money(total)}</span></h4>${sale.lines.map(l => `<p><span>${l.q} × ${esc(pname(l.p))}</span><span>${money(l.q * l.pr)}</span></p>`).join('')}<p><span>${esc(t('pay')[sale.pay])}</span><span>${pay === 'cash' ? esc(t('change')) + ' ' + money(given - total) : ''}</span></p>${warns.map(w => `<span class="w">${esc(w)}</span>`).join('')}`;
  const low = sale.lines.find(l => isLow(l.p) && need(l.p));
  if (low) toast(t('saleOk')(id) + ' · ' + (warns[0] || ''), t('restock'), () => buildSuggested(pd(low.p).sup)); else toast(t('saleOk')(id));
};

/* ---------- tienda online ---------- */
let wpay = 'nequi', buying = null;
const renderShop = () => {
  $('#shop').innerHTML = `<div class="a-ph-hero"><strong>${t('shopHero')}</strong><small>${t('shopSub')}</small></div>` + PROD.map(p => { const s = S.stock[p.id]; return `<div class="a-prod${s ? '' : ' gone'}">${!s ? `<span class="bdg out">${t('soldOutB')}</span>` : s <= p.min ? `<span class="bdg low">${esc(t('lastN')(s))}</span>` : ''}<div class="img">${icon(p.cat)}</div><strong>${esc(p[L])}</strong><span class="pr">${money(S.price[p.id])}</span><button type="button" data-buy="${p.id}" ${s ? '' : 'disabled'}>${s ? t('buy') : t('soldOutB')}</button></div>`; }).join('');
  $('#phCart').textContent = S.web.filter(w => isToday(w.t)).length;
  const list = [...S.web].sort((a, b) => b.t - a.t);
  $('#webOrders').innerHTML = list.length ? list.map((w, i) => `<div class="a-wo${w.id === newWeb ? ' new' : ''}" style="animation-delay:${i * 35}ms"><div><strong>${w.id} · ${esc(w.cust)}</strong> <span class="pill ${w.st === 'paid' ? 'cob' : 'okp'}">${w.st === 'paid' ? t('wPaid') : t('wShip')}</span><p>${esc(w.lines.map(l => `${l.q} × ${pname(l.p)}`).join(', '))} · ${esc(t('pay')[w.pay])} · ${esc(rel(w.t))}</p></div><div class="acts"><b>${money(tot(w))}</b>${w.st === 'paid' ? `<button class="btn sm primary" data-ship="${w.id}">${t('dispatch')}</button>` : ''}</div></div>`).join('') : `<p class="a-muted">${t('noWeb')}</p>`;
  newWeb = null;
};
const webOrder = (lines, cust, wp) => {
  const id = 'W-' + (++S.seq.w), n = Date.now();
  lines = lines.filter(l => S.stock[l.p] >= l.q); if (!lines.length) return null;
  const w = {id, t:n, cust, pay:wp, st:'paid', lines:lines.map(l => ({p:l.p, q:l.q, pr:S.price[l.p], c:S.cost[l.p]}))};
  w.lines.forEach(l => { S.stock[l.p] -= l.q; const m = {t:n, p:l.p, d:-l.q, k:'online', ref:id}; if (!S.stock[l.p]) m.zero = true; S.moves.push(m); });
  S.web.push(w); newWeb = id; save(); return w;
};
const openBuy = id => {
  buying = id; const p = pd(id), sh = $('#phSheet'); sh.hidden = false;
  sh.innerHTML = `<h4>${t('chk')}</h4><p>${esc(p[L])} · ${money(S.price[id])}<br>${t('chkSub')}</p><div class="meth">${WPAYS.map(k => `<button type="button" data-wp="${k}" aria-pressed="${wpay === k}">${esc(t('pay')[k])}</button>`).join('')}</div><button class="btn primary" id="wPay">${esc(t('payBtn')(money(S.price[id])))}</button><button class="btn ghost" id="wCancel">${t('cancel')}</button>`;
  $('#wPay').focus();
};
$('#phSheet').addEventListener('click', e => {
  const b = e.target.closest('[data-wp]'); if (b) { wpay = b.dataset.wp; $$('[data-wp]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (e.target.closest('#wCancel') || e.target.closest('#wDone')) { $('#phSheet').hidden = true; return; }
  if (e.target.closest('#wPay')) {
    const w = webOrder([{p:buying, q:1}], L === 'es' ? 'Cliente de la demo' : 'Demo customer', wpay); if (!w) { $('#phSheet').hidden = true; return; }
    $('#phSheet').innerHTML = `<div class="ok"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke-dasharray="0" style="stroke-dashoffset:0;opacity:.25"/><path d="M7 12.5l3.2 3.2L17 9"/></svg><h4>${t('approved')}</h4><p>${t('approvedSub')}</p><button class="btn primary" id="wDone">${t('done')}</button></div>`;
    renderAll();
  }
});
const liveTick = () => {
  const avail = PROD.filter(p => S.stock[p.id] > 0); if (!avail.length) return;
  const r = Math.random, a = avail[Math.floor(r() * avail.length)], lines = [{p:a.id, q:S.stock[a.id] > 3 && r() < .4 ? 2 : 1}];
  if (r() < .35) { const b = avail[Math.floor(r() * avail.length)]; if (b.id !== a.id) lines.push({p:b.id, q:1}); }
  const w = webOrder(lines, CUST[Math.floor(r() * CUST.length)], WPAYS[Math.floor(r() * WPAYS.length)]);
  if (w) { renderAll(); if (view !== 'online') toast(t('newWeb')(w.id), L === 'es' ? 'Ver' : 'View', () => go('online')); }
};
$('#live').addEventListener('change', e => { clearInterval(liveT); if (e.target.checked) { liveTick(); liveT = setInterval(() => { if (!document.hidden) liveTick(); }, 9000); } });

/* ---------- navegación ---------- */
const VIEWS = ['resumen', 'compras', 'inventario', 'venta', 'online'];
const RENDER = {resumen:renderResumen, compras:renderCompras, inventario:renderInv, venta:renderPos, online:renderShop};
const badges = () => {
  const low = lowList().length, toShip = S.web.filter(w => w.st === 'paid').length, open = S.orders.filter(o => o.st !== 'recv').length;
  const set = (id, n, c) => { const b = $(id); b.hidden = !n; b.textContent = n; b.classList.toggle('c', !!c); };
  set('#lowBadge', low); set('#onBadge', toShip, true); set('#tabBadge', open, true);
};
const go = (v, push = true) => {
  if (!VIEWS.includes(v)) v = 'resumen';
  const changed = v !== view; view = v;
  $$('.a-view').forEach(s => { s.hidden = s.dataset.view !== v; });
  $$('#tabs a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  RENDER[v](); badges();
  if (changed && !tourOn) window.scrollTo({top:0, behavior:'auto'});
};
const renderAll = () => { RENDER[view](); badges(); };
addEventListener('hashchange', () => go(location.hash.slice(1), false));

/* ---------- recorrido ---------- */
const showCase = i => {
  const cs = t('cases'); caseI = (i + cs.length) % cs.length; const [sel, v, title, prob, sol] = cs[caseI];
  go(v);
  $('#sheet').hidden = false; $('#shN').textContent = `${caseI + 1}/${cs.length}`;
  $('#shTitle').textContent = title; $('#shProb').textContent = prob; $('#shSol').textContent = sol;
  requestAnimationFrame(() => { const el = $(sel); if (!el) return; el.scrollIntoView({behavior:RM ? 'auto' : 'smooth', block:innerWidth < 760 ? 'start' : 'center'}); el.classList.remove('a-hl'); void el.offsetWidth; el.classList.add('a-hl'); });
};
const setTour = on => { tourOn = on; $('#tour').setAttribute('aria-pressed', on); if (on) showCase(0); else $('#sheet').hidden = true; };
$('#tour').onclick = () => setTour(!tourOn);
$('#shX').onclick = () => setTour(false);
$('#shPrev').onclick = () => showCase(caseI - 1);
$('#shNext').onclick = () => showCase(caseI + 1);

/* ---------- idioma ---------- */
const ES0 = {};
$$('[data-i]').forEach(el => { ES0[el.dataset.i] = el.textContent; });
const applyLang = () => {
  document.documentElement.lang = L;
  $('#lang').classList.toggle('en', L === 'en'); $$('#lang span').forEach((s, i) => s.classList.toggle('on', (i === 1) === (L === 'en')));
  $$('[data-i]').forEach(el => { const k = el.dataset.i; el.textContent = L === 'en' ? (EN[k] ?? ES0[k]) : ES0[k]; });
  $$('[data-iph]').forEach(el => { el.placeholder = t(el.dataset.iph); });
  $('#reset').setAttribute('aria-label', L === 'es' ? 'Reiniciar demo' : 'Reset demo'); $('#reset').title = $('#reset').getAttribute('aria-label');
  $('#toSite').setAttribute('aria-label', L === 'es' ? 'Ver el sitio' : 'See the site'); $('#toSite').title = $('#toSite').getAttribute('aria-label');
  $('#tabs').setAttribute('aria-label', L === 'es' ? 'Secciones del panel' : 'Panel sections');
  renderAll();
  if (tourOn && !$('#sheet').hidden) { const c = t('cases')[caseI]; $('#shTitle').textContent = c[2]; $('#shProb').textContent = c[3]; $('#shSol').textContent = c[4]; }
};
$('#lang').onclick = () => { L = L === 'es' ? 'en' : 'es'; try { localStorage.setItem('fb-admin-lang', L); } catch (e) {} applyLang(); };
try { if (localStorage.getItem('fb-admin-lang') === 'en') L = 'en'; } catch (e) {}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let el;
  if ((el = q('[data-restock]'))) { buildSuggested(pd(el.dataset.restock).sup); return; }
  if (q('#suggestAll') || q('#suggestBtn')) { buildSuggested(); return; }
  if ((el = q('[data-sup]'))) { supSel = el.dataset.sup; $$('.a-sup').forEach(b => b.setAttribute('aria-pressed', b === el)); renderBuilder(); if (innerWidth < 900) $('#builder').scrollIntoView({behavior:RM ? 'auto' : 'smooth', block:'start'}); return; }
  if ((el = q('[data-po]'))) { setQ(el.dataset.po, +el.dataset.d); return; }
  if (q('#clearPo')) { drafts[supSel] = {}; renderCompras(); return; }
  if (q('#send')) { sp(supSel).kind === 'cart' ? checkoutCart() : checkoutMail(); return; }
  if ((el = q('[data-recv]'))) { receive(el.dataset.recv); return; }
  if ((el = q('[data-viewpo]'))) { viewPo(el.dataset.viewpo); return; }
  if ((el = q('[data-f]'))) { invF = el.dataset.f; renderInv(); return; }
  if ((el = q('[data-sell]'))) { addCart(el.dataset.sell, 1, el); return; }
  if ((el = q('[data-cq]'))) { addCart(el.dataset.cq, +el.dataset.d); return; }
  if ((el = q('[data-pay]'))) { pay = el.dataset.pay; renderCart(); return; }
  if ((el = q('[data-cash]'))) { cashGiven = +el.dataset.cash; renderCart(); return; }
  if (q('#charge')) { charge(); return; }
  if ((el = q('[data-buy]'))) { openBuy(el.dataset.buy); return; }
  if ((el = q('[data-ship]'))) { const w = S.web.find(x => x.id === el.dataset.ship); w.st = 'ship'; save(); renderAll(); return; }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#modal').hidden) closeModal(); else if (!$('#phSheet').hidden) $('#phSheet').hidden = true; else if (tourOn) setTour(false);
});
$('#reset').onclick = () => { S = seed(); drafts = {}; cart = {}; save(); $('#receipt').innerHTML = ''; renderAll(); toast(t('resetT')); };

/* ---------- colores de la marca (los mismos que eligió en el sitio) ---------- */
const C = {
  rgb: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex: rgb => '#' + rgb.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join(''),
  hsl: h => { let [r, g, b] = C.rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, ss = 0; if (mx !== mn) { const d = mx - mn; ss = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; } return [hh, ss, l]; },
  fromHsl: (h, s, l) => { l = Math.min(1, Math.max(0, l)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = x => { x = (x + 1) % 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < .5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; }; return C.hex([f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => v * 255)); },
  lum: h => { const [r, g, b] = C.rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; },
  ratio: (a, b) => { const x = C.lum(a), y = C.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
  reach: (h, against, min, dir) => { let [hh, ss, l] = C.hsl(h), out = h; for (let i = 0; i < 40 && C.ratio(out, against) < min; i++) { l += dir * .02; out = C.fromHsl(hh, ss, l); } return out; }
};
try {
  const b = JSON.parse(localStorage.getItem('fb-brand') || 'null'), ok = v => /^#[0-9a-f]{6}$/i.test(v + '');
  if (b && ok(b.bg) && ok(b.acc) && ok(b.det)) {
    const ink = '#1b0b0d'; let [h, s0, l] = C.hsl(b.bg); const s = Math.min(s0, .75), l2 = Math.min(.28, Math.max(.07, l)), ox = C.fromHsl(h, s, l2); const [ah, as, al] = C.hsl(b.acc);
    const v = {'--ox':ox, '--ox2':C.fromHsl(h, s, l2 * .68), '--ox3':C.fromHsl(h, s, Math.min(.4, l2 * 1.28 + .02)), '--ox-deep':C.fromHsl(h, s, l2 * .3), '--cob':b.acc, '--cob2':C.fromHsl(ah, as, al - .08), '--cob-rgb':C.rgb(b.acc).join(','), '--on-cob':C.ratio('#ffffff', b.acc) >= 3 ? '#ffffff' : ink, '--cob-ink':C.reach(b.acc, '#fffaf3', 4.5, -1), '--link':C.reach(b.acc, ox, 4.5, 1), '--red':b.det, '--red-rgb':C.rgb(b.det).join(','), '--on-red':C.ratio('#ffffff', b.det) >= 3 ? '#ffffff' : ink, '--red-soft':C.reach(C.fromHsl(...C.hsl(b.det).slice(0, 2), Math.max(.7, C.hsl(b.det)[2])), ox, 4.5, 1)};
    Object.entries(v).forEach(([k, x]) => document.documentElement.style.setProperty(k, x));
  }
} catch (e) {}

/* ---------- inicio ---------- */
view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'resumen';
applyLang();
go(view, false);
setInterval(() => { if (!document.hidden && $('#modal').hidden) renderAll(); }, 60000);
}
