// Confere o site e grava o resultado em Markdown. Só leitura.
import { writeFileSync } from "node:fs";

const DOMINIO = "radionoroestefm.com.br";
const REPO = process.env.GITHUB_REPOSITORY || "oiregor75/radionoroestefmcombr";
const TXT = "google-site-verification=9NB2X9RzWQJhP5MXxGWWIJ8u7cjkXI_AcG2KlBn4PL4";
const ATRASO_MAX_H = 6;

const hora = (d) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

async function buscar(url, headers = {}) {
  let erro;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (r.status < 500) return r;
      erro = new Error(`resposta ${r.status}`);
    } catch (e) { erro = e; }
    await new Promise((ok) => setTimeout(ok, 2000));
  }
  throw erro;
}

async function item(nome, fn) {
  try {
    const [ok, texto] = await fn();
    return { nome, estado: ok ? "ok" : "atencao", texto };
  } catch (e) {
    return { nome, estado: "falhou", texto: `não consegui conferir (${e.message})` };
  }
}

const itens = await Promise.all([
  item("Site no ar", async () => {
    const ruins = [];
    for (const p of ["/", "/radios/", "/anuncie/"]) {
      const r = await buscar(`https://${DOMINIO}${p}`);
      if (r.status !== 200) ruins.push(`${p} (${r.status})`);
    }
    return [!ruins.length, ruins.length ? `com problema: ${ruins.join(", ")}` : "as páginas principais abrem normalmente"];
  }),
  item("Sitemap", async () => {
    const r = await buscar(`https://${DOMINIO}/sitemap.xml`);
    const n = ((await r.text()).match(/<loc>/g) || []).length;
    return [r.status === 200 && n > 0, `resposta ${r.status}, ${n} páginas listadas`];
  }),
  item("Verificação do Google (TXT)", async () => {
    const r = await (await buscar(`https://dns.google/resolve?name=${DOMINIO}&type=TXT`)).json();
    if (r.Status !== 0) throw new Error(`DNS respondeu ${r.Status}`);
    const ok = (r.Answer || []).some((a) => a.data.replace(/"/g, "") === TXT);
    return [ok, ok ? "o registro está no lugar" : "o registro não apareceu; confira no Registro.br"];
  }),
  item("Notícias atualizadas sozinhas", async () => {
    const h = { accept: "application/vnd.github+json" };
    if (process.env.GH_TOKEN) h.authorization = `Bearer ${process.env.GH_TOKEN}`;
    const r = await buscar(`https://api.github.com/repos/${REPO}/actions/workflows/noticias.yml/runs?event=schedule&status=success&per_page=1`, h);
    if (r.status !== 200) throw new Error(`GitHub respondeu ${r.status}`);
    const d = await r.json();
    const u = d.workflow_runs[0];
    if (!u) return [false, "ainda não rodou sozinha nenhuma vez"];
    const horas = (Date.now() - new Date(u.created_at)) / 36e5;
    return [horas <= ATRASO_MAX_H, `${d.total_count} execuções automáticas com sucesso; última em ${hora(u.created_at)}`];
  }),
]);

const geral = itens.some((i) => i.estado === "atencao") ? "PRECISA DE ATENÇÃO"
  : itens.some((i) => i.estado === "falhou") ? "CONFERÊNCIA INCOMPLETA" : "TUDO CERTO";
const icone = { ok: "✅", atencao: "⚠️", falhou: "❔" };
const corpo = `@${REPO.split("/")[0]}

**${geral}** (conferido em ${hora(Date.now())}, horário de Brasília)

${itens.map((i) => `- ${icone[i.estado]} **${i.nome}:** ${i.texto}`).join("\n")}

**Falta você olhar:** [pesquise o site no Google](https://www.google.com/search?q=site%3A${DOMINIO}). Se aparecerem páginas, ele já entrou na busca. Se não aparecer nada, ainda é normal nos primeiros dias.
`;
writeFileSync(process.argv[2] || "conferencia.md", corpo);
console.log(corpo);
