FROM node:18-alpine AS builder

WORKDIR /usr/src/app


COPY .npmrc ./

COPY package.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build && \
    chgrp -R 0 /usr/src/app/dist && \
    chmod -R g=u /usr/src/app/dist


FROM node:18-alpine

WORKDIR /usr/src/app


COPY .npmrc ./

COPY package*.json ./

RUN npm ci --omit=dev --legacy-peer-deps

COPY --from=builder /usr/src/app/dist ./dist

EXPOSE 3000

CMD [ "node", "dist/main" ]
