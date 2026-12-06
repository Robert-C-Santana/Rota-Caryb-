# Rota Carybé — demonstração UX/UI

Esta pasta contém uma versão experimental e independente do redesenho do site. Ela não substitui os arquivos oficiais da raiz do repositório.

## Visualização

Branch: `preview-ux-ui`

Página: `preview/index.html`

A demonstração reutiliza:
- o banner mobile e desktop existente;
- o catálogo de 249 fotografias em `assets/photos.js`;
- as imagens hospedadas no ImageKit e suas transformações responsivas.

## O que está incluído

- navbar transparente sobre o banner;
- menu expansível com cards de navegação;
- quatro paletas de cores aplicadas ao conteúdo abaixo do banner;
- card de transição sobreposto;
- carrossel horizontal com interação por toque, mouse, teclado e setas;
- narrativa editorial;
- galeria progressiva com visualizador, navegação e compartilhamento;
- estrutura visual para vídeos, marcada como demonstrativa enquanto os arquivos de vídeo não estiverem disponíveis;
- indicador lateral de progresso;
- layouts próprios para celular e desktop.

## Segurança e limites

A página usa Content Security Policy via meta tag, valida URLs do catálogo contra o domínio e caminhos esperados do ImageKit, evita scripts inline, não usa dependências JavaScript externas e não incorpora iframes. A política em meta tag é uma camada de defesa no navegador, não substitui cabeçalhos HTTP no servidor.

A prévia é servida por um proxy/CDN de terceiros para fins de teste. Não é a hospedagem final nem tem garantia de disponibilidade. Não coloque segredos ou dados pessoais nesta pasta.

## Abrir a demonstração no celular ou computador

Prévia temporária: https://raw.githack.com/Robert-C-Santana/Rota-Caryb-/preview-ux-ui/preview/index.html

O serviço de pré-visualização pode apresentar uma confirmação inicial antes de exibir páginas HTML. Confirme que deseja abrir o arquivo do repositório para continuar.

Validation workflow selector corrected.


### Revisão visual 2

A interface foi recomposta para se aproximar das referências enviadas: abertura editorial escura, cartões horizontais coloridos, texto editorial com cápsula de vídeo, colagem assimétrica, galeria em mosaico e visualizador de foto com fundo desfocado. A prévia permanece isolada na branch `preview-ux-ui`.
