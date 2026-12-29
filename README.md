# HireLocal

Catálogo de 1.000 profissionais autônomos fictícios. Consulte perfis, busque por nome ou profissão, filtre por faixa de preço e ordene por nome ou preço. Desenvolvido para o [desafio front-end da Atlas](docs/challenge.md).

## Como rodar localmente

### Com Docker

Você precisa do Docker Compose. Se tiver Make, use:

```sh
cp .env.example .env
make init
make db-seed
make up
```

`make db-seed` aplica o esquema e insere ou atualiza os mesmos 1.000 perfis a cada execução. Use `make logs` para acompanhar os logs do app e `make down` para parar os contêineres.

O código é montado diretamente no contêiner durante o desenvolvimento. Se alterar o `package.json` ou o `yarn.lock`, rode `make init` e depois `make up`. O app reutiliza o volume de `node_modules` e sincroniza seu conteúdo com a imagem quando a camada de dependências muda.

Sem Make, execute na raiz do repositório:

```sh
cp .env.example .env
sh scripts/docker.sh init
sh scripts/docker.sh db-seed
sh scripts/docker.sh up
```

O script aceita os mesmos alvos do Makefile, incluindo `logs`, `down`, `test` e `test-coverage-server`. Use `sh scripts/docker.sh help` para listar todos.

### Sem Docker

Você precisa de Node.js 26, Yarn Classic e PostgreSQL 17 em execução. Crie um banco local chamado `hirelocal` e use um usuário com permissão para criar tabelas e habilitar a extensão `unaccent`. Ajuste a URL às credenciais e à porta do seu banco.

```sh
yarn install --frozen-lockfile
export DATABASE_URL='postgresql://USUARIO:SENHA@127.0.0.1:5432/hirelocal'
yarn db:push
yarn db:seed
yarn dev
```

Nos dois casos, abra [localhost:3000](http://localhost:3000).

## Decisões de arquitetura

1. **Framework.** Escolhi Vue 3, Nuxt 4 e TypeScript para reunir componentes, rotas, renderização e uma API Nitro no mesmo projeto.
2. **Dados e busca.** PostgreSQL e Drizzle executam busca que ignora acentos, filtro por preço, ordenação e paginação no banco. A API retorna até 12 perfis por vez. A busca, os filtros e a ordenação ficam na URL.
3. **Usabilidade e desempenho.** A navegação interna mantém cabeçalho e filtros disponíveis enquanto busca resultados. Doze skeletons representam os cards quando a lista ainda carrega ou quando uma nova página é solicitada. A busca por texto usa debounce e cancela consultas substituídas. O Nuxt Image usa lazy loading nas fotos depois do primeiro card.
4. **SEO e primeira página.** O HTML inicial inclui até 12 cards e seus links. A hidratação reaproveita esses dados e a paginação continua no cliente. A primeira página pública sem filtros usa o cache padrão do Nitro, com revalidação após 60 segundos. O armazenamento compartilhado entre instâncias depende da implantação. No acesso direto, a consulta inicial tem um limite de 800 ms. Se a consulta falhar ou ultrapassar esse limite, o cabeçalho, os filtros e a opção de tentar novamente são renderizados.
5. **Compressão de arquivos estáticos.** O Nitro gera versões Brotli e gzip no build. O CSS principal é servido como arquivo separado, com cerca de **23 kB em Brotli**, ante **213 kB sem compressão**. A primeira página continua no HTML renderizado pelo servidor.
6. **Deploy.** Configurei o deploy na Vercel com PostgreSQL no Neon. A aplicação usa uma `DATABASE_URL` privada com pool de conexões. Os comandos de esquema e seed usam a conexão direta com o Neon.
7. **Componentes.** Escolhi [Nuxt UI](https://ui.nuxt.com/docs/getting-started) pelo suporte à acessibilidade dos componentes baseados em Reka UI, incluindo navegação por teclado e gerenciamento de foco.

## Acessibilidade e documentação de componentes

Adotei [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) como meta de acessibilidade. O app tem controles com rótulos, navegação por teclado, foco visível, um link para ir direto ao conteúdo principal e anúncios de carregamento e resultados para leitores de tela. Testei manualmente a navegação na listagem e nos perfis com o VoiceOver.

### Como rodar o Storybook

Na raiz do repositório, com Node.js 26 e Yarn Classic, instale as dependências e inicie o Storybook:

```sh
yarn install --frozen-lockfile
yarn storybook
```

Abra [localhost:6006](http://localhost:6006) para consultar os estados padrão, de carregamento, sem resultados e de erro. As convenções de componentes e layout estão nas [diretrizes de UI](docs/ui-guidelines.md).

## Testes e validação

Usei TDD nas rotas da API e nos principais fluxos de busca e carregamento. Ao longo do desenvolvimento, acrescentei testes unitários, de regressão e de componentes. Os testes de interface usam Testing Library e reutilizam histórias do Storybook para simular ações do usuário, como digitar uma busca, ordenar pelo teclado, limpar filtros e tentar novamente. Uso `data-test-id` únicos para identificar ações específicas e papéis e nomes acessíveis para verificar o que a interface oferece ao usuário.

- No Docker, use `make test`, `make lint`, `make typecheck` e `make build`.
- Para medir a cobertura no Docker, use `make test-coverage` para o app e `make test-coverage-server` para o Nitro. Execute `make db-seed` antes da primeira medição do Nitro.
- Fora do Docker, rode `yarn test:coverage` para o app. Para o Nitro, use a `DATABASE_URL` do banco local populado. Se estiver usando o banco do Docker pelo host, a porta é `55432`.

  ```sh
  DATABASE_URL=postgresql://hirelocal:hirelocal@127.0.0.1:55432/hirelocal yarn test:coverage:server
  ```

Configurei uma [pipeline no GitHub Actions](.github/workflows/pr-validate.yml) para validar pull requests com lint, checagem de tipos, cobertura mínima de 85% nas suítes de interface e servidor e build da aplicação.

### Validação ao commitar

Na raiz do repositório, com Node.js e Yarn disponíveis no host, instale as dependências e ative o hook do Git uma vez por clone:

```sh
yarn install --frozen-lockfile
yarn lefthook install
```

O `pre-commit` executa `yarn lint`, `yarn typecheck` e `yarn test --run`. Se alguma validação falhar, o commit é bloqueado. Para rodar as mesmas verificações sem criar um commit, use `yarn lefthook run pre-commit`.

## Logs

O PostHog registra ações no navegador, exceções, status da API e tempos no navegador, no Nitro e no PostgreSQL. O evento `catalog.api.response` inclui a query validada em JSON ou o ID do perfil, inclusive quando uma consulta falha. No sucesso da listagem, registra a quantidade de itens da página e uma amostra com o primeiro item, em JSON. No sucesso do perfil, registra o ID retornado. Para ativar a telemetria, preencha `NUXT_PUBLIC_POSTHOG_KEY` e `NUXT_PUBLIC_POSTHOG_HOST`. Na Vercel, os logs recebem o valor de `VERCEL_ENV` quando disponível.

## Uso de IA

Usei o Codex ao longo do projeto, da criação da interface à revisão do código. O trabalho seguiu estas etapas.

1. **Criação da interface.** Escrevi prompts com referências visuais para gerar a UI inicial. Usei o resultado como ponto de partida para iterar sobre layout, responsividade e acessibilidade.
2. **Planejamento com specs.** Antes de implementar, descrevi o problema, o escopo e os critérios de aceite em especificações que orientaram o código e a validação. [Specs do projeto](docs/specs/)
3. **Implementação com TDD e subagentes.** O Codex orquestrou subagentes Luna, cada um responsável por uma spec. O ciclo começou com testes que expressavam o comportamento esperado, seguiu com a implementação para fazê-los passar e, com os testes passando, avançou para a refatoração e uma nova execução das verificações.
4. **Revisão independente por IA.** Após a implementação, um agente Sol que não participou do desenvolvimento comparou as alterações com as specs. Os pontos levantados orientaram as correções, a reexecução dos testes e a conferência final.
