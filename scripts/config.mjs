// Configuração do portal: regiões, fontes e rádios. Edite aqui e rode: node scripts/build.mjs
export const SITE = {
  url: "https://radionoroestefm.com.br",
  name: "Rádios Noroeste do Brasil",
  email: "perito@rogeriodossantosferreira.com.br",
  maxPorFonte: 20,   // manchetes guardadas por fonte
  maxDias: 75,       // idade máxima de uma manchete
  maxResumo: 160,    // resumo curto: a leitura completa é no site do veículo
};

export const REGIOES = [
  { id: "noroeste-gaucho", nome: "Noroeste Gaúcho", uf: "RS",
    cidades: "Santa Rosa, Ijuí, Santo Ângelo, Cruz Alta e Três Passos",
    texto: "O Noroeste do Rio Grande do Sul reúne municípios de forte produção de grãos, leite e máquinas agrícolas, na faixa próxima ao rio Uruguai e à fronteira com a Argentina." },
  { id: "noroeste-paulista", nome: "Noroeste Paulista", uf: "SP",
    cidades: "São José do Rio Preto, Araçatuba, Votuporanga, Fernandópolis e Jales",
    texto: "O Noroeste Paulista tem São José do Rio Preto e Araçatuba como principais polos de serviços, saúde, comércio e agronegócio, próximo às divisas com Minas Gerais e Mato Grosso do Sul." },
  { id: "noroeste-do-parana", nome: "Noroeste do Paraná", uf: "PR",
    cidades: "Umuarama, Paranavaí, Cianorte e Loanda",
    texto: "O Noroeste do Paraná é marcado pela pecuária, pela mandioca, pela cana e pela indústria do vestuário, com Umuarama, Paranavaí e Cianorte como cidades de referência." },
  { id: "noroeste-de-minas", nome: "Noroeste de Minas", uf: "MG",
    cidades: "Paracatu, Unaí, João Pinheiro, Buritis e Vazante",
    texto: "O Noroeste de Minas combina grandes áreas de agricultura irrigada, pecuária e mineração, em posição estratégica entre Belo Horizonte e Brasília." },
  { id: "noroeste-fluminense", nome: "Noroeste Fluminense", uf: "RJ",
    cidades: "Itaperuna, Santo Antônio de Pádua, Bom Jesus do Itabapoana e Miracema",
    texto: "O Noroeste Fluminense tem Itaperuna como polo de saúde, ensino e comércio e faz divisa com Minas Gerais e Espírito Santo." },
  { id: "noroeste-cearense", nome: "Noroeste Cearense", uf: "CE",
    cidades: "Sobral, Tianguá, Camocim, Acaraú e Ipu",
    texto: "O Noroeste Cearense vai da Serra da Ibiapaba ao litoral de Camocim e Acaraú, com Sobral como principal centro universitário, industrial e de serviços." },
  { id: "distrito-federal", nome: "Brasília e Noroeste DF", uf: "DF",
    cidades: "Brasília, incluindo o Setor Noroeste",
    texto: "No Distrito Federal, Noroeste é também o nome de um bairro de Brasília. Aqui ficam as notícias da capital." },
  { id: "brasil", nome: "Brasil", uf: "BR",
    cidades: "todo o país",
    texto: "Notícias nacionais da Agência Brasil, que ajudam a entender o que acontece nas regiões." },
];

export const FONTES = [
  { id: "jornal-noroeste", nome: "Jornal Noroeste", regiao: "noroeste-gaucho", site: "https://jornalnoroeste.com.br", feed: "https://jornalnoroeste.com.br/rss" },
  { id: "radio-progresso", nome: "Rádio Progresso de Ijuí", regiao: "noroeste-gaucho", site: "https://radioprogresso.com.br", feed: "https://www.radioprogresso.com.br/feed/" },
  { id: "noroeste-online", nome: "NoroesteOnline.com", regiao: "noroeste-gaucho", site: "https://www.noroesteonline.com", feed: "https://www.noroesteonline.com/feed/" },
  { id: "regiao-noroeste", nome: "Região Noroeste", regiao: "noroeste-paulista", site: "https://regiaonoroeste.com", feed: "https://www.regiaonoroeste.com/feed/" },
  { id: "diario-do-noroeste", nome: "Diário do Noroeste", regiao: "noroeste-do-parana", site: "https://diariodonoroeste.com.br", feed: "https://www.diariodonoroeste.com.br/feed/" },
  { id: "umuarama-news", nome: "Umuarama News", regiao: "noroeste-do-parana", site: "https://portalumuaramanews.com.br", feed: "https://umuaramanews.com.br/feed/" },
  { id: "paracatu-net", nome: "Paracatu.net", regiao: "noroeste-de-minas", site: "https://paracatu.net", feed: "https://paracatu.net/feed/" },
  { id: "itaperuna-news", nome: "Itaperuna News", regiao: "noroeste-fluminense", site: "https://itaperunanews.com.br", feed: "https://www.itaperunanews.com.br/feed/" },
  { id: "sobral-em-revista", nome: "Sobral em Revista", regiao: "noroeste-cearense", site: "https://sobralemrevista.com.br", feed: "https://sobralemrevista.com.br/feed/" },
  { id: "jornal-de-brasilia", nome: "Jornal de Brasília", regiao: "distrito-federal", site: "https://jornaldebrasilia.com.br", feed: "https://jornaldebrasilia.com.br/feed/" },
  { id: "agencia-brasil", nome: "Agência Brasil", regiao: "brasil", site: "https://agenciabrasil.ebc.com.br", feed: "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml" },
];

// Emissoras sem feed de notícias: aparecem só como link, na página Rádios.
export const RADIOS = [
  { nome: "Rádio Noroeste FM 96,7", local: "Santa Rosa, RS", site: "https://jornalnoroeste.com.br/noroestefm/" },
  { nome: "Rádio Noroeste FM 98,9", local: "Vazante, MG", site: "https://rnoroeste.com.br" },
  { nome: "Rádio Noroeste", local: "Goiânia, GO", site: "https://portalnoroeste.net.br" },
  { nome: "Rádio Noroeste DF", local: "Distrito Federal", site: "https://www.radionoroestedf.com.br" },
  { nome: "Rádio Noroeste SP", local: "São Paulo (Instagram)", site: "https://www.instagram.com/radionoroestesp" },
  { nome: "Rádio Noroeste Alegria", local: "", site: "https://www.radionoroestealegria.com.br" },
  { nome: "Rádio Noroeste (web rádio)", local: "Internet", site: "https://radionoroeste.net" },
  { nome: "Rádio Progresso de Ijuí", local: "Ijuí, RS", site: "https://radioprogresso.com.br" },
];
