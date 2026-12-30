# Registro.br e Google

## DNS já configurado (não alterar)
| Nome | Tipo | Valor |
|---|---|---|
| radionoroestefm.com.br | A | 185.199.108.153 |
| radionoroestefm.com.br | A | 185.199.109.153 |
| radionoroestefm.com.br | A | 185.199.110.153 |
| radionoroestefm.com.br | A | 185.199.111.153 |
| www | CNAME | oiregor75.github.io |

O DNSSEC também está ativo.

## Acrescentar no Registro.br
Entre em registro.br, abra o domínio e vá à edição da zona DNS.

1. **Google Search Console (necessário).** Em https://search.google.com/search-console adicione uma propriedade do tipo *Domínio*, copie o código e crie:
   - `radionoroestefm.com.br` · TXT · `google-site-verification=...`
2. **IPv6 (opcional).** Quatro registros AAAA no domínio raiz: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
3. **Proteção contra e-mails falsos (recomendado enquanto o domínio não tiver e-mail).**
   - `radionoroestefm.com.br` · TXT · `v=spf1 -all`
   - `_dmarc` · TXT · `v=DMARC1; p=reject`

   Se criar e-mail no domínio, troque esses dois antes.

## No GitHub
Em Settings > Pages, marque **Enforce HTTPS**.

## Depois de validar no Search Console
1. Em *Sitemaps*, envie `https://radionoroestefm.com.br/sitemap.xml`.
2. Em *Inspeção de URL*, peça a indexação da página inicial, de `/radios/` e das regiões.
3. Em https://www.bing.com/webmasters importe o site do Search Console.
