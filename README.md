# Gerador de QR Code para Banner

Projeto estatico em HTML, CSS e JavaScript para gerar QR codes e visualizar a aplicacao em um banner.

## Como usar

1. Abra a pasta no VS Code.
2. Abra o arquivo `index.html` no navegador.
3. Digite o link ou conteudo do QR.
4. Baixe o QR em PNG ou SVG.

## Publicar no GitHub Pages

1. Crie um repositorio no GitHub.
2. Envie estes arquivos para a branch `main`.
3. No GitHub, acesse `Settings > Pages`.
4. Em `Build and deployment`, selecione `Deploy from a branch`.
5. Escolha a branch `main` e a pasta `/root`.
6. Salve e aguarde o GitHub gerar a URL.

## Estrutura

```text
qr-code-banner/
├─ index.html
├─ README.md
├─ .gitignore
└─ assets/
   ├─ css/
   │  └─ styles.css
   └─ js/
      ├─ app.js
      └─ qrcode.min.js
```

O arquivo `qrcode.min.js` fica local no projeto, entao a pagina nao depende de CDN para gerar o QR code.
# gerador-qr-code
# gerador-qr-code
