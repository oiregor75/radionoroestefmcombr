/*
 * FONTES DO PORTAL
 * Para ativar manchetes automáticas, preencha feedUrl com o endereço RSS/Atom
 * confirmado para cada veículo. Deixe vazio enquanto não tiver o endereço correto.
 *
 * Atenção: o GitHub Pages é estático. O navegador pode bloquear feeds externos
 * por CORS. Se isso ocorrer, será necessário configurar um pequeno proxy (ex.:
 * Cloudflare Worker) ou usar um serviço de feeds compatível. Instruções no README.
 */
window.NEWS_SOURCES = [
  { id:"instagram-radio-noroeste-sp", name:"Rádio Noroeste SP — Instagram", url:"https://www.instagram.com/radionoroestesp", region:"São Paulo", type:"Rede social", feedUrl:"" },
  { id:"jornal-noroeste", name:"Jornal Noroeste", url:"https://jornalnoroeste.com.br", region:"A confirmar", type:"Jornal", feedUrl:"" },
  { id:"radio-noroeste", name:"Rádio Noroeste", url:"https://rnoroeste.com.br", region:"A confirmar", type:"Rádio", feedUrl:"" },
  { id:"portal-noroeste", name:"Portal Noroeste", url:"https://portalnoroeste.net.br", region:"A confirmar", type:"Portal", feedUrl:"" },
  { id:"radar-74", name:"Radar 74", url:"https://radar74.com.br", region:"A confirmar", type:"Portal", feedUrl:"" },
  { id:"radio-noroeste-alegria", name:"Rádio Noroeste Alegria", url:"https://www.radionoroestealegria.com.br", region:"A confirmar", type:"Rádio", feedUrl:"" },
  { id:"radio-noroeste-df", name:"Rádio Noroeste DF", url:"https://www.radionoroestedf.com.br", region:"Distrito Federal", type:"Rádio", feedUrl:"" }
];
