# Publicidade: como operar

## Colocar um anúncio no ar
1. Salve a imagem (970 × 250 px, até 150 KB) em `parceiros/`, por exemplo `parceiros/loja.webp`. Sem imagem, o site mostra título e texto.
2. Acrescente o anúncio em `dados/parceiros.json`:

```json
{
  "anuncios": [
    {
      "id": "loja-2027-01",
      "ativo": true,
      "anunciante": "Loja Exemplo",
      "titulo": "Título do anúncio",
      "texto": "Usado quando não há imagem",
      "imagem": "/parceiros/loja.webp",
      "link": "https://exemplo.com.br",
      "posicoes": ["topo", "meio"],
      "regioes": ["noroeste-paulista"],
      "inicio": "2027-01-01",
      "fim": "2027-01-31",
      "peso": 1
    }
  ]
}
```

3. Faça commit na `main`. O anúncio entra e sai sozinho nas datas indicadas (horário de Brasília).

## Como o site escolhe
- `regioes` vazio (`[]`): todas as páginas, inclusive a inicial. Com regiões, só nas páginas delas. Os códigos estão em `scripts/config.mjs`.
- Vários anúncios no mesmo espaço se revezam por visita; `peso` 2 aparece o dobro de `peso` 1.
- O mesmo anúncio não se repete na página. Sem anúncio válido, aparece o convite "Sua marca aqui".
- Os links saem com `rel="sponsored"`, como o Google exige para links pagos. Não retire.

## Regras comerciais
- Receba por período (semana ou mês), antes da publicação, com proposta aceita por escrito e nota fiscal quando aplicável.
- Limite de 3 anunciantes por espaço e região, para o revezamento não diluir a entrega.
- Só informe números de audiência que possam ser comprovados.
- O que é aceito ou recusado está em https://radionoroestefm.com.br/anuncie/.

## Redes de anúncios (Google AdSense)
Sites formados só por manchetes de terceiros costumam ser recusados por falta de conteúdo próprio. Antes de pedir, publique matérias originais com regularidade. Se aprovado, será preciso criar `ads.txt`, pedir consentimento de cookies e atualizar as páginas de privacidade e de cookies.
