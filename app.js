(() => {
  const rawProducts = Array.isArray(window.PRATEAR_PRODUCTS) ? window.PRATEAR_PRODUCTS : [];
  const normalizeText = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function storefrontCategory(product){
    const name = normalizeText(product.name);
    if (/^pingente\b/.test(name) && !['003657.29', '003658.29'].includes(product.sku)) return null;
    return product.category || null;
  }
  const squarePairs = rawProducts.filter(p => p.sku === 'BRI50-M' || p.sku === 'BRI50-G');
  const orderablePairs = squarePairs.filter(p => Number(p.stock) > 0);
  const aparecidaEarringSku = 'NOV-11237.03';
  const aparecidaNecklaces = ['NOV-KIT-14427.03', 'NOV-KIT-14426.03'];
  const catalogProducts = rawProducts.filter(p => !squarePairs.includes(p)).map(p =>
    p.sku === aparecidaEarringSku && Number(p.price) === 125
      ? {...p, price: 95, regularPrice: 95}
      : p
  );
  if (orderablePairs.length) {
    const cover = [...orderablePairs].sort((a, b) => a.price - b.price)[0];
    catalogProducts.push({
      ...cover, id: 'bri50-pares', sku: '', regularPrice: cover.price,
      name: 'Brincos de Pino Quadrados com Filete Cravejado em Prata 925',
      description: 'Escolha um par tamanho M ou G. A foto mostra os tamanhos para comparação.',
      variants: orderablePairs.map(p => p.sku.slice(-1)).sort((a, b) => b.localeCompare(a)),
      squareOptions: Object.fromEntries(orderablePairs.map(p => [p.sku.slice(-1), p]))
    });
  }
  const products = catalogProducts.map(p => ({...p, category: storefrontCategory(p)})).filter(p => p.category);
  const $ = (id) => document.getElementById(id);
  const brl = (v) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const phone = '5563981299391';
  let activeCategory = null;
  let currentProduct = null;
  const trioCatalog = {
    'NOV-12626.01': {'Par P':100, 'Par M':150, 'Par G':200, 'Trio completo':400},
    'FEN-2786-ARG-CRAV': {'Par P':65, 'Par M':90, 'Par G':120, 'Trio completo':250},
    'NOV-14066.01': {'Par P':100, 'Par M':150, 'Par G':200, 'Trio completo':400},
    'NOV-12151.01': {'Par P':80, 'Par M':100, 'Par G':150, 'Trio completo':300},
    'NOV-12651.01': {'Par P':50, 'Par M':70, 'Par G':90, 'Trio completo':190},
    'BRI46': {'Par P':50, 'Par M':70, 'Par G':90, 'Trio completo':190},
    'PRT-TRIO-ARG-QUAD-261217': {'Par P':130, 'Par M':150, 'Par G':180, 'Trio completo':410},
    'PRT-TRIO-ARG-LISA-261224': {'Par P':100, 'Par M':150, 'Par G':200, 'Trio completo':400}
  };
  const optionsFor = product => trioCatalog[product?.sku];
  const trioPrice = (product, option) => optionsFor(product)?.[option];
  const colorStock = (product, variant) => {
    const stock = product?.colorStock?.[variant];
    return Number.isFinite(stock) ? Math.min(stock, Number(product.stock) || 0) : null;
  };
  function trioCapacity(sku, option, stock, excludeKey) {
    const used = size => cart.filter(item => item.sku === sku && item.key !== excludeKey &&
      (item.variant === size || item.variant === 'Trio completo')).reduce((total, item) => total + item.qty, 0);
    const committed = option === 'Trio completo' ? Math.max(...['Par P','Par M','Par G'].map(used)) : used(option);
    return Math.max(0, stock - committed);
  }
  let cart = loadCart().filter(item => !optionsFor(item) || trioPrice(item, item.variant));
  for (const item of cart) {
    const colorProduct = products.find(p => String(p.id) === String(item.id) && p.colorStock);
    const colorAvailable = colorStock(colorProduct, item.variant);
    if (colorAvailable !== null) {
      item.stock = colorAvailable;
      item.qty = Math.min(item.qty, colorAvailable);
      item.price = colorProduct.price;
    }
    if (item.sku === aparecidaEarringSku) {
      const current = products.find(p => p.sku === item.sku);
      if (current) item.price = Number(current.price);
    }
    if (optionsFor(item)) {
      item.price = trioPrice(item, item.variant);
      item.stock = Number(products.find(p => p.sku === item.sku)?.stock) || 0;
    }
  }

  cart = cart.filter(item => item.qty > 0);

  const categoryOrder = ['Brincos','Colares','Anéis','Pulseiras','Conjuntos','Infantil','Masculino','Piercings','Tornozeleiras','Acessórios'];
  const categories = categoryOrder.filter(c => products.some(p => p.category === c));
  if (activeCategory && !categories.includes(activeCategory)) activeCategory = null;

  function loadCart(){
    try { return JSON.parse(localStorage.getItem('pratear_cart_v1')) || []; }
    catch { return []; }
  }
  function saveCart(){ localStorage.setItem('pratear_cart_v1', JSON.stringify(cart)); updateCartUI(); }
  function validImage(p){ return (p.images && p.images[0]) || 'logo.png'; }
  function isSale(p){ return Number(p.regularPrice) > Number(p.price); }
  function available(p){ return Number(p.stock) > 0; }

  function productCard(p){
    return `<article class="card" role="button" tabindex="0" data-product="${esc(p.id)}" aria-label="Abrir ${esc(p.name)}">
      <div class="photo"><img loading="lazy" src="${esc(validImage(p))}" alt="${esc(p.name)}" onerror="this.src='logo.png';this.style.objectFit='contain';this.style.padding='22%';">
      <span class="badge">${esc(p.category)}</span>${isSale(p)?'<span class="badge sale">Oferta</span>':''}${!available(p)?'<span class="soldout">Indisponível</span>':''}</div>
      <h3>${esc(p.name)}</h3>
      <div class="price-row"><div class="price">${optionsFor(p) ? "A partir de " + brl(optionsFor(p)["Par P"]) : (p.squareOptions && p.variants.length > 1 ? "A partir de " : "") + brl(p.price)}</div>${isSale(p)?`<div class="regular">${brl(p.regularPrice)}</div>`:''}</div>
    </article>`;
  }

  function bindCards(container){
    container.querySelectorAll('[data-product]').forEach(el => {
      const open = () => openProduct(el.dataset.product);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){e.preventDefault();open();} });
    });
  }

  function renderFeatured(){
    const alvorarSkus = [
      '004540', '003883', '002768', '004434.29', '002441', '003080', '003083', '003684',
      '004999.29', '003070', '005043', '005044', '006059', '003114', '003627'
    ];
    const productsBySlug = new Map(products.map(product => [product.slug, product]));
    const featured = alvorarSkus
      .map(sku => productsBySlug.get('alvorar-' + sku.replace('.', '-')))
      .filter(Boolean);
    $('featured').innerHTML = featured.map(productCard).join('');
    bindCards($('featured'));
  }
  function renderCategories(){
    $('categories').innerHTML = categories.map(c=>`<button class="chip ${c===activeCategory?'active':''}" data-category="${esc(c)}" aria-expanded="${c===activeCategory?'true':'false'}">${esc(c)}</button>`).join('');
    $('categories').querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{
      activeCategory = btn.dataset.category;
      $('catalogContent').hidden = false;
      $('categoryHint').hidden = true;
      $('busca').value = '';
      $('sort').value = 'featured';
      renderCategories();
      renderProducts();
      setTimeout(() => $('catalogContent').scrollIntoView({behavior:'smooth', block:'start'}), 50);
    }));
  }
  // Agrupa as capas da mesma sessão ou com o mesmo cenário na vitrine.
  const coverGroups = {
    caixaVerde: ['4833409', '4833403', '3747566', '4833383', '4833363', '4124014', '4123999', '3725611', '3747565', '5488030', '5488031', '5488024', '5488025', '4833344'],
    expositorBranco: ['3725617', '3747560', '4123994', '4124008', '4124009', '4124049', '4833305', '4117166', '5181466', '5181755', '5181760', '5181776', '5181778', '5181781', '5181788', '5451663', '3725604'],
    almofada: ['5177742', '5177747', '5177753', '5177756', '5177758', '5177762', '5177780', '5177783', '5177785', '5177787', '5177823'],
    expositorEditorial: ['5157267', '5488014', '4096669', '4792270', '4792287', '5488015', '5488017', '5488018', '5488020', '5488019', '5488021', '5488023'],
    joiaNoCorpo: ['5157288', '5157293', '5157295', '5157298', '5157308', '5157319', '3748966', '4081953', '4082516', '4102783', '3783910', '3783931', '4131519', '4792318', '5488016', '5488022'],
    fundoVerde: ['4611717', '3725610', '3725612', '3725614', '3725615', '4833415', '5478875', '5478876', '5478877', '5478878', '5478880', '5478881', '5478885', '5478887', '5478888', '5478890']
  };
  const coverOrder = ['caixaVerde', 'expositorEditorial', 'joiaNoCorpo', 'fundoVerde', 'almofada', 'expositorBranco', 'fundoBranco'];
  const coverRankByProduct = new Map(
    coverOrder.flatMap((group, rank) => (coverGroups[group] || []).map(id => [id, rank]))
  );
  const defaultCoverRank = coverOrder.indexOf('fundoBranco');

  function filteredProducts(){
    if (!activeCategory) return [];
    const q = $('busca').value.toLowerCase().trim();
    let list = products.filter(p => p.category===activeCategory && (!q || `${p.name} ${p.description||''} ${p.sku||''}`.toLowerCase().includes(q)));
    const sort = $('sort').value;
    if(sort==='featured') list.sort((a,b) =>
      (coverRankByProduct.get(String(a.id)) ?? defaultCoverRank) - (coverRankByProduct.get(String(b.id)) ?? defaultCoverRank));
    if(sort==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(sort==='price-desc') list.sort((a,b)=>b.price-a.price);
    if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
    return list;
  }
  function renderProducts(){
    const list = filteredProducts();
    $('resultCount').textContent = `${list.length} ${list.length===1?'joia':'joias'}`;
    $('products').innerHTML = list.length ? list.map(productCard).join('') : '<div class="empty">Nenhuma joia encontrada.</div>';
    bindCards($('products'));
  }

  function openOverlay(){ $('overlay').classList.add('open'); document.body.classList.add('no-scroll'); }
  function syncOverlay(){
    const any = $('modal').classList.contains('open') || $('cartDrawer').classList.contains('open') || $('mobilePanel').classList.contains('open');
    $('overlay').classList.toggle('open', any); document.body.classList.toggle('no-scroll', any);
  }
  function renderAparecidaSuggestions(product) {
    let section = $('aparecidaSuggestions');
    if (!section) {
      section = document.createElement('section');
      section.id = 'aparecidaSuggestions';
      section.setAttribute('aria-label', 'Combine com');
      $('stockNote').after(section);
    }
    if (['003657.29', '003658.29'].includes(product.sku)) {
      const chain = products.find(p => p.sku === 'NOV-61002.00' && available(p));
      section.replaceChildren();
      section.hidden = !chain || !available(product);
      if (section.hidden) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = 'Adicionar com Veneziana 45 cm · ' + brl(product.price + chain.price);
      button.addEventListener('click', () => addPendantWithChain(product, chain));
      section.append(button);
      return;
    }
    const necklaces = product.sku === aparecidaEarringSku
      ? aparecidaNecklaces.map(sku => products.find(p => p.sku === sku)).filter(p => p && available(p))
      : [];
    section.hidden = !necklaces.length;
    section.innerHTML = necklaces.length ? '<p><strong>Combine com</strong></p>' +
      necklaces.map(p => `<button type="button" class="btn" data-suggestion="${esc(p.id)}">${esc(p.name)} · ${brl(p.price)}</button>`).join(' ') : '';
    for (const button of section.querySelectorAll('[data-suggestion]')) {
      button.addEventListener('click', () => {
        openProduct(button.dataset.suggestion);
        $('modalClose').focus();
      });
    }
  }
  function openProduct(id){
    const p = products.find(x => String(x.id)===String(id)); if(!p) return;
    currentProduct = p;
    $('modalImage').src = validImage(p); $('modalImage').alt = p.name;
    $('modalName').textContent = p.name; $('modalCategory').textContent = p.category || 'Pratear';
    $('modalPrice').textContent = brl(p.price); $('modalRegular').textContent = isSale(p) ? brl(p.regularPrice) : '';
    $('modalDesc').textContent = p.description || 'Joia em Prata 925 selecionada pela Pratear.';
    $('modalMeta').innerHTML = `Prata 925<br>Garantia vitalícia de autenticidade${p.sku?`<br>SKU: ${esc(p.sku)}`:''}`;
    $('thumbs').innerHTML = (p.images||[]).map(u=>`<img src="${esc(u)}" alt="${esc(p.name)}" onerror="this.style.display='none'">`).join('');
    $('thumbs').querySelectorAll('img').forEach(img=>img.addEventListener('click',()=>{$('modalImage').src=img.src;}));
    const variants = optionsFor(p) ? Object.keys(optionsFor(p)) :
      (Array.isArray(p.variants) ? p.variants.filter(Boolean) : []);
    if (normalizeText(p.category) === 'aneis' && variants.every(v => /^\d+$/.test(String(v)))) {
      variants.sort((a, b) => Number(a) - Number(b));
    }
    if (p.squareOptions && p.variants.length > 1) $('modalPrice').textContent = 'A partir de ' + brl(p.price);
    if (optionsFor(p)) {
      $('modalPrice').textContent = 'A partir de ' + brl(trioPrice(p, 'Par P'));
      $('modalRegular').textContent = '';
      $('modalDesc').textContent = p.sku === 'PRT-TRIO-ARG-LISA-261224' && p.description ? p.description : 'Escolha um par avulso ou o trio completo em Prata 925.';
    }
    $('variantField').hidden = variants.length===0;
    $('variantField').querySelector('label').textContent = p.colorStock ? 'Escolha a cor' : 'Escolha a numeração / variação';
    $('variantSelect').innerHTML = variants.length ? `<option value="">Selecione</option>${variants.map(v=>`<option value="${esc(v)}"${colorStock(p, v) === 0 ? ' disabled' : ''}>${esc(v)}${optionsFor(p) ? " · " + brl(trioPrice(p, v)) : p.squareOptions ? " · " + brl(p.squareOptions[v].price) : colorStock(p, v) === 0 ? " · Indisponível" : ""}</option>`).join('')}` : '';
    $('qtyInput').value = 1; $('qtyInput').max = Math.max(1, Number(p.stock)||1);
    $('stockNote').textContent = available(p) ? `${p.stock} unidade${Number(p.stock)===1?'':'s'} disponível${Number(p.stock)===1?'':'is'}.` : 'Produto indisponível no momento.';
    if (p.sku === 'PRT-TRIO-ARG-LISA-261224' && available(p)) $('stockNote').textContent = Number(p.stock) === 1 ? '1 par disponível de cada tamanho. O trio usa os mesmos pares.' : `${p.stock} pares disponíveis de cada tamanho.`;
    $('addToCart').disabled = !available(p); $('addToCart').textContent = available(p) ? 'Adicionar ao carrinho' : 'Indisponível';
    renderAparecidaSuggestions(p);
    $('modal').classList.add('open'); openOverlay();
  }
  function closeModal(){ $('modal').classList.remove('open'); currentProduct=null; syncOverlay(); }

  function addCurrentToCart(){
    if(!currentProduct || !available(currentProduct)) return;
    const variants = optionsFor(currentProduct) ? Object.keys(optionsFor(currentProduct)) : (Array.isArray(currentProduct.variants)?currentProduct.variants.filter(Boolean):[]);
    const variant = variants.length ? $('variantSelect').value : '';
    if(variants.length && !variant){ showToast('Escolha a numeração ou variação.'); $('variantSelect').focus(); return; }
    let qty = Math.max(1, Number($('qtyInput').value)||1); qty = Math.min(qty, Number(currentProduct.stock)||qty);
    const pair = currentProduct.squareOptions?.[variant];
    if (pair) qty = Math.min(Math.max(1, Number($('qtyInput').value) || 1), Number(pair.stock));
    const optionPrice = trioPrice(currentProduct, variant);
    const key = pair ? `${pair.id}::` : `${currentProduct.id}::${variant}`;
    const existing = cart.find(i=>i.key===key);
    const selectedColorStock = colorStock(currentProduct, variant);
    const stock = Number(pair?.stock ?? selectedColorStock ?? currentProduct.stock);
    if (selectedColorStock !== null) {
      const remaining = stock - (existing?.qty || 0);
      if (remaining < 1) { showToast('Quantidade indisponível para esta cor.'); return; }
      qty = Math.min(qty, remaining);
    }
    if (optionPrice !== undefined) {
      const remaining = trioCapacity(currentProduct.sku, variant, stock);
      if (remaining < 1) { showToast('O trio e os pares usam o mesmo estoque. Ajuste seu carrinho.'); return; }
      qty = Math.min(qty, remaining);
    }
    if(existing) existing.qty = Math.min(existing.qty + qty, stock);
    else cart.push({key,id:String(pair?.id ?? currentProduct.id),name:currentProduct.name,sku:pair?.sku ?? (currentProduct.sku||''),price:pair?.price ?? optionPrice ?? (Number(currentProduct.price)||0),image:currentProduct.colorImages?.[variant] || validImage(currentProduct),variant,qty,stock});
    saveCart(); closeModal(); openCart(); showToast('Joia adicionada ao pedido.');
  }

  function addPendantWithChain(pendant, chain) {
    const qty = Math.max(1, Math.floor(Number($('qtyInput').value) || 1));
    const pieces = [pendant, chain].map(product => {
      const key = String(product.id) + '::';
      return { product, key, existing: cart.find(item => item.key === key) };
    });
    if (pieces.some(({product, existing}) => qty + (existing?.qty ?? 0) > product.stock)) {
      showToast('Quantidade indisponível para a composição. Confira seu carrinho.');
      return;
    }
    for (const {product, key, existing} of pieces) {
      if (existing) {
        existing.qty += qty;
        existing.price = product.price;
        existing.stock = product.stock;
      } else {
        cart.push({key, id:String(product.id), name:product.name, sku:product.sku,
          price:product.price, image:validImage(product), variant:'', qty, stock:product.stock});
      }
    }
    saveCart(); closeModal(); openCart(); showToast('Composição adicionada ao pedido.');
  }

  function cartTotal(){ return cart.reduce((sum,i)=>sum+i.price*i.qty,0); }
  function updateCartUI(){
    const count = cart.reduce((s,i)=>s+i.qty,0); $('cartCount').textContent=count; $('cartCount').style.display=count?'grid':'none';
    if(!cart.length){ $('cartItems').innerHTML='<div class="drawer-empty">Seu carrinho está vazio.<br><small>Escolha suas joias no catálogo.</small></div>'; }
    else $('cartItems').innerHTML = cart.map(i=>`<div class="cart-item"><img src="${esc(i.image)}" alt="${esc(i.name)}" onerror="this.src='logo.png';this.style.objectFit='contain';this.style.padding='18%'"><div><h4>${esc(i.name)}</h4><small>${i.variant?`Variação: ${esc(i.variant)} · `:''}${i.sku?`SKU: ${esc(i.sku)}`:''}</small><div class="mini-price">${brl(i.price*i.qty)}</div><div class="cart-actions"><button data-dec="${esc(i.key)}">−</button><span>${i.qty}</span><button data-inc="${esc(i.key)}">+</button><button class="remove" data-remove="${esc(i.key)}">remover</button></div></div><div></div></div>`).join('');
    $('cartSubtotal').textContent = brl(cartTotal()); $('checkoutBtn').disabled = !cart.length;
    $('cartItems').querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>changeQty(b.dataset.dec,-1)));
    $('cartItems').querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>changeQty(b.dataset.inc,1)));
    $('cartItems').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeItem(b.dataset.remove)));
  }
  function changeQty(key,delta){ const i=cart.find(x=>x.key===key); if(!i)return; const max = optionsFor(i) ? trioCapacity(i.sku,i.variant,i.stock,i.key) : i.stock||99; i.qty=Math.max(1,Math.min(max,i.qty+delta)); saveCart(); }
  function removeItem(key){ cart=cart.filter(i=>i.key!==key); saveCart(); }
  function openCart(){ $('cartDrawer').classList.add('open'); $('mobilePanel').classList.remove('open'); openOverlay(); }
  function closeCart(){ $('cartDrawer').classList.remove('open'); syncOverlay(); }
  function checkout(){
    if(!cart.length) return;
    const lines = cart.map((i,idx)=>`${idx+1}. ${i.name}${i.variant?` — variação ${i.variant}`:''}\n   ${i.qty}x ${brl(i.price)} = ${brl(i.price*i.qty)}${i.sku?`\n   SKU: ${i.sku}`:''}`);
    const msg = `Olá! Montei meu pedido no catálogo da Pratear:\n\n${lines.join('\n\n')}\n\nSubtotal: ${brl(cartTotal())}\n\nGostaria de finalizar a compra. ✨`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,'_blank','noopener');
  }
  function showToast(msg){ const t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>t.classList.remove('show'),2200); }
  function openMenu(){ $('mobilePanel').classList.add('open'); openOverlay(); }
  function closeMenu(){ $('mobilePanel').classList.remove('open'); syncOverlay(); }

  $('busca').addEventListener('input',renderProducts); $('sort').addEventListener('change',renderProducts);
  $('searchBtn').addEventListener('click',()=>{ $('catalogo').scrollIntoView({behavior:'smooth'}); });
  $('cartBtn').addEventListener('click',openCart); $('mobileCartBtn').addEventListener('click',openCart); $('cartClose').addEventListener('click',closeCart);
  $('menuBtn').addEventListener('click',openMenu); $('menuClose').addEventListener('click',closeMenu); document.querySelectorAll('[data-close-menu]').forEach(a=>a.addEventListener('click',closeMenu));
  $('variantSelect').addEventListener('change', () => {
    if (currentProduct?.colorStock) {
      const variant = $('variantSelect').value;
      const stock = colorStock(currentProduct, variant) ?? Number(currentProduct.stock);
      $('qtyInput').max = Math.max(1, stock);
      $('qtyInput').value = 1;
      $('stockNote').textContent = stock > 0 ? `${stock} unidade${stock === 1 ? '' : 's'} disponível${stock === 1 ? '' : 'is'}.` : 'Cor indisponível no momento.';
      $('addToCart').disabled = stock <= 0;
      $('modalImage').src = currentProduct.colorImages?.[variant] || validImage(currentProduct);
      return;
    }
    if (currentProduct?.squareOptions) {
      const pair = currentProduct.squareOptions[$('variantSelect').value];
      $('modalPrice').textContent = pair ? brl(pair.price) :
        (currentProduct.variants.length > 1 ? 'A partir de ' : '') + brl(currentProduct.price);
      $('qtyInput').max = pair ? pair.stock : currentProduct.stock;
      $('qtyInput').value = 1;
      return;
    }
    if (!optionsFor(currentProduct)) return;
    const price = trioPrice(currentProduct, $('variantSelect').value);
    $('modalPrice').textContent = price === undefined ? 'A partir de ' + brl(trioPrice(currentProduct, 'Par P')) : brl(price);
  });
  $('modalClose').addEventListener('click',closeModal); $('addToCart').addEventListener('click',addCurrentToCart); $('checkoutBtn').addEventListener('click',checkout);
  $('overlay').addEventListener('click',()=>{ closeModal(); closeCart(); closeMenu(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ closeModal(); closeCart(); closeMenu(); }});

  renderFeatured(); renderCategories(); updateCartUI();
  const productSlug = new URLSearchParams(window.location.search).get('produto');
  const linkedProduct = productSlug && products.find(product => product.slug === productSlug);
  if (linkedProduct) openProduct(linkedProduct.id);
})();


// Cálculo automático de frete via endpoint seguro /api/frete (SuperFrete).
const freightForm = document.getElementById('freightForm');
const freightCep = document.getElementById('freightCep');
const freightButton = document.getElementById('freightButton');
const freightResults = document.getElementById('freightResults');
const safeText = value => String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
const moneyFreight = value => {
  const n = Number(String(value ?? 0).replace(',', '.'));
  return Number.isFinite(n) ? n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : String(value ?? '');
};
if (freightCep) {
  freightCep.addEventListener('input', () => {
    const digits = freightCep.value.replace(/\D/g, '').slice(0, 8);
    freightCep.value = digits.length > 5 ? `${digits.slice(0,5)}-${digits.slice(5)}` : digits;
  });
}
function renderFreightOptions(options){
  if (!freightResults) return;
  const valid = Array.isArray(options) ? options.filter(o => !o.error && (o.price || o.custom_price || o.discount)) : [];
  if (!valid.length) {
    freightResults.innerHTML = '<p class="freight-message">Não encontramos uma opção automática para este CEP. Fale conosco pelo WhatsApp para confirmarmos a melhor forma de envio.</p>';
    return;
  }
  freightResults.innerHTML = `<div class="freight-options">${valid.map(o=>{
    const name = o.name || o.service || o.company?.name || 'Entrega';
    const price = o.custom_price || o.price || o.discount || 0;
    const days = o.custom_delivery_time ?? o.delivery_time ?? o.delivery_range?.max ?? o.delivery_range?.min;
    return `<article class="freight-option"><div><strong>${safeText(name)}</strong><span>${days ? `Prazo estimado: ${safeText(days)} dia${Number(days)===1?'':'s'}` : 'Prazo informado pela transportadora'}</span></div><b>${moneyFreight(price)}</b></article>`;
  }).join('')}</div><small class="freight-disclaimer">Valores e prazos fornecidos pela SuperFrete e sujeitos à disponibilidade da transportadora.</small>`;
}
if (freightForm) {
  freightForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const cep = (freightCep?.value || '').replace(/\D/g, '');
    if (cep.length !== 8) {
      if (freightResults) freightResults.innerHTML = '<p class="freight-error">Digite um CEP válido com 8 números.</p>';
      freightCep?.focus();
      return;
    }
    if (window.location.protocol === 'file:') {
      if (freightResults) freightResults.innerHTML = '<p class="freight-message">O cálculo automático da SuperFrete será testado quando o site estiver publicado com o token seguro. Nesta versão local, o restante da loja funciona normalmente.</p>';
      return;
    }
    freightButton.disabled = true;
    freightButton.textContent = 'Calculando...';
    freightResults.innerHTML = '<p class="freight-loading">Buscando as melhores opções de envio...</p>';
    try {
      const response = await fetch('/api/frete', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cep})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(data?.message || 'Não foi possível calcular o frete.');
      renderFreightOptions(data);
    } catch (err) {
      const msg = safeText(err.message || 'Não foi possível calcular o frete agora.');
      const wa = encodeURIComponent(`Olá! Gostaria de consultar o frete para o CEP ${freightCep.value}.`);
      freightResults.innerHTML = `<p class="freight-error">${msg}</p><a class="text-link" target="_blank" rel="noopener" href="https://wa.me/5563981299391?text=${wa}">Consultar pelo WhatsApp →</a>`;
    } finally {
      freightButton.disabled = false;
      freightButton.textContent = 'Calcular frete';
    }
  });
}
