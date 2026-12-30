// Busca os feeds e gera o site estático. Uso: node scripts/build.mjs [--offline]
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { SITE, REGIOES, FONTES, RADIOS } from "./config.mjs";
import { lerFeed } from "./feeds.mjs";
import { privacidade, cookies, termos, anuncie } from "./textos.mjs";

const raiz = new URL("../", import.meta.url);
const ARQ = new URL("dados/noticias.json", raiz);
const anterior = JSON.parse(await readFile(ARQ, "utf8").catch(() => '{"atualizado":"","noticias":[]}'));
const agora = Date.now();
const e = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function buscar(fonte) {
  const r = await fetch(fonte.feed, { headers: { "user-agent": "Mozilla/5.0 (compatible; NewsFeedReader/1.0)" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lidas = lerFeed(await r.text(), fonte, SITE.maxResumo);
  if (!lidas.length) throw new Error("feed sem notícias");
  return lidas;
}

const offline = process.argv.includes("--offline");
const listas = await Promise.all(FONTES.map(async f => {
  const antigas = anterior.noticias.filter(n => n.fonte === f.id);
  if (offline) return antigas;
  let novas = [];
  try { novas = await buscar(f); console.log(`ok     ${f.nome}: ${novas.length}`); }
  catch (err) { console.log(`FALHA  ${f.nome}: ${err.message} (mantidas ${antigas.length} anteriores)`); }
  const porLink = new Map([...antigas, ...novas].map(n => [n.link, n]));
  return [...porLink.values()].filter(n => +new Date(n.data) > agora - SITE.maxDias * 864e5 && +new Date(n.data) < agora + 36e5)
    .sort((a, b) => b.data.localeCompare(a.data)).slice(0, SITE.maxPorFonte);
}));
const vistos = new Set();
const noticias = listas.flat().sort((a, b) => b.data.localeCompare(a.data) || a.link.localeCompare(b.link))
  .filter(n => { const k = n.titulo.toLowerCase(); return !vistos.has(k) && vistos.add(k); });
if (!noticias.length) throw new Error("Nenhuma notícia disponível: site não foi alterado.");
const mudou = JSON.stringify(noticias) !== JSON.stringify(anterior.noticias);
const atualizado = mudou || !anterior.atualizado ? new Date().toISOString() : anterior.atualizado;

const fonteDe = Object.fromEntries(FONTES.map(f => [f.id, f]));
const regiaoDe = Object.fromEntries(REGIOES.map(r => [r.id, r]));
const daRegiao = id => noticias.filter(n => fonteDe[n.fonte].regiao === id);
const fmt = d => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

const cartao = (n, h = "h3") => { const f = fonteDe[n.fonte]; return `<article class="news-card" data-busca="${e((n.titulo + " " + f.nome).toLowerCase())}">
<div class="news-meta"><span class="news-source">${e(f.nome)} · ${e(regiaoDe[f.regiao].uf)}</span><time datetime="${n.data}">${fmt(n.data)}</time></div>
<${h}><a href="${e(n.link)}" target="_blank" rel="noopener">${e(n.titulo)}</a></${h}>
${n.resumo ? `<p>${e(n.resumo)}</p>` : ""}<span class="news-link">Leia em ${e(f.nome)} ↗</span>
</article>`; };
const espaco = (posicao, regiao = "") => `<aside class="parceiro" data-posicao="${posicao}" data-regiao="${regiao}" aria-label="Publicidade"><small>PUBLICIDADE</small><a href="/anuncie/"><strong>Sua marca aqui</strong><span>Anuncie para o público do Noroeste. Conheça os formatos.</span></a></aside>`;
const menuRegioes = atual => `<nav class="regions" aria-label="Regiões"><a href="/"${atual === "" ? ' aria-current="page"' : ""}>Todas</a>${REGIOES.map(r => `<a href="/${r.id}/"${atual === r.id ? ' aria-current="page"' : ""}>${e(r.nome)}</a>`).join("")}</nav>`;
const busca = `<label class="busca"><span class="sr-only">Filtrar manchetes</span><input id="busca" type="search" placeholder="Filtrar manchetes por palavra ou cidade" autocomplete="off"></label><p id="busca-vazia" class="notice" hidden>Nenhuma manchete encontrada com esse termo.</p>`;

function pagina({ caminho, titulo, descricao, corpo, dados = [], indexar = true }) {
  const url = SITE.url + caminho;
  const ld = [{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.url + "/", inLanguage: "pt-BR" }, ...dados];
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(descricao)}">
${indexar ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#172d46">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${e(SITE.name)}">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<script src="/app.js" defer></script>
</head>
<body>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="site-header"><div class="wrap header-inner">
<a class="brand" href="/"><span class="brand-mark" aria-hidden="true">RNB</span><span><strong>${e(SITE.name)}</strong><small>NOTÍCIAS DE CADA NOROESTE</small></span></a>
<nav class="main-nav" aria-label="Navegação principal"><a href="/">Notícias</a><a href="/radios/">Rádios</a><a href="/#sobre">Sobre</a><a class="cta" href="/anuncie/">Anuncie</a></nav>
</div></header>
<main class="wrap" id="conteudo">
${corpo}
</main>
<footer class="site-footer">
<div class="wrap footer-main"><div class="footer-brand"><strong>${e(SITE.name)}</strong><p>Portal independente de manchetes regionais. Não é uma emissora de rádio e não tem vínculo com os veículos listados.</p></div>
<div class="footer-links"><a href="/anuncie/">Anuncie</a><a href="/termos.html">Termos de uso</a><a href="/privacidade.html">Privacidade</a><a href="/cookies.html">Cookies</a><a href="mailto:${SITE.email}">Contato</a></div></div>
<div class="wrap footer-bottom"><span>© ${new Date(atualizado).getFullYear()} ${e(SITE.name)}</span><span>As notícias pertencem aos respectivos veículos.</span></div>
</footer>
</body>
</html>
`;
}
const trilha = (nome, caminho) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Início", item: SITE.url + "/" }, { "@type": "ListItem", position: 2, name: nome, item: SITE.url + caminho }] });
const selo = `<p class="updated"><span class="live-dot"></span>Atualizado em <time datetime="${atualizado}">${fmt(atualizado)}</time> (horário de Brasília)</p>`;

const saida = new Map();
// Início: destaques recentes (1 por fonte) e um bloco por região
const cont = {};
const destaques = noticias.filter(n => (cont[n.fonte] = (cont[n.fonte] ?? 0) + 1) <= 1).slice(0, 8);
const emDestaque = new Set(destaques);
saida.set("index.html", pagina({
  caminho: "/", titulo: "Rádio Noroeste: notícias e emissoras do Noroeste do Brasil",
  descricao: "Procurando rádio noroeste? Portal independente com notícias do Noroeste de RS, SP, PR, MG, RJ, CE e DF e a lista das emissoras Rádio Noroeste por cidade.",
  corpo: `<section class="intro"><div><p class="eyebrow">INFORMAÇÃO REGIONAL EM UM SÓ LUGAR</p><h1>Rádio Noroeste: notícias de cada <span>Noroeste do Brasil</span></h1><p class="intro-copy">Portal independente com manchetes de jornais, rádios e portais regionais. Procura uma emissora? <a href="/radios/">Veja as rádios Noroeste por cidade</a>.</p>${selo}</div></section>
${menuRegioes("")}
${espaco("topo")}
${busca}
<section><div class="section-heading"><h2>Últimas notícias</h2></div><div class="news-grid">${destaques.map(n => cartao(n)).join("\n")}</div></section>
${REGIOES.map((r, i) => { const l = daRegiao(r.id).filter(n => !emDestaque.has(n)).slice(0, 4); return l.length ? `<section class="region-block"><div class="section-heading"><h2><a href="/${r.id}/">${e(r.nome)}</a></h2><a class="more" href="/${r.id}/">Ver todas</a></div><div class="news-grid">${l.map(n => cartao(n)).join("\n")}</div></section>${i === 2 ? espaco("meio") : ""}` : ""; }).join("\n")}
<section class="sources-section" id="fontes"><div class="section-heading"><h2>Nossas fontes</h2></div><div class="source-grid">${FONTES.map(f => `<a class="source-card" href="${e(f.site)}" target="_blank" rel="noopener"><strong>${e(f.nome)}</strong><span>${e(regiaoDe[f.regiao].nome)}</span></a>`).join("")}</div></section>
<section class="about-section" id="sobre"><h2>Sobre o portal</h2><p>O ${e(SITE.name)} organiza, por região, as manchetes publicadas por veículos locais. Mostramos título, resumo curto e link: a leitura completa acontece sempre no site de quem produziu a notícia.</p>
<h3>Este é o site de uma Rádio Noroeste?</h3><p>Não. Este é um portal independente de notícias. Há mais de uma emissora com o nome Rádio Noroeste no Brasil: veja a <a href="/radios/">lista de rádios</a> para chegar ao site de cada uma.</p>
<h3>Seu veículo pode participar ou sair da lista?</h3><p>Sim. Envie o endereço do site e do feed RSS, ou o pedido de retirada, para <a href="mailto:${SITE.email}">${SITE.email}</a>.</p></section>`,
}));

for (const r of REGIOES) {
  const l = daRegiao(r.id), caminho = `/${r.id}/`;
  const fs = FONTES.filter(f => f.regiao === r.id);
  const nome = r.id === "brasil" ? "Notícias do Brasil" : r.id === "distrito-federal" ? "Notícias de Brasília e do Noroeste DF" : `Notícias do ${r.nome}`;
  saida.set(`${r.id}/index.html`, pagina({
    caminho, titulo: `${nome}${r.uf === "BR" ? "" : ` (${r.uf})`} | ${SITE.name}`,
    descricao: `${nome}: últimas manchetes de ${r.cidades}. Fontes: ${fs.map(f => f.nome).join(", ")}.`,
    dados: [trilha(r.nome, caminho)],
    corpo: `<section class="intro"><div><p class="eyebrow">${r.uf === "BR" ? "NACIONAL" : r.uf}</p><h1>${e(nome)}</h1><p class="intro-copy">${e(r.texto)}</p>${r.uf === "BR" ? "" : `<p class="intro-copy">Cidades de referência: ${e(r.cidades)}.</p>`}${selo}</div></section>
${menuRegioes(r.id)}
${espaco("topo", r.id)}
${busca}
${l.length ? `<div class="news-grid">${l.slice(0, 8).map(n => cartao(n, "h2")).join("\n")}</div>${l.length > 8 ? `${espaco("meio", r.id)}<div class="news-grid">${l.slice(8, 40).map(n => cartao(n, "h2")).join("\n")}</div>` : ""}` : `<p class="notice">Sem manchetes recentes desta região. Visite as fontes abaixo.</p>`}
<section class="sources-section"><div class="section-heading"><h2>Fontes desta página</h2></div><div class="source-grid">${fs.map(f => `<a class="source-card" href="${e(f.site)}" target="_blank" rel="noopener"><strong>${e(f.nome)}</strong><span>Visitar site ↗</span></a>`).join("")}</div></section>`,
  }));
}

saida.set("radios/index.html", pagina({
  caminho: "/radios/", titulo: "Rádio Noroeste: emissoras por cidade (RS, MG, GO, DF e SP)",
  descricao: "Encontre a Rádio Noroeste da sua cidade: Santa Rosa (RS), Vazante (MG), Goiânia (GO), Distrito Federal e outras, com link para o site de cada emissora.",
  dados: [trilha("Rádios", "/radios/"), { "@context": "https://schema.org", "@type": "ItemList", name: "Emissoras Rádio Noroeste", itemListElement: RADIOS.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.local ? `${r.nome} - ${r.local}` : r.nome, url: r.site })) }],
  corpo: `<section class="intro"><div><h1>Rádio Noroeste: emissoras por cidade</h1><p class="intro-copy">Várias emissoras usam o nome Rádio Noroeste no Brasil. Use os links para chegar ao site de cada uma. Este portal é independente e não representa nenhuma delas.</p></div></section>${espaco("topo")}<section class="sources-section"><div class="source-grid">${RADIOS.map(r => `<a class="source-card" href="${e(r.site)}" target="_blank" rel="noopener"><strong>${e(r.nome)}</strong><span>${e(r.local || "Ver site da emissora")}</span></a>`).join("")}</div></section>`,
}));
const texto = (arquivo, caminho, titulo, descricao, html) => saida.set(arquivo, pagina({ caminho, titulo: `${titulo} | ${SITE.name}`, descricao, corpo: `<article class="legal-content"><h1>${titulo}</h1>${html(SITE)}</article>` }));
texto("anuncie/index.html", "/anuncie/", "Anuncie no portal", "Formatos, regras e contato para anunciar no portal Rádios Noroeste do Brasil, por região ou em todo o site.", anuncie);
texto("privacidade.html", "/privacidade.html", "Política de privacidade", "Como o portal trata dados pessoais, conforme a LGPD.", privacidade);
texto("cookies.html", "/cookies.html", "Política de cookies", "Uso de cookies no portal Rádios Noroeste do Brasil.", cookies);
texto("termos.html", "/termos.html", "Termos de uso", "Regras de uso, direitos autorais e pedidos de retirada.", termos);
saida.set("404.html", pagina({ caminho: "/404.html", indexar: false, titulo: `Página não encontrada | ${SITE.name}`, descricao: "Página não encontrada.", corpo: `<section class="intro"><div><h1>Página não encontrada</h1><p class="intro-copy"><a href="/">Voltar às últimas notícias</a></p></div></section>${menuRegioes(null)}` }));

const dia = atualizado.slice(0, 10);
const urls = [["/", dia], ...REGIOES.map(r => [`/${r.id}/`, daRegiao(r.id)[0]?.data.slice(0, 10) ?? dia]), ["/radios/"], ["/anuncie/"], ["/termos.html"], ["/privacidade.html"], ["/cookies.html"]];
saida.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${SITE.url}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
saida.set("robots.txt", `User-agent: *\nAllow: /\nDisallow: /docs/\nDisallow: /scripts/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
saida.set("dados/noticias.json", JSON.stringify({ atualizado, noticias }, null, 1) + "\n");

for (const [arq, conteudo] of saida) {
  const alvo = new URL(arq, raiz);
  await mkdir(new URL("./", alvo), { recursive: true });
  await writeFile(alvo, conteudo);
}
console.log(`${noticias.length} notícias, ${saida.size} arquivos, ${mudou ? "com novidades" : "sem novidades"}`);
