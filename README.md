# Rádios Noroeste do Brasil

Portal estático com as notícias das rádios do Noroeste: https://radionoroestefm.com.br

- `scripts/config.mjs`: regiões e rádios. É o arquivo a editar para incluir ou retirar emissoras.
- `scripts/textos.mjs`: páginas legais e de anúncios.
- `scripts/build.mjs`: lê os sites das rádios e gera as páginas HTML, o `sitemap.xml` e o `dados/noticias.json`. Não edite os HTML à mão: eles são sobrescritos.
- `dados/parceiros.json`: anúncios. Regras em [docs/PUBLICIDADE.md](docs/PUBLICIDADE.md).
- `.github/workflows/noticias.yml`: atualiza o site duas vezes por hora.
- `.github/workflows/conferencia.yml`: conferência única em 02/01/2027, com aviso por issue e e-mail do GitHub.
- [docs/REGISTRO-BR.md](docs/REGISTRO-BR.md): DNS do domínio e cadastro no Google.

Para gerar localmente (Node 20 ou mais novo, sem dependências): `node scripts/build.mjs`.
