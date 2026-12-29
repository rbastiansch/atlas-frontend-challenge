# Componentização e manutenção do catálogo

## Diagnóstico

A estrutura por domínio tem fronteiras verificáveis. A página monta a experiência e gerencia foco. `CatalogFilters` apresenta os controles, `useCatalogFilters` sincroniza a URL e `CatalogResults` apresenta o estado da listagem. A camada `app/services/employees.ts` concentra transporte e instrumentação para catálogo e perfil. O frame de card também tem função concreta ao compartilhar dimensões com o skeleton. Essas fronteiras permitem testar apresentação isoladamente no Storybook e na suíte Nuxt. [Página](../../../app/pages/index.vue) · [Filtros](../../../app/composables/useCatalogFilters.ts) · [Serviço](../../../app/services/employees.ts) · [Histórias](../../../stories)

Na revisão base, `CatalogListing` ligava o composable à interface com repasse de props. Em `CatalogResults`, os retries são callbacks recebidos por props, embora sejam intenções do usuário que se encaixam em eventos. A função de ref do sentinel é um caso diferente, pois integra o ciclo de vida de um elemento DOM.

Na revisão base, o custo maior estava em `useCatalogEmployees`. O composable coordena a hidratação inicial, debounce, primeira página, paginação, estado de erro, observador, descarte e telemetria. `requestVersion` já impede que uma resposta antiga sobrescreva a busca nova, mas a regra aparece em vários pontos e nenhuma chamada propaga cancelamento até o transporte. Em paralelo, `useCatalogFilters` usa revisão e fila para serializar `router.replace`, com uma invariável própria. [História de integração](../../../stories/CatalogListing.stories.ts) · [Resultados](../../../app/components/catalog/CatalogResults.vue) · [Concorrência de dados](../../../app/composables/useCatalogEmployees.ts) · [Sincronização de URL](../../../app/composables/useCatalogFilters.ts)

## Implementação proposta

1. Manter os agrupamentos `catalog`, `employee` e `common`. Remover `CatalogListing` após mover a chamada do composable para a página, se continuar sendo apenas um adaptador de props. Atualizar a história de integração para montar o mesmo fluxo. Preservar `CatalogResults` como componente de apresentação.
2. Declarar `retry-first-page` e `retry-next-page` com `defineEmits` tipado e ligar os listeners ao ponto de composição. Usar ref local no sentinel e expor sua troca e descarte com um evento tipado se o observador permanecer no composable. Atribuir a um único dono o registro e descarte do observador.
3. Usar `useLazyAsyncData` para a primeira carga com uma chave estável entre servidor e hidratação. Atualizações por filtros e retries consultam o serviço com os valores atuais e propagam `AbortSignal`. Manter somente um mecanismo de disparo para filtros, com debounce de 300 ms apenas no texto. Ao trocar filtros, invalidar a consulta anterior de imediato, antes do debounce.
4. Manter uma chamada de próxima página por vez. Compartilhar um sinal de cancelamento entre a busca e sua paginação. Cancelar em mudança de filtro ou saída e verificar o sinal antes de alterar itens, total, erro ou loading. Usar o observador do VueUse para acompanhar o sentinel. Preservar o offset para retry e manter deduplicação por ID. Cancelamentos esperados encerram a operação sem mostrar erro ao usuário ou registrar falha de rede.
5. Documentar ao lado do composable as garantias de validade e as transições em troca de filtro, faixa inválida, retry e desmontagem. Manter a fila de URL nesta etapa. Documentar seu papel e testar navegação externa, saída da rota e preservação dos demais parâmetros antes de avaliar simplificações.

## Aceite

- Os retries passam por eventos testáveis e a função de observação tem descarte verificável.
- Com respostas resolvidas fora de ordem, apenas a consulta atual altera cards, total, offset e estado de erro. Paginação antiga, retry antigo e erro tardio também não interferem.
- Em mudança rápida de filtros, faixa inválida, retorno do perfil e desmontagem, não há buscas duplicadas, alterações tardias de URL, nem tentativa de anexar páginas da busca anterior.
- Preservar testes de histórias, consulta na URL, debounce, erro e retry. Adicionar regressões com promises controladas e rodar lint, typecheck e a suíte Nuxt. [Testes de catálogo](../../../test/nuxt/catalog.spec.ts) · [Testes de URL](../../../test/nuxt/catalog-filter-query.spec.ts)
