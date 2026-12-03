FROM node:26-bookworm-slim

RUN npm install --global yarn@1.22.22

WORKDIR /app

COPY . .
RUN yarn install --frozen-lockfile --non-interactive

EXPOSE 3000
CMD ["yarn", "dev", "--host", "0.0.0.0"]
