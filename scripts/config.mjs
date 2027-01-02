// Configuração do portal: regiões, fontes e rádios. Edite aqui e rode: node scripts/build.mjs
export const SITE = {
  url: "https://radionoroestefm.com.br",
  name: "Rádios Noroeste do Brasil",
  email: "perito@rogeriodossantosferreira.com.br",
  maxPorFonte: 15,   // manchetes guardadas por fonte
  maxResumo: 160,    // resumo curto: a leitura completa é no site do veículo
};

export const REGIOES = [
  { id: "noroeste-gaucho", nome: "Noroeste Gaúcho", uf: "RS",
    texto: "Rádios de Santa Rosa, Ijuí, São Luiz Gonzaga, Três Passos, Humaitá e Passo Fundo, no Noroeste do Rio Grande do Sul." },
  { id: "noroeste-de-minas", nome: "Noroeste de Minas", uf: "MG",
    texto: "Rádios de Vazante e Paracatu, no Noroeste de Minas Gerais." },
  { id: "goiania", nome: "Goiânia", uf: "GO",
    texto: "Notícias publicadas pela Rádio Noroeste de Goiânia." },
  { id: "distrito-federal", nome: "Distrito Federal", uf: "DF",
    texto: "Notícias publicadas pela Rádio Noroeste DF." },
  { id: "noroeste-fluminense", nome: "Noroeste Fluminense", uf: "RJ",
    texto: "Notícias da rádio de Itaperuna, principal cidade do Noroeste Fluminense." },
  { id: "noroeste-paulista", nome: "Noroeste Paulista", uf: "SP",
    texto: "Notícias da rádio de Votuporanga, no Noroeste Paulista." },
  { id: "noroeste-cearense", nome: "Noroeste Cearense", uf: "CE",
    texto: "Programas e notícias da rádio de Sobral, no Noroeste Cearense." },
];

// "dial": [frequência, nome no dial, cidade]. Nome e cidade só quando forem diferentes dos da rádio.
// Conferidas em 02/01/2027 no cadastro da Anatel ou no site da emissora. Sem frequência confirmada, não preencher.
// Só rádios. "tipo" indica como ler: rss (padrão) ou o leitor de página em scripts/feeds.mjs.
export const FONTES = [
  { id: "noroeste-santa-rosa", nome: "Rádio Noroeste FM 96,7", cidade: "Santa Rosa", regiao: "noroeste-gaucho", site: "https://jornalnoroeste.com.br/noroestefm/", feed: "https://jornalnoroeste.com.br/rss", dial: [[96.7]] },
  { id: "noroeste-vazante", nome: "Rádio Noroeste FM 98,9", cidade: "Vazante", regiao: "noroeste-de-minas", site: "https://www.rnoroeste.com.br", feed: "https://www.rnoroeste.com.br/noticias", tipo: "iradios", dial: [[98.9]] },
  { id: "noroeste-goiania", nome: "Rádio Noroeste", cidade: "Goiânia", regiao: "goiania", site: "https://portalnoroeste.net.br", feed: "https://portalnoroeste.net.br/posts", tipo: "postcard", dial: [[87.9]] },
  { id: "noroeste-df", nome: "Rádio Noroeste DF", cidade: "Brasília", regiao: "distrito-federal", site: "https://www.radionoroestedf.com.br", feed: "https://www.radionoroestedf.com.br/noticias", tipo: "iradios" },
  { id: "mais-fm", nome: "Mais FM", cidade: "Santa Rosa", regiao: "noroeste-gaucho", site: "https://maisfm.net", feed: "https://maisfm.net/feed/", dial: [[101.7]] },
  { id: "radio-progresso", nome: "Rádio Progresso", cidade: "Ijuí", regiao: "noroeste-gaucho", site: "https://radioprogresso.com.br", feed: "https://radioprogresso.com.br/feed/", dial: [[92.1]] },
  { id: "grupo-reporter", nome: "Grupo Repórter", cidade: "Ijuí", regiao: "noroeste-gaucho", site: "https://www.gruporeporter.com.br", feed: "https://www.gruporeporter.com.br/feed/", dial: [[93.9, "Rádio Repórter"], [101.5, "Iguatemi FM"]] },
  { id: "radio-mundial", nome: "Rádio Mundial", cidade: "Ijuí", regiao: "noroeste-gaucho", site: "https://mundial.fm.br", feed: "https://mundial.fm.br/feed/", dial: [[96.5]] },
  { id: "alto-uruguai", nome: "Rádio Alto Uruguai", cidade: "Humaitá e Três Passos", regiao: "noroeste-gaucho", site: "https://radioaltouruguai.com.br", feed: "https://radioaltouruguai.com.br/feed/", dial: [[92.5, "", "Três Passos"], [106.1, "", "Humaitá"]] },
  { id: "sao-luiz", nome: "Rádio São Luiz", cidade: "São Luiz Gonzaga", regiao: "noroeste-gaucho", site: "https://radiosaoluiz.com", feed: "https://www.radiosaoluiz.com/feed/", dial: [[100.9]] },
  { id: "uirapuru", nome: "Rádio Uirapuru", cidade: "Passo Fundo", regiao: "noroeste-gaucho", site: "https://rduirapuru.com.br", feed: "https://rduirapuru.com.br/feed/", dial: [[102.5]] },
  { id: "unica-paracatu", nome: "Única FM 92,5", cidade: "Paracatu", regiao: "noroeste-de-minas", site: "https://unicanoar.com.br", feed: "https://unicanoar.com.br/feed/", dial: [[92.5, "Única FM"]] },
  { id: "itaperuna-96", nome: "Rádio Itaperuna 96 FM", cidade: "Itaperuna", regiao: "noroeste-fluminense", site: "https://radioitaperuna96fm.com.br", feed: "https://radioitaperuna96fm.com.br/noticias", tipo: "itaperuna", dial: [[96.9, "Rádio Itaperuna"]] },
  { id: "clube-92", nome: "Clube 92 FM", cidade: "Votuporanga", regiao: "noroeste-paulista", site: "https://www.clube92.com.br", feed: "https://www.clube92.com.br/rss.php", dial: [[92.1, "Clube 92"]] },
  { id: "plus-sobral", nome: "Plus FM 101,5", cidade: "Sobral", regiao: "noroeste-cearense", site: "https://www.plusfm.com.br", feed: "https://www.plusfm.com.br/feed/", dial: [[101.5, "Plus FM"]] },
];

// Rádios só com link, na página Rádios. A Missioneira não autoriza reprodução: não incluir em FONTES.
export const SO_LINK = [
  { nome: "Rádio Noroeste SP", local: "São Paulo (Instagram)", site: "https://www.instagram.com/radionoroestesp" },
  { nome: "Rádio Noroeste Alegria", local: "", site: "https://www.radionoroestealegria.com.br" },
  { nome: "Rádio Noroeste (web rádio)", local: "Internet", site: "https://radionoroeste.net" },
  { nome: "Rádio Missioneira", local: "São Luiz Gonzaga, RS", site: "https://www.radiomissioneira.com" },
];
