#!/bin/sh
set -eu

image_modules=/opt/hirelocal/node_modules
mounted_modules=/app/node_modules

if [ ! -L "$mounted_modules" ]; then
  (
    flock 9
    if ! cmp -s /opt/hirelocal-dependencies-id "$mounted_modules/.docker-dependencies"; then
      find "$mounted_modules" -mindepth 1 -maxdepth 1 ! -name .docker-lock -exec rm -rf -- {} +
      cp -a "$image_modules/." "$mounted_modules/"
      cp /opt/hirelocal-dependencies-id "$mounted_modules/.docker-dependencies"
    fi
  ) 9>"$mounted_modules/.docker-lock"
fi

exec docker-entrypoint.sh "$@"
