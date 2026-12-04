# Segurança — Rota Carybé

O Rota Carybé é um site estático publicado pelo GitHub Pages. Não há autenticação, contas de usuários, pagamentos ou processamento de dados pessoais pelo site.

## Como comunicar um problema

Se encontrar uma vulnerabilidade, abra a página **Security** deste repositório e utilize **Report a vulnerability**, caso a opção esteja disponível. Evite publicar detalhes exploráveis em uma issue pública.

## Cuidados de manutenção

- Não adicionar senhas, tokens, chaves privadas, cookies ou credenciais a arquivos do site.
- Revisar alterações antes de integrá-las à branch `main`.
- Manter as dependências e ações do GitHub Actions atualizadas.
- Usar somente recursos locais ou origens externas explicitamente autorizadas pela política CSP.
- Tratar o conteúdo publicado como público: HTML, CSS, JavaScript e imagens podem ser consultados por qualquer visitante.

## Limites

As proteções do navegador reduzem riscos, mas não tornam um site estático invulnerável. O código entregue ao navegador pode ser inspecionado, e imagens públicas podem ser copiadas. O GitHub Pages também não permite configurar todos os cabeçalhos HTTP de segurança por meio de arquivos do projeto.
