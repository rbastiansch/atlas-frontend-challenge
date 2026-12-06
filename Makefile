COMPOSE ?= docker compose

.DEFAULT_GOAL := init
TARGETS := init up down logs db-up db-push db-seed test test-coverage test-coverage-server lint lint-fix typecheck build check-image

.PHONY: $(TARGETS)

$(TARGETS):
	@COMPOSE="$(COMPOSE)" sh scripts/docker.sh $@
