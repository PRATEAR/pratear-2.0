"use client";

import { useMemo, useState } from "react";

const WHATSAPP = "5563981299391";

function currency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(value || 0);
}

export default function Storefront({ products }) {
  const categories = useMemo(
    () => ["Todos", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [activeImage, setActiveImage] = useState("");

  const filtered = useMemo(() => {
    const term = query.toLowerCase().trim();
    return products.filter((product) => {
      const categoryMatches = category === "Todos" || product.category === category;
      const textMatches =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term);
      return categoryMatches && textMatches;
    });
  }, [products, category, query]);

  function openProduct(product) {
    setSelected(product);
    setActiveImage(product.images[0]);
    document.body.style.overflow = "hidden";
  }

  function closeProduct() {
    setSelected(null);
    document.body.style.overflow = "";
  }

  const featured = products.slice(0, 8);

  return (
    <>
      <div className="topbar">
        Prata 925 • Garantia vitalícia de autenticidade • Envio para todo o Brasil
      </div>

      <header className="header">
        <div className="nav">
          <nav className="desktopMenu">
            <a href="#lancamentos">Lançamentos</a>
            <a href="#catalogo">Coleções</a>
            <a href="#essencia">Nossa essência</a>
          </nav>

          <a className="brand" href="#top" aria-label="Pratear">
            <img src="/logo.png" alt="" />
            <span>PRATEAR</span>
          </a>

          <div className="navActions">
            <a href="#catalogo" aria-label="Buscar">⌕</a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              ◌
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="heroContent">
            <span className="eyebrow">Joias para todos os dias</span>
            <h1>Sua luz.<br />Sua essência.</h1>
            <p>
              Peças marcantes em Prata 925 para transformar o cotidiano e
              despertar aquela sensação boa de se sentir ainda mais bonita.
            </p>
            <a className="button primary" href="#catalogo">
              Conheça a coleção
            </a>
          </div>
        </section>

        <section id="lancamentos" className="section">
          <div className="container">
            <div className="sectionHeader">
              <div>
                <span className="eyebrow">Seleção Pratear</span>
                <h2>Lançamentos</h2>
              </div>
              <p>
                Joias que chegam para ocupar espaço, iluminar a rotina e
                acompanhar cada versão de você.
              </p>
            </div>

            <div className="productGrid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} onClick={openProduct} />
              ))}
            </div>
          </div>
        </section>

        <section id="catalogo" className="section">
          <div className="container">
            <div className="sectionHeader">
              <div>
                <span className="eyebrow">Nosso catálogo</span>
                <h2>Encontre sua próxima joia</h2>
              </div>
              <p>
                Pesquise pelo nome ou explore as coleções. Ao escolher, fale
                diretamente com a Pratear pelo WhatsApp.
              </p>
            </div>

            <div className="chips">
              {categories.map((item) => (
                <button
                  key={item}
                  className={`chip ${category === item ? "active" : ""}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <input
              className="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar joia..."
              aria-label="Buscar joia"
            />

            <div className="productGrid">
              {filtered.length ? (
                filtered.map((product) => (
                  <ProductCard key={product.id} product={product} onClick={openProduct} />
                ))
              ) : (
                <div className="empty">Nenhuma joia encontrada.</div>
              )}
            </div>
          </div>
        </section>

        <section id="essencia" className="valuesSection">
          <div className="container valuesGrid">
            <Value title="Prata 925">
              Autenticidade e beleza para acompanhar sua rotina.
            </Value>
            <Value title="Garantia vitalícia">
              Garantia permanente quanto à autenticidade da Prata 925.
            </Value>
            <Value title="Hipoalergênica">
              Joias pensadas para proporcionar conforto e confiança.
            </Value>
            <Value title="Atendimento humano">
              Escolha sua joia e finalize com atendimento pelo WhatsApp.
            </Value>
          </div>
        </section>

        <section className="quote">
          <blockquote>
            “Porque sentir-se bonita também faz parte da rotina.”
          </blockquote>
          <span>Naturalmente Pratear</span>
        </section>
      </main>

      <footer className="footer">
        <div className="container footerGrid">
          <div>
            <h3>PRATEAR</h3>
            <p>Sua luz, sua essência.<br />Naturalmente você.</p>
          </div>
          <div>
            <strong>Atendimento</strong>
            <p>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">
                (63) 98129-9391
              </a>
              <br />
              <a href="https://instagram.com/pratear_oficial" target="_blank" rel="noreferrer">
                @pratear_oficial
              </a>
            </p>
          </div>
          <div>
            <strong>Informações</strong>
            <p>
              Prata 925<br />
              Garantia de autenticidade<br />
              Envios para todo o Brasil
            </p>
          </div>
        </div>
      </footer>

      {selected && (
        <div className="modal" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeProduct();
        }}>
          <div className="modalBox">
            <button className="close" onClick={closeProduct} aria-label="Fechar">×</button>
            <div>
              <div className="mainImage">
                <img src={activeImage} alt={selected.name} />
              </div>
              <div className="thumbs">
                {selected.images.map((image) => (
                  <button key={image} onClick={() => setActiveImage(image)}>
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            </div>
            <div className="details">
              <span className="eyebrow">{selected.category}</span>
              <h2>{selected.name}</h2>
              <div className="price">{currency(selected.price)}</div>
              <div className="meta">
                Prata 925<br />
                Garantia vitalícia de autenticidade<br />
                SKU: {selected.sku}
                {selected.variants.length > 0 && (
                  <>
                    <br />
                    Variações: {selected.variants.join(", ")}
                  </>
                )}
              </div>
              <p>{selected.description || "Joia em Prata 925 selecionada pela Pratear."}</p>
              <a
                className="button primary full"
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
                  `Olá! Gostaria de comprar: ${selected.name} (SKU: ${selected.sku}).`
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Quero esta joia
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProductCard({ product, onClick }) {
  return (
    <article className="card" onClick={() => onClick(product)}>
      <div className="photo">
        <img src={product.images[0]} alt={product.name} loading="lazy" />
        <span>{product.category}</span>
      </div>
      <h3>{product.name}</h3>
      <div className="price">{currency(product.price)}</div>
    </article>
  );
}

function Value({ title, children }) {
  return (
    <div className="value">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}
