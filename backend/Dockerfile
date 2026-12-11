FROM node:22-alpine

RUN apk add --no-cache openssl su-exec

WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma ./prisma

RUN apk add --no-cache --virtual .build-deps python3 make g++ \
  && npm ci \
  && npx prisma generate \
  && npm cache clean --force \
  && apk del .build-deps

COPY src ./src
COPY assets ./assets
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN chmod +x /usr/local/bin/docker-entrypoint.sh \
  && mkdir -p /app/uploads \
  && chown -R node:node /app

ENV NODE_ENV=production
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
EXPOSE 4000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "src/server.js"]
