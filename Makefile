COMPOSE ?= docker compose
RUN = $(COMPOSE) run --rm --pull never app

.PHONY: init up down logs db-up db-migrate db-seed test lint typecheck build check-image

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

db-migrate: check-image db-up
	$(RUN) yarn db:migrate

db-seed: db-migrate
	$(RUN) yarn db:seed

test: check-image
	$(RUN) yarn test --run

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
