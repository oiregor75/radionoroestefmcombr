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
