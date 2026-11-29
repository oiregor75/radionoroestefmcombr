(() => {
  "use strict";
  const sources = Array.isArray(window.NEWS_SOURCES) ? window.NEWS_SOURCES : [];
  const newsList = document.getElementById("news-list");
  const sourceList = document.getElementById("source-list");
  const sourceFilter = document.getElementById("source-filter");
  const statusMessage = document.getElementById("status-message");
  const refreshButton = document.getElementById("refresh-button");
  const updatedLabel = document.getElementById("last-updated");
  let allItems = [];

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  function renderSources() {
    sourceList.innerHTML = sources.map(source => `
      <a class="source-card" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">
        <strong>${escapeHtml(source.name)}</strong>
        <span>${escapeHtml(source.type)} · ${escapeHtml(source.region)}</span>
        <em>Visitar veículo ↗</em>
      </a>`).join("");
    document.getElementById("source-count").textContent = `${sources.length} fontes`;
    sources.forEach(source => {
      const option = document.createElement("option");
      option.value = source.id;
      option.textContent = source.name;
      sourceFilter.appendChild(option);
    });
  }

  function renderNews() {
    const selected = sourceFilter.value;
    const items = allItems.filter(item => selected === "all" || item.sourceId === selected);
    if (!items.length) {
      newsList.innerHTML = `<div class="empty-state"><strong>As manchetes automáticas ainda não foram ativadas.</strong><br>As fontes já estão cadastradas. Para exibir notícias aqui, será necessário identificar e configurar o endereço RSS/Atom de cada veículo e verificar se ele permite consulta pelo navegador. Enquanto isso, use os cartões de fontes para visitar os sites originais.</div>`;
      return;
    }
    newsList.innerHTML = items.map(item => `
      <article class="news-card">
        <div class="news-meta"><span class="news-source">${escapeHtml(item.sourceName)}</span><time>${escapeHtml(item.dateLabel || "")}</time></div>
        <h3>${escapeHtml(item.title)}</h3>
        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
        <a class="news-link" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Ler na publicação original ↗</a>
      </article>`).join("");
  }

  function parseFeed(xmlText, source) {
    const xml = new DOMParser().parseFromString(xmlText, "text/xml");
    if (xml.querySelector("parsererror")) throw new Error("Feed inválido");
    const nodes = [...xml.querySelectorAll("item")];
    const atomNodes = [...xml.querySelectorAll("entry")];
    return [...nodes, ...atomNodes].map(node => {
      const get = name => node.querySelector(name)?.textContent?.trim() || "";
      const linkNode = node.querySelector("link");
      const link = get("link") || linkNode?.getAttribute("href") || source.url;
      const rawDate = get("pubDate") || get("published") || get("updated");
      const date = rawDate ? new Date(rawDate) : null;
      const description = get("description") || get("summary") || get("content");
      const cleanDescription = description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      return {
        sourceId:source.id, sourceName:source.name, title:get("title") || "Notícia",
        link:link.startsWith("http") ? link : source.url,
        description:cleanDescription.slice(0, 230),
        dateValue:date && !Number.isNaN(date.getTime()) ? date.getTime() : 0,
        dateLabel:date && !Number.isNaN(date.getTime()) ? date.toLocaleString("pt-BR", {dateStyle:"short", timeStyle:"short"}) : ""
      };
    }).filter(item => item.title && item.link);
  }

  async function loadFeeds() {
    const configured = sources.filter(source => source.feedUrl);
    if (!configured.length) {
      statusMessage.textContent = "As fontes estão cadastradas. A coleta automática ainda depende da configuração dos endereços RSS/Atom. Veja o arquivo README.md para concluir essa etapa.";
      updatedLabel.textContent = "Consulta realizada — feeds pendentes";
      renderNews();
      return;
    }
    refreshButton.disabled = true;
    refreshButton.textContent = "Consultando…";
    statusMessage.textContent = "Consultando os feeds configurados. Algumas fontes podem não permitir acesso direto pelo navegador.";
    const results = await Promise.allSettled(configured.map(async source => {
      const response = await fetch(source.feedUrl, {cache:"no-store"});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseFeed(await response.text(), source);
    }));
    allItems = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
    allItems.sort((a,b) => b.dateValue - a.dateValue);
    const failures = results.filter(result => result.status === "rejected").length;
    statusMessage.textContent = `${allItems.length} notícia(s) recebida(s) de ${configured.length - failures} fonte(s). ${failures ? `${failures} fonte(s) não respondeu(ram) ou bloquearam a consulta.` : ""}`;
    updatedLabel.textContent = `Consulta: ${new Date().toLocaleString("pt-BR")}`;
    renderNews();
    refreshButton.disabled = false;
    refreshButton.textContent = "↻ Atualizar";
  }

  function setupVisitCounter() {
    /*
     * Contador opcional GoatCounter. Crie uma conta em goatcounter.com,
     * escolha um código e substitua SEU-CODIGO pelo identificador.
     * O contador não usa cookies de rastreamento. Sem configuração, permanece "—".
     */
    const code = ""; // Exemplo: "conexoesdonoroeste"
    if (!code) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://${code}.goatcounter.com/count`;
    script.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
    script.onload = () => {
      const count = window.goatcounter?.count;
      if (count) document.getElementById("visit-count").textContent = "ativo";
    };
    document.head.appendChild(script);
  }

  renderSources();
  renderNews();
  document.getElementById("current-year").textContent = new Date().getFullYear();
  sourceFilter.addEventListener("change", renderNews);
  refreshButton.addEventListener("click", loadFeeds);
  setupVisitCounter();
  loadFeeds();
})();
