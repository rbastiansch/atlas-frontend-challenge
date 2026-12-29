# Performance e SEO do catálogo

## Diagnóstico

A home renderiza título, filtros e metadados no servidor. A primeira consulta em `useCatalogEmployees` usa `useLazyAsyncData` com `server: false`, então os cards e seus links dependem da hidratação e da resposta da API. Isso preserva o tempo de entrega do cabeçalho mesmo se o banco estiver lento. Também adia a descoberta dos links e pode atrasar o LCP se o elemento medido depender dos resultados. O código confirma a dependência de JavaScript para os cards. O impacto real em LCP e indexação precisa ser medido.

O catálogo busca 12 itens por página, com contagem e itens consultados na mesma transação PostgreSQL. Os perfis têm rota SSR própria. Hoje o scroll infinito depende de `IntersectionObserver`, então renderizar a primeira página no servidor tornaria apenas seus links imediatamente descobríveis na home. [Página inicial](../../../app/pages/index.vue) · [Carregamento](../../../app/composables/useCatalogEmployees.ts) · [Consulta](../../../server/utils/employees.ts) · [Decisões atuais](../../../README.md#decisões-de-arquitetura)

## Opções

| Opção | Benefício | Custo e condição |
| --- | --- | --- |
| SSR da primeira página com cache de dados | Cards no HTML e consultas filtradas corretas em acesso direto. Cache da consulta padrão evita o banco no caminho crítico quando aquecido. | Cache frio e combinação filtrada ainda esperam pela primeira consulta. Limitar o tempo de espera e medir no ambiente publicado. |
| Pré-renderizar a home padrão no build | Primeira página pronta para servir mesmo com o banco indisponível em runtime. | Exige fonte de dados disponível no build e atualização por deploy. É preciso tratar URLs filtradas separadamente para evitar mostrar o catálogo padrão com filtros ativos. |
| Cache de HTML com ISR na Vercel | Resposta rápida em cache hit e atualização periódica. | Geração inicial ainda pode esperar pela consulta. Validar regras de cache para query strings, HTML e payload no deploy antes de usar `routeRules` em `/`. |

O modo lazy mantém a navegação interna fluida. No primeiro acesso SSR, o Nuxt espera o dado para incluí-lo no HTML mesmo com `lazy: true`. Para eliminar a dependência de uma consulta ao vivo no primeiro acesso, a solução precisa de HTML pré-gerado ou dados prontos em cache. [Índice Nuxt](https://nuxt.com/llms.txt) · [useAsyncData no Nuxt 4](https://nuxt.com/docs/4.x/api/composables/use-async-data) · [Renderização híbrida](https://nuxt.com/docs/4.x/guide/concepts/rendering#hybrid-rendering)

## Implementação proposta

1. Medir a rota atual em build de produção. Capturar HTML sem JS e registrar TTFB, LCP, elemento de LCP e CLS em perfil mobile, com cache frio e quente. Correlacionar com os tempos de API e banco disponíveis no PostHog.
2. Prototipar SSR lazy só para a primeira página, com o mesmo contrato de API e estado derivado da query normalizada. Reusar o payload na hidratação. Usar os mesmos dados e parâmetros no servidor e na hidratação. Se a faixa for inválida, manter a validação de formulário e pular a consulta.
3. Usar cache compartilhado apenas para a consulta pública padrão de offset zero. Começar com validade proposta de 60 s e revalidação em segundo plano onde o deploy oferecer suporte. Validar o cache entre instâncias e o comportamento após atualização dos dados. A consulta filtrada usa os próprios parâmetros e segue sem esse cache na primeira versão.
4. Usar timeout no carregamento inicial do SSR. Começar com orçamento experimental de 800 ms para a busca da página inicial e ajustar com a linha de base. Em timeout ou erro, responder com cabeçalho, filtros e estado de erro recuperável, com ação de tentar novamente. Confirmar o limite efetivo com a chamada interna do Nitro e considerar um limite no banco caso o cancelamento HTTP deixe consultas em execução. O fallback de erro não deve alimentar o cache de sucesso.
5. Definir a home limpa como URL canônica para variantes de filtro equivalentes para fins de busca. Preservar os filtros na navegação interna e em links compartilhados. Se a meta incluir descoberta de todo o catálogo, prever sitemap com URLs canônicas de perfil ou páginas de listagem navegáveis por links HTML. Tratar essa expansão após validar a primeira página.

## Aceite

- Em acesso direto a `/`, a resposta HTTP de sucesso inclui nomes, profissões e links dos 12 primeiros perfis sem JavaScript. A hidratação reutiliza os dados e não duplica a consulta do offset zero.
- Uma URL filtrada válida retorna o conjunto correto e mantém a consulta ao abrir um perfil e voltar. Testar também faixa inválida, API lenta e falha da primeira página.
- Em navegação interna com dados lentos, o layout aparece com feedback de carregamento. Em acesso direto com falha, o tempo do fallback respeita o orçamento acordado e o retry funciona.
- Comparar as medianas de pelo menos cinco execuções por cenário usando o mesmo dispositivo emulado, rede e volume de dados. Validar melhora no LCP mobile quando o resultado for o elemento medido e verificar o custo em TTFB frio. Se o custo superar o orçamento, priorizar a pré-renderização da home padrão com atualização explícita.
