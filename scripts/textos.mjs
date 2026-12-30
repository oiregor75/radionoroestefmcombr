// Textos fixos do portal (páginas legais e de anúncios).
const mail = s => `<a href="mailto:${s.email}">${s.email}</a>`;
const data = "<p><strong>Última atualização: dezembro de 2026.</strong></p>";

export const anuncie = s => `
<p>Divulgue sua empresa para quem acompanha as notícias do Noroeste. O anúncio pode aparecer em todo o portal ou só na região que interessa ao seu negócio.</p>
<h2>Formatos</h2>
<table><thead><tr><th>Espaço</th><th>Onde aparece</th><th>Material</th></tr></thead><tbody>
<tr><td>Topo</td><td>Antes das manchetes</td><td>Imagem de 970 × 250 px ou título e texto</td></tr>
<tr><td>Meio</td><td>Entre as manchetes</td><td>Imagem de 970 × 250 px ou título e texto</td></tr>
<tr><td>Patrocínio regional</td><td>Topo e meio da página de uma região</td><td>Os mesmos</td></tr></tbody></table>
<h2>Como contratar</h2>
<ol><li>Escreva para ${mail(s)} com o nome da empresa, CNPJ ou CPF, a região e o período desejados.</li><li>Você recebe a proposta com valor e disponibilidade.</li><li>Depois da aprovação do material e do pagamento, o anúncio entra no ar na data combinada.</li></ol>
<h2>Regras</h2>
<ul><li>Todo anúncio é identificado como publicidade, com o nome do anunciante.</li><li>O anunciante responde pela veracidade da oferta e pelos direitos sobre imagens e marcas.</li><li>Anúncio não compra notícia nem altera a ordem das manchetes.</li><li>Imagens em JPG, PNG ou WebP, com até 150 KB, sem som, animação ou código de terceiros. O link precisa ser https.</li></ul>
<h2>O que não aceitamos</h2>
<ul><li>Produtos ou serviços ilegais, armas, tabaco e cigarros eletrônicos.</li><li>Apostas, conteúdo adulto e promessas de ganho fácil.</li><li>Medicamentos ou tratamentos com promessa de cura.</li><li>Propaganda eleitoral.</li><li>Conteúdo discriminatório, enganoso ou que imite uma notícia.</li></ul>`;

export const privacidade = s => `${data}
<h2>1. Dados que tratamos</h2><p>O portal não tem cadastro, comentários nem formulários e não usa ferramentas de medição de audiência. Quando você nos escreve, tratamos seu e-mail e o conteúdo da mensagem apenas para responder.</p>
<h2>2. Hospedagem</h2><p>O site é hospedado no GitHub Pages, que pode registrar dados técnicos de acesso, como o endereço IP, para segurança e funcionamento do serviço, conforme a política de privacidade do GitHub.</p>
<h2>3. Publicidade</h2><p>Os anúncios são imagens e textos publicados pelo próprio portal. Eles não rastreiam o visitante. Se passarmos a usar redes de anúncios, esta política será atualizada antes, com os controles de consentimento necessários.</p>
<h2>4. Links externos</h2><p>Ao clicar em uma manchete ou anúncio, você passa a navegar em outro site, sujeito às regras dele.</p>
<h2>5. Seus direitos</h2><p>A Lei nº 13.709/2018 (LGPD) garante, entre outros, os direitos de confirmação, acesso, correção e eliminação de dados. Para exercê-los, escreva para ${mail(s)}.</p>`;

export const cookies = s => `${data}
<p>O portal não instala cookies próprios, nem de publicidade, nem de rastreamento.</p>
<h2>Sites de terceiros</h2><p>Os sites dos veículos e anunciantes podem usar cookies quando você os visita, conforme as políticas de cada um.</p>
<h2>Mudanças</h2><p>Se o portal passar a usar cookies de medição ou de publicidade, esta página será atualizada e o consentimento será solicitado quando a lei exigir.</p>
<p>Dúvidas: ${mail(s)}.</p>`;

export const termos = s => `${data}
<h2>1. O que é o portal</h2><p>O ${s.name} é um portal independente que reúne títulos, resumos curtos e links de notícias publicadas por terceiros. Não é uma emissora de rádio e não representa os veículos listados.</p>
<h2>2. Conteúdo de terceiros</h2><p>Notícias, marcas e demais materiais pertencem aos respectivos titulares. A responsabilidade editorial pelo conteúdo original é de quem o publicou, sem prejuízo das responsabilidades que a lei atribua ao portal. A leitura integral ocorre no site de origem.</p>
<h2>3. Correção ou retirada</h2><p>Veículos e autores podem pedir correção, retirada de uma manchete ou exclusão da lista de fontes pelo e-mail ${mail(s)}, informando o endereço da página.</p>
<h2>4. Disponibilidade</h2><p>As manchetes são obtidas automaticamente dos feeds das fontes. Não garantimos atualização contínua, exatidão ou permanência de conteúdos externos.</p>
<h2>5. Publicidade</h2><p>Os anúncios são identificados como publicidade e seguem as <a href="/anuncie/">regras para anunciantes</a>. As ofertas são de responsabilidade do anunciante.</p>
<h2>6. Alterações</h2><p>Estes termos podem ser atualizados. A data da última versão aparece no início da página.</p>`;
