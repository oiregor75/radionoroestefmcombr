// Busca os feeds e gera o site estático. Uso: node scripts/build.mjs [--offline]
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { SITE, REGIOES, FONTES, SO_LINK } from "./config.mjs";
import { cortar, lerFeed, lerPagina, texto as corpoDe } from "./feeds.mjs";
import { privacidade, cookies, termos, anuncie } from "./textos.mjs";

const raiz = new URL("../", import.meta.url);
const ARQ = new URL("dados/noticias.json", raiz);
const anterior = JSON.parse(await readFile(ARQ, "utf8").catch(() => '{"atualizado":"","noticias":[]}'));
const agora = Date.now();
// Versão no endereço do estilo e do script: evita que o navegador use uma cópia antiga com a página nova
const versao = async arq => `/${arq}?v=${createHash("sha256").update((await readFile(new URL(arq, raiz), "utf8")).replace(/\r/g, "")).digest("hex").slice(0, 8)}`;
const CSS = await versao("styles.css"), JS = await versao("app.js");
const e = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function buscar(fonte) {
  const r = await fetch(fonte.feed, { headers: { "user-agent": "Mozilla/5.0 (compatible; NewsFeedReader/1.0)" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lidas = (fonte.tipo ? lerPagina : lerFeed)(await corpoDe(r), fonte, SITE.maxResumo);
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
  const porLink = new Map([...novas, ...antigas.filter(a => !novas.some(n => n.link === a.link))].map(n => [n.link, n]));
  return [...porLink.values()].filter(n => +new Date(n.data) < agora + 36e5)
    .sort((a, b) => b.data.localeCompare(a.data)).slice(0, SITE.maxPorFonte);
}));
const vistos = new Set();
const noticias = listas.flat().sort((a, b) => b.data.localeCompare(a.data))
  .filter(n => { const k = n.fonte + n.titulo.toLowerCase(); return !vistos.has(k) && vistos.add(k); });
if (!noticias.length) throw new Error("Nenhuma notícia disponível: site não foi alterado.");
const mudou = JSON.stringify(noticias) !== JSON.stringify(anterior.noticias);
const atualizado = mudou || !anterior.atualizado ? new Date().toISOString() : anterior.atualizado;

const fonteDe = Object.fromEntries(FONTES.map(f => [f.id, f]));
const regiaoDe = Object.fromEntries(REGIOES.map(r => [r.id, r]));
const daRegiao = id => noticias.filter(n => fonteDe[n.fonte].regiao === id);
const RADIOS = [...FONTES.map(f => ({ nome: f.nome, local: `${f.cidade}, ${regiaoDe[f.regiao].uf}`, site: f.site })), ...SO_LINK];
const fmtDia = d => new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });
const fmt = d => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

const cartao = (n, h = "h3") => { const f = fonteDe[n.fonte]; return `<article class="news-card" data-busca="${e(`${n.titulo} ${f.nome} ${f.cidade}`.toLowerCase())}">
<div class="news-meta"><span class="news-source">${e(f.nome)} · ${e(f.cidade)}, ${regiaoDe[f.regiao].uf}</span><time datetime="${n.semHora ? n.data.slice(0, 10) : n.data}">${n.semHora ? fmtDia(n.data) : fmt(n.data)}</time></div>
<${h}><a href="${e(n.link)}" target="_blank" rel="noopener">${e(n.titulo)}</a></${h}>
${n.resumo ? `<p>${e(n.resumo)}</p>` : ""}<span class="news-link">Leia em ${e(f.nome)} ↗</span>
</article>`; };
const espaco = (posicao, regiao = "") => `<aside class="parceiro" data-posicao="${posicao}" data-regiao="${regiao}" aria-label="Publicidade"><small>Publicidade</small><a href="/anuncie/"><strong>Espaço para anúncios</strong><span>Anuncie aqui</span></a></aside>`;
const menuRegioes = atual => `<nav class="regions" aria-label="Regiões"><a href="/"${atual === "" ? ' aria-current="page"' : ""}>Todas</a>${REGIOES.map(r => `<a href="/${r.id}/"${atual === r.id ? ' aria-current="page"' : ""}>${e(r.nome)}</a>`).join("")}</nav>`;
// Dial: só as rádios com "Noroeste" no nome (decisão de 02/01/2027) e com o campo "dial" em config.mjs. Frequências iguais dividem a mesma etiqueta.
const DIAL = Object.values(FONTES.filter(f => /noroeste/i.test(f.nome)).flatMap(f => (f.dial || []).map(([mhz, nome, cidade]) => ({ mhz, regiao: f.regiao, nome: nome || f.nome.replace(/ ?(FM )?\d.*/, ""), cidade: cidade || f.cidade })))
  .reduce((g, x) => ((g[x.mhz] ||= { mhz: x.mhz, radios: [] }).radios.push(x), g), {})).sort((a, b) => a.mhz - b.mhz);
// Largura aproximada da etiqueta, em MHz (dial de 20 MHz com pelo menos 1040 px).
for (const d of DIAL) d.fim = d.mhz + (Math.max(...d.radios.map(r => d.radios.length > 1 ? r.nome.length + r.cidade.length + 2 : Math.max(r.nome.length, r.cidade.length))) * 7.4 + 22) / 52;
// Quatro alturas: 0 e 1 acima da régua, 2 e 3 abaixo. A haste das mais distantes (0 e 3) não pode cruzar a etiqueta mais próxima (1 e 2).
const alturas = (i, fim) => {
  if (i === DIAL.length) return [];
  for (const h of [1, 2, 0, 3]) {
    if (fim[h] > DIAL[i].mhz || (h === 0 && fim[1] > DIAL[i].mhz) || (h === 3 && fim[2] > DIAL[i].mhz)) continue;
    const resto = alturas(i + 1, fim.map((v, k) => k === h ? DIAL[i].fim : v));
    if (resto) return [h, ...resto];
  }
  return null;
};
const ALTURA = alturas(0, [0, 0, 0, 0]);
if (!ALTURA) console.warn("Dial: as etiquetas não couberam sem encostar umas nas outras.");
const dial = `<nav class="dial${ALTURA?.every(h => h === 1 || h === 2) ? " baixo" : ""}" aria-label="Rádios pela frequência"><div>${Array.from({ length: 41 }, (_, i) => `<i style="left:${i * 2.5}%"${i % 4 ? (i % 4 === 1 ? ` hidden` : "") : ` data-n="${88 + i / 2}"`}></i>`).join("")}${DIAL.map((d, i) => `<div class="h${ALTURA ? ALTURA[i] : i % 4}" style="left:${((d.mhz - 88) * 5).toFixed(1)}%"><strong>${d.mhz.toFixed(1).replace(".", ",")}</strong>${d.radios.map(r => `<a href="/${r.regiao}/">${e(r.nome)}${d.radios.length > 1 ? `, ` : ""}<span${d.radios.length > 1 ? "" : ` class="linha"`}>${e(r.cidade)}</span></a>`).join("")}</div>`).join("")}</div></nav>`;
const busca = `<label class="busca"><span class="sr-only">Filtrar manchetes</span><input id="busca" type="search" placeholder="Filtrar por palavra, rádio ou cidade" autocomplete="off"></label><p id="busca-vazia" class="notice" hidden>Nenhuma manchete encontrada com esse termo.</p>`;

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
<link rel="stylesheet" href="${CSS}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<script src="${JS}" defer></script>
</head>
<body>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="site-header"><div class="wrap header-inner">
<a class="brand" href="/"><span class="brand-mark" aria-hidden="true">RNB</span><span><strong>${e(SITE.name)}</strong><small>Notícias de ${FONTES.length} emissoras</small></span></a>
<nav class="main-nav" aria-label="Navegação principal"><a href="/">Notícias</a><a href="/radios/">Rádios</a><a href="/#sobre">Sobre</a><a class="cta" href="/anuncie/">Anuncie</a></nav>
</div></header>
<main class="wrap" id="conteudo">
${corpo}
</main>
<footer class="site-footer">
<div class="wrap footer-main"><div class="footer-brand"><strong>${e(SITE.name)}</strong><p>Portal independente. Não é uma emissora de rádio e não tem vínculo com as rádios listadas.</p></div>
<div class="footer-links"><a href="/anuncie/">Anuncie</a><a href="/termos.html">Termos de uso</a><a href="/privacidade.html">Privacidade</a><a href="/cookies.html">Cookies</a><a href="mailto:${SITE.email}">Contato</a></div></div>
<div class="wrap footer-bottom"><span>© ${new Date(atualizado).getFullYear()} ${e(SITE.name)}</span><span>As notícias pertencem às respectivas rádios.</span></div>
</footer>
</body>
</html>
`;
}
const trilha = (nome, caminho) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Início", item: SITE.url + "/" }, { "@type": "ListItem", position: 2, name: nome, item: SITE.url + caminho }] });
const selo = `<p class="updated"><span class="live-dot"></span>Atualizado em <time datetime="${atualizado}">${fmt(atualizado)}</time> (horário de Brasília)</p>`;

const saida = new Map();
// Início: a notícia mais recente de cada rádio e um bloco por região, sempre da mais nova para a mais antiga
const vistas = new Set();
const recentes = noticias.filter(n => !vistas.has(n.fonte) && vistas.add(n.fonte));
saida.set("index.html", pagina({
  caminho: "/", titulo: "Rádio Noroeste: notícias das rádios do Noroeste do Brasil",
  descricao: "Procurando rádio noroeste? Veja as notícias mais recentes das rádios Noroeste de Santa Rosa, Vazante, Goiânia e DF e de outras emissoras do Noroeste.",
  corpo: `<section class="intro"><div><h1>As notícias das rádios do Noroeste</h1><p class="intro-copy">Portal independente com o que as rádios do Noroeste estão publicando. Procura uma emissora? <a href="/radios/">Veja as rádios por cidade</a>.</p>${selo}</div></section>
${dial}${menuRegioes("")}
${espaco("topo")}
${busca}
<section class="region-block"><div class="section-heading"><h2>Brasil: a mais recente de cada rádio</h2></div><div class="news-grid">${recentes.map(n => cartao(n)).join("\n")}</div></section>
${REGIOES.map((r, i) => { const l = daRegiao(r.id).slice(0, 6); return l.length ? `<section class="region-block"><div class="section-heading"><h2><a href="/${r.id}/">${e(r.nome)} (${r.uf})</a></h2><a class="more" href="/${r.id}/">Ver todas</a></div><div class="news-grid">${l.map(n => cartao(n)).join("\n")}</div></section>${i === 1 ? espaco("meio") : ""}` : ""; }).join("\n")}
<section class="about-section" id="sobre"><h2>Sobre o portal</h2><p>O ${e(SITE.name)} reúne as notícias publicadas nos sites das rádios. Mostramos título, resumo curto e link: a leitura completa acontece sempre no site da emissora.</p>
<h3>Este é o site de uma Rádio Noroeste?</h3><p>Não. Este é um portal independente. Há mais de uma emissora com o nome Rádio Noroeste no Brasil: veja a <a href="/radios/">lista de rádios</a> para chegar ao site de cada uma.</p>
<h3>Sua rádio pode participar ou sair da lista?</h3><p>Sim. Envie o endereço do site, ou o pedido de retirada, para <a href="mailto:${SITE.email}">${SITE.email}</a>.</p></section>`,
}));

for (const r of REGIOES) {
  const l = daRegiao(r.id), caminho = `/${r.id}/`;
  const fs = FONTES.filter(f => f.regiao === r.id);
  const nome = r.id === "goiania" ? "Rádio Noroeste de Goiânia: notícias" : r.id === "distrito-federal" ? "Rádio Noroeste DF: notícias" : `Rádios do ${r.nome}: notícias`;
  saida.set(`${r.id}/index.html`, pagina({
    caminho, titulo: `${nome}${r.uf === "DF" ? "" : ` (${r.uf})`} | Rádios Noroeste`,
    descricao: cortar(`${r.texto} Notícias mais recentes de ${fs.map(f => f.nome).join(", ")}.`, 158),
    dados: [trilha(r.nome, caminho)],
    corpo: `<section class="intro"><div><p class="eyebrow">${r.uf}</p><h1>${e(nome)}</h1><p class="intro-copy">${e(r.texto)}</p>${selo}</div></section>
${menuRegioes(r.id)}
${espaco("topo", r.id)}
${busca}
${l.length ? `<div class="news-grid">${l.slice(0, 8).map(n => cartao(n, "h2")).join("\n")}</div>${l.length > 8 ? `${espaco("meio", r.id)}<div class="news-grid">${l.slice(8).map(n => cartao(n, "h2")).join("\n")}</div>` : ""}` : `<p class="notice">Sem notícias no momento. Visite as rádios abaixo.</p>`}
<section class="sources-section"><div class="section-heading"><h2>Rádios desta página</h2></div><div class="source-grid">${fs.map(f => `<a class="source-card" href="${e(f.site)}" target="_blank" rel="noopener"><strong>${e(f.nome)}</strong><span>Visitar site ↗</span></a>`).join("")}</div></section>`,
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
