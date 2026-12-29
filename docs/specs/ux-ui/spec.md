# Densidade mobile e critérios de ordenação

## Diagnóstico

A listagem usa uma coluna até `md` e cards com altura mínima de 430 px no mobile e 450 px a partir de `sm`. O avatar de 80 px, o espaçamento de 48 px antes do preço e o preenchimento do frame contribuem para a altura. A crítica sobre densidade tem base no layout, embora a quantidade visível por tela dependa da altura do dispositivo e do espaço ocupado pelos filtros.

O catálogo já busca por nome ou profissão e permite filtrar por faixa de preço. As únicas ordenações explícitas são menor e maior preço. O desafio cita preço como exemplo de critério suficiente. A limitação é uma oportunidade de produto. A base atual possui nome e profissão, mas não oferece avaliação, localização ou disponibilidade para ordenar de forma confiável. [Frame](../../../app/components/employee/CardFrame.vue) · [Card](../../../app/components/catalog/CatalogEmployeeCard.vue) · [Filtros](../../../app/components/catalog/CatalogFilters.vue) · [Ordenações](../../../shared/catalog-sort.ts) · [Banco](../../../database/schema.ts) · [Desafio](../../challenge.md)

## Implementação proposta

1. Abaixo de `sm`, usar um card compacto de uma coluna com avatar ao lado do bloco de nome e profissão, preço e link abaixo ou alinhados conforme o espaço real. Usar altura determinada pelo conteúdo, espaçamentos do tema e área de toque de pelo menos 44 px no link. Preservar a composição de telas maiores inicialmente. Repetir a geometria no skeleton para reduzir saltos.
2. Manter nome, profissão, preço e acesso ao perfil em todos os formatos. Preservar rótulo e descrição acessíveis, foco visível e marcação decorativa do avatar e do fallback. Conferir que nomes extensos e valores maiores quebram linha sem sobreposição. [Guia de UI](../../ui-guidelines.md) · [Guia de acessibilidade](../../wcag-guidelines.md)
3. Adicionar “Nome (A–Z)” com `name-asc` em `shared/catalog-sort.ts`, opção em `CatalogFilters` e ordenação no PostgreSQL em `server/utils/employees.ts`. Ordenar o conjunto completo antes de paginar. Definir a regra de caixa e acentos para português, confirmar a collation disponível no Neon e no PostgreSQL local e manter desempate determinístico por ID. A validação da API e o parser de rota usam a lista compartilhada. Manter o comportamento de URLs existentes e seleção aplicada ao voltar do perfil.
4. Avaliar um filtro por profissão como incremento separado se a busca por texto se mostrar insuficiente para explorar categorias. Usar profissões existentes no catálogo e definir com o produto como combinar categoria, texto e preço. Ordenações por distância ou avaliação dependem de dados próprios e ficam para uma etapa com esses dados disponíveis.

## Aceite

- A 320, 375 e 390 px, não há rolagem horizontal nem truncamento de nome, profissão, preço ou ação. Em viewport de 390 × 844, a seção de resultados mostra pelo menos dois cards típicos completos ao rolar até o primeiro resultado. Conferir também tablet, desktop e ampliação a 200%.
- O estado de carregamento preserva a geometria esperada. Foto carregada e fallback mantêm o mesmo espaço. A navegação por teclado e as descrições acessíveis do link continuam funcionando.
- “Nome (A–Z)” funciona por teclado, pode ser compartilhado via URL e combina com texto e preço. Testar nomes iguais, acentos e página seguinte sem sobreposição em uma base estável. [Testes de cards](../../../test/nuxt/catalog-employee-card.stories.spec.ts) · [Testes de filtros](../../../test/nuxt/catalog-filters.stories.spec.ts) · [Testes da API](../../../test/server/employees.api.spec.ts)
