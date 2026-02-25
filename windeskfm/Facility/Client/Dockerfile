FROM node:18-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
ENV NODE_OPTIONS="--max-old-space-size=4096"
RUN npm run build && \
    chgrp -R 0 /usr/src/app && \
    chmod -R g=u /usr/src/app

FROM node:18-alpine
WORKDIR /usr/src/app
COPY --from=builder /usr/src/app /usr/src/app
USER node
EXPOSE 3000
RUN export NODE_ENV='production'

CMD ["npx","serve","-s","dist"]
