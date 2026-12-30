// Leitura de RSS/Atom sem dependências externas.
const NOMEADAS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ordm: "º", ordf: "ª" };
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] !== "#") return NOMEADAS[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
});
export const limpar = s => decode(decode(s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const tag = (xml, nome) => xml.match(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`, "i"))?.[1] ?? "";

export function cortar(texto, max) {
  if (texto.length <= max) return texto;
  return texto.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,.;:–-]+$/, "") + "…";
}
function urlSegura(valor) {
  try {
    const u = new URL(valor);
    if (!/^https?:$/.test(u.protocol)) return "";
    for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k);
    return u.href;
  } catch { return ""; }
}
export function lerFeed(xml, fonte, maxResumo) {
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error("resposta não é RSS/Atom");
  return (xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) ?? []).map(x => {
    const link = limpar(tag(x, "link")) || x.match(/<link[^>]*href="([^"]+)"/i)?.[1] || "";
    const data = new Date(limpar(tag(x, "pubDate") || tag(x, "published") || tag(x, "updated")));
    const resumo = limpar(tag(x, "description") || tag(x, "summary")).replace(/\s*(The post|O post|O conteúdo) .*$/i, "").replace(/\s*\[(…|\.\.\.)\]\s*$/, "…");
    return { fonte: fonte.id, titulo: cortar(limpar(tag(x, "title")), 200), link: urlSegura(link), resumo: cortar(resumo, maxResumo), data: Number.isNaN(+data) ? "" : data.toISOString() };
  }).filter(n => n.titulo && n.link && n.data && !/^charge\b/i.test(n.titulo));
}

// Leitores de página para rádios sem RSS. Datas no horário de Brasília.
const iso = (d, m, a, h = "12", min = "00") => { const x = new Date(`${a.length === 2 ? "20" + a : a}-${m}-${d}T${h}:${min}:00-03:00`); return Number.isNaN(+x) ? "" : x.toISOString(); };
const PAGINAS = {
  iradios: { bloco: /<div class="noticia_lista">[\s\S]*?<\/h2>/g, titulo: /<h1>([\s\S]*?)<\/h1>/, data: /Postado em (\d\d)\/(\d\d)\/(\d\d)/ },
  postcard: { bloco: /<a class="post-card"[\s\S]*?<\/a>/g, titulo: /<h2[^>]*>([\s\S]*?)<\/h2>/, data: /(\d\d)\/(\d\d)\/(\d{4}) · (\d\d):(\d\d)/ },
  itaperuna: { bloco: /<article class="news-cate-item[\s\S]*?<\/article>/g, titulo: /<h3>([\s\S]*?)<\/h3>/, data: /(\d\d)\/(\d\d)\/(\d{4})\/ (\d\d):(\d\d)/, resumo: /<p>([\s\S]*?)<\/p>/ },
};
export function lerPagina(html, fonte, maxResumo) {
  const p = PAGINAS[fonte.tipo];
  return (html.match(p.bloco) ?? []).map(b => {
    const d = b.match(p.data), href = b.match(/href="([^"]+)"/)?.[1];
    let link = "";
    try { link = urlSegura(new URL(decode(href), fonte.feed)); } catch { /* sem link válido */ }
    return { fonte: fonte.id, titulo: cortar(limpar(b.match(p.titulo)?.[1] ?? ""), 200), link, resumo: cortar(limpar(p.resumo ? b.match(p.resumo)?.[1] ?? "" : ""), maxResumo), data: d ? iso(...d.slice(1)) : "", ...(d && !d[4] ? { semHora: true } : {}) };
  }).filter(n => n.titulo && n.link && n.data);
}
export async function texto(resposta) {
  const b = new Uint8Array(await resposta.arrayBuffer());
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); }
}
