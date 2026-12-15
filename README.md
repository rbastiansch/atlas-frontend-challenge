# HireLocal

Catálogo de 1.000 profissionais autônomos fictícios. Consulte perfis, busque por nome ou profissão e filtre ou ordene por preço. Desenvolvido para o [desafio front-end da Atlas](docs/challenge.md).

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
3. **Usabilidade e desempenho.** Priorizei exibir o cabeçalho e os filtros sem esperar pela API. Doze skeletons antecipam o formato dos cards no primeiro carregamento e durante a paginação. A busca por texto usa debounce. O Nuxt Image otimiza as fotos do OCI e usa lazy loading nas imagens depois do primeiro card, reduzindo o volume inicial de imagens.
4. **SEO.** A estrutura da página, os metadados e os perfis são renderizados no servidor. Os cards do catálogo chegam após a hidratação, então sua indexação depende de o buscador executar JavaScript.
5. **Deploy.** Configurei o deploy na Vercel com PostgreSQL no Neon. A aplicação usa uma `DATABASE_URL` privada com pool de conexões. Os comandos de esquema e seed usam a conexão direta com o Neon.
6. **Componentes.** Escolhi [Nuxt UI](https://ui.nuxt.com/docs/getting-started) pelo suporte à acessibilidade dos componentes baseados em Reka UI, incluindo navegação por teclado e gerenciamento de foco.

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

Escrevi prompts para orientar o Codex na geração da interface inicial a partir de referências visuais e usei a IA para discutir decisões de arquitetura e como implementá-las. Configurei as validações de TypeScript e ESLint e consultei a documentação oficial de Nuxt, Vue, Nuxt UI e das demais ferramentas ao longo da implementação.
