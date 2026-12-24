(async () => {
  const fallback = Array.isArray(window.PRATEAR_PRODUCTS)
    ? window.PRATEAR_PRODUCTS
    : [];

  const loadApp = () => {
    const script = document.createElement('script');
    script.src = 'app.js';
    document.body.appendChild(script);
  };

  try {
    const cfg = window.PRATEAR_SUPABASE;

    if (!cfg?.url || !cfg?.key) {
      throw new Error('Configuração do Supabase ausente.');
    }

    const headers = {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`
    };

    const api = `${cfg.url}/rest/v1`;

    const [produtosRes, categoriasRes, imagensRes, variacoesRes] =
      await Promise.all([
        fetch(`${api}/produtos?select=*&ativo=eq.true`, { headers }),
        fetch(`${api}/categorias?select=*&ativa=eq.true&order=ordem.asc`, { headers }),
        fetch(`${api}/produto_imagens?select=*&order=ordem.asc`, { headers }),
        fetch(`${api}/produto_variacoes?select=*&ativa=eq.true`, { headers })
      ]);

    if (
      !produtosRes.ok ||
      !categoriasRes.ok ||
      !imagensRes.ok ||
      !variacoesRes.ok
    ) {
      throw new Error('Falha ao consultar o catálogo no Supabase.');
    }

    const [produtos, categorias, imagens, variacoes] =
      await Promise.all([
        produtosRes.json(),
        categoriasRes.json(),
        imagensRes.json(),
        variacoesRes.json()
      ]);

    const categoriasPorId = Object.fromEntries(
      categorias.map(c => [String(c.id), c.nome])
    );

    const imagensPorProduto = {};
    imagens.forEach(img => {
      const id = String(img.produto_id);
      if (!imagensPorProduto[id]) imagensPorProduto[id] = [];
      imagensPorProduto[id].push(img);
    });

    Object.values(imagensPorProduto).forEach(lista => {
      lista.sort((a, b) => {
        if (a.principal && !b.principal) return -1;
        if (!a.principal && b.principal) return 1;
        return Number(a.ordem || 0) - Number(b.ordem || 0);
      });
    });

    const variacoesPorProduto = {};
    const estoqueCorPorProduto = Object.create(null);
    variacoes.forEach(v => {
      const id = String(v.produto_id);
      if (!variacoesPorProduto[id]) variacoesPorProduto[id] = [];
      variacoesPorProduto[id].push(String(v.valor));
      // A cor pode ter estoque individual informado no catálogo.
      if (String(v.nome).trim().toLowerCase() === 'cor' && v.estoque != null) {
        if (!estoqueCorPorProduto[id]) estoqueCorPorProduto[id] = Object.create(null);
        estoqueCorPorProduto[id][String(v.valor)] = Number(v.estoque);
      }
    });

    window.PRATEAR_PRODUCTS = produtos.map(p => {
      const precoNormal = Number(p.preco || 0);
      const precoPromo =
        p.preco_promocional !== null &&
        p.preco_promocional !== undefined
          ? Number(p.preco_promocional)
          : null;

      return {
        id: String(p.id),
        slug: p.slug || '',
        name: p.nome || '',
        category: categoriasPorId[String(p.categoria_id)] || '',
        price: precoPromo !== null ? precoPromo : precoNormal,
        regularPrice: precoNormal,
        description: p.descricao || '',
        sku: p.sku || '',
        stock: Number(p.estoque || 0),
        images: (imagensPorProduto[String(p.id)] || []).map(img => img.url),
        variants: variacoesPorProduto[String(p.id)] || [],
        colorStock: estoqueCorPorProduto[String(p.id)] || null,
        colorImages: Object.fromEntries(Object.keys(estoqueCorPorProduto[String(p.id)] || {}).map(cor => [cor,
          (imagensPorProduto[String(p.id)] || []).find(img => img.texto_alternativo === 'Cor: ' + cor)?.url
        ]).filter(([, url]) => Boolean(url))),
        aura: Boolean(p.aura),
        featured: Boolean(p.destaque)
      };
    });

    console.info(
      `[Pratear] Catálogo Supabase carregado: ${window.PRATEAR_PRODUCTS.length} produtos`
    );
  } catch (erro) {
    console.warn(
      '[Pratear] Supabase indisponível. Usando catálogo local.',
      erro
    );

    window.PRATEAR_PRODUCTS = fallback;
  }

  loadApp();
})();
