# Rota Carybé

Galeria fotográfica da viagem Rota Carybé, em Salvador — Bahia.

## Publicação

Este projeto é um site estático. Para publicar no GitHub Pages:
1. Abra **Settings → Pages**.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch **main** e a pasta **/(root)**.
4. Salve. O GitHub exibirá o endereço público do site nesta mesma página.

## Estrutura

- `index.html`: página principal.
- `styles.css`: estilos responsivos.
- `app.js`: navegação e visualização das fotos.
- `assets/`: imagens e dados da galeria.

As fotografias originais devem ser adicionadas à pasta de imagens, mantendo os nomes referenciados no arquivo de dados.

## Importar as 113 fotografias

1. Envie para a raiz do repositório o arquivo `rota-carybe-fotografias-originais.zip`.
2. O GitHub Actions executará automaticamente o workflow **Importar fotografias da Rota Carybé**.
3. O workflow extrai as 113 imagens para `assets/photos/`, gera `assets/photos.js` e remove o ZIP do repositório.
4. Quando a execução terminar com sucesso, o GitHub Pages publicará a galeria com as fotografias.

O ZIP deve conter a pasta `Fotografias/` com as imagens JPG/WEBP. O arquivo preparado para este projeto tem exatamente 113 fotografias.
