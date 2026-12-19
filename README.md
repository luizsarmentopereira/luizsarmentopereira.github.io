# Luiz Sarmento · Portfólio e currículo

Página pessoal com duas versões:

- **Para clientes** (`#clientes`): serviços, projetos entregues, como trabalho e contato para orçamento.
- **Para recrutadores** (`#curriculo`): experiência, formação, projetos e currículo em PDF.

Site estático (HTML, CSS e JavaScript, sem build). Publicado com GitHub Pages.

Identidade visual: marca Cobogó, fontes Chakra Petch + DM Sans, cores creme #fbf6ec, grafite #1b1d24, laranja #f26a1b, amarelo #ffb81c, vermelho #d93a26 e verde #2a9d8f. Grupos de quatro itens usam as quatro listras nessa ordem.

As telas do Sistema de Gestão Acadêmica (Faculdade IDE) em `capas/ide-*.jpg` usam dados fictícios.

## Estrutura

- `index.html` — a página
- `i18n.js` — traduções em inglês, espanhol e alemão (chave = texto em português). Ao mudar um texto no `index.html`, atualize a mesma chave aqui. Link direto por idioma: `?lang=en`, `?lang=es`, `?lang=de`
- `foto.webp` — foto recortada, fundo transparente (o amarelo vem do CSS)
- `marca/` — favicons da marca Cobogó
- `capas/` — prévias dos projetos
- `logos/` — logos das instituições de ensino
- `curriculo-luiz-sarmento.pdf` — currículo em uma página (português); traduções em `cv-luiz-sarmento-en.pdf`, `cv-luiz-sarmento-es.pdf` e `lebenslauf-luiz-sarmento-de.pdf`
- `app.js` — comportamento da página; `inicio.js` — tema salvo antes de a página aparecer
- `fontes/` — Chakra Petch e DM Sans hospedadas no próprio site (nenhuma chamada ao Google)
- `briefing/` — questionário de identidade visual para clientes (luizsarmentopereira.github.io/briefing/). As perguntas e opções ficam em `briefing/dados.js`; o motor e o prompt gerado, em `briefing/app.js`. As respostas ficam só no navegador do cliente até ele enviar pelo WhatsApp, por e-mail ou baixar o arquivo `.md`.

- `financas/` — organizador de finanças pessoais (luizsarmentopereira.github.io/financas/): receitas e despesas por mês, contas fixas e parcelas, orçamento por categoria, metas, backup em `.json` e exportação `.csv`. Login em `financas/login.html` (Supabase Auth: e-mail e senha, confirmação e recuperação por e-mail). Os dados ficam no projeto Supabase `financas` (tabela `financas_dados`, um documento JSON por usuário, protegida por RLS) e numa cópia local por conta para abrir rápido e funcionar sem internet; a sincronização e a detecção de conflito entre aparelhos estão em `financas/nuvem.js`. Biblioteca `@supabase/supabase-js` servida localmente em `financas/vendor/` (licença MIT). Páginas com `noindex`.

## Segurança

A página tem uma Content Security Policy (meta no `<head>`) que só aceita scripts, estilos, fontes e imagens do próprio site. Não coloque `<script>` direto no HTML nem carregue arquivos de outros domínios: o navegador vai bloquear. Para algo novo, crie um `.js` na pasta e ajuste a política se precisar.
