FROM node:26-bookworm-slim

RUN npm install --global yarn@1.22.22

WORKDIR /app

COPY package.json yarn.lock ./
RUN npm pkg delete scripts.postinstall \
    && yarn install --frozen-lockfile --non-interactive \
    && yarn cache clean \
    && cat /proc/sys/kernel/random/uuid > /opt/hirelocal-dependencies-id \
    && mkdir /opt/hirelocal \
    && mv node_modules /opt/hirelocal/node_modules \
    && ln -s /opt/hirelocal/node_modules node_modules

COPY . .
RUN yarn postinstall

COPY scripts/docker-entrypoint.sh /usr/local/bin/hirelocal-entrypoint

EXPOSE 3000
ENTRYPOINT ["sh", "/usr/local/bin/hirelocal-entrypoint"]
CMD ["yarn", "dev", "--host", "0.0.0.0"]
