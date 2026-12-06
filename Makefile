COMPOSE ?= docker compose
RUN = $(COMPOSE) run --rm --pull never app

.PHONY: init up down logs db-up db-push db-seed test test-coverage test-coverage-server lint typecheck build check-image

init:
	$(COMPOSE) build app

up: check-image
	$(COMPOSE) up --no-build --detach --renew-anon-volumes app

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs --follow app

db-up:
	$(COMPOSE) up -d --wait db

db-push: check-image db-up
	$(RUN) yarn db:push

db-seed: db-push
	$(RUN) yarn db:seed

test: check-image
	$(RUN) yarn test --run

test-coverage: check-image
	$(RUN) yarn test:coverage

test-coverage-server: check-image db-up
	$(RUN) yarn test:coverage:server

lint: check-image
	$(RUN) yarn lint

lint-fix: check-image
	$(RUN) yarn lint:fix

typecheck: check-image
	$(RUN) yarn typecheck

build: check-image
	$(RUN) yarn build

check-image:
	@docker image inspect atlas-frontend-challenge:local >/dev/null 2>&1 || { echo 'Run make init first.' >&2; exit 1; }
