#!/bin/sh
set -ef

compose() {
  # Allow a space-separated command prefix such as "docker compose".
  ${COMPOSE:-docker compose} "$@"
}

check_image() {
  if ! docker image inspect atlas-frontend-challenge:local >/dev/null 2>&1; then
    printf '%s\n' 'Run sh scripts/docker.sh init first.' >&2
    exit 1
  fi
}

db_up() {
  compose up -d --wait db
}

run_app() {
  compose run --rm --pull never app yarn "$@"
}

db_push() {
  check_image
  db_up
  run_app db:push
}

case "${1:-help}" in
  init) compose build app ;;
  up)
    check_image
    compose up --no-build --detach --renew-anon-volumes app
    ;;
  down) compose down ;;
  logs) compose logs --follow app ;;
  db-up) db_up ;;
  db-push) db_push ;;
  db-seed)
    db_push
    run_app db:seed
    ;;
  test)
    check_image
    run_app test --run
    ;;
  test-coverage-server)
    check_image
    db_up
    run_app test:coverage:server
    ;;
  test-coverage|lint|lint-fix|typecheck|build)
    check_image
    run_app "$(printf '%s' "$1" | tr '-' ':')"
    ;;
  check-image) check_image ;;
  help|-h|--help)
    printf '%s\n' 'Usage: sh scripts/docker.sh <command>' \
      'Commands: init up down logs db-up db-push db-seed test test-coverage' \
      '          test-coverage-server lint lint-fix typecheck build check-image'
    ;;
  *)
    printf 'Unknown command: %s. Run sh scripts/docker.sh help.\n' "$1" >&2
    exit 2
    ;;
esac
