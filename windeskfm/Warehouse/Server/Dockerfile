FROM node:16-alpine AS builder

WORKDIR /usr/src/app

COPY .npmrc ./

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build && \
    chgrp -R 0 /usr/src/app/dist && \
    chmod -R g=u /usr/src/app/dist

FROM node:16-alpine

WORKDIR /usr/src/app


COPY .npmrc ./

COPY package*.json ./

RUN npm ci --omit=dev --legacy-peer-deps

COPY --from=builder /usr/src/app ./

RUN apk update && \
    apk add openjdk17-jre-headless

EXPOSE 3000

RUN export NODE_OPTIONS='--max_old_space_size=164096 --max-http-header-size=164384'

CMD [ "npm","start" ] 
