FROM node:22-alpine

WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
COPY config ./config

ENV NODE_ENV=production
USER node

EXPOSE 8081 8082
CMD ["node", "src/server.mjs"]
