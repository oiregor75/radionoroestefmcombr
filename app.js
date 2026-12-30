(() => {
  "use strict";
  if (location.protocol === "http:" && location.hostname.endsWith("radionoroestefm.com.br")) {
    location.replace(location.href.replace(/^http:/, "https:"));
    return;
  }

  // Filtro de manchetes
  const campo = document.getElementById("busca");
  if (campo) {
    const normalizar = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const cartoes = [...document.querySelectorAll(".news-card")].map(el => [el, normalizar(el.dataset.busca)]);
    campo.addEventListener("input", () => {
      const termo = normalizar(campo.value.trim());
      let visiveis = 0;
      cartoes.forEach(([el, texto]) => { el.hidden = !texto.includes(termo); if (!el.hidden) visiveis++; });
      document.querySelectorAll(".region-block").forEach(b => { b.hidden = !b.querySelector(".news-card:not([hidden])"); });
      document.getElementById("busca-vazia").hidden = visiveis > 0;
    });
  }

  // Publicidade: regras em docs/PUBLICIDADE.md, anúncios em dados/parceiros.json
  const espacos = [...document.querySelectorAll(".parceiro")];
  if (!espacos.length) return;
  const segura = (v, base) => { try { const u = new URL(v, base); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
  fetch("/dados/parceiros.json").then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(({ anuncios }) => {
    const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const usados = new Set();
    espacos.forEach(el => {
      const { posicao, regiao } = el.dataset;
      const aptos = anuncios.filter(a => a.ativo && a.inicio <= hoje && hoje <= a.fim && a.posicoes.includes(posicao)
        && (!a.regioes?.length || a.regioes.includes(regiao)) && !usados.has(a.id) && segura(a.link));
      if (!aptos.length) return;
      let sorteio = Math.random() * aptos.reduce((s, a) => s + (a.peso || 1), 0);
      const a = aptos.find(x => (sorteio -= x.peso || 1) < 0) || aptos[0];
      usados.add(a.id);
      const link = document.createElement("a");
      link.href = segura(a.link);
      link.target = "_blank";
      link.rel = "sponsored noopener";
      const imagem = a.imagem && segura(a.imagem, "https://radionoroestefm.com.br");
      if (imagem) {
        const img = document.createElement("img");
        img.src = a.imagem; img.alt = a.titulo; img.width = 970; img.height = 250;
        link.append(img);
      } else {
        const t = document.createElement("strong"), d = document.createElement("span");
        t.textContent = a.titulo; d.textContent = a.texto || "";
        link.append(t, d);
      }
      el.querySelector("small").textContent = `PUBLICIDADE · ${a.anunciante}`;
      el.querySelector("a").replaceWith(link);
    });
  }).catch(() => { /* sem anúncios: permanece o convite para anunciar */ });
})();
