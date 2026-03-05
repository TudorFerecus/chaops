FROM node:alpine

WORKDIR /usr/src/chaos_backend

RUN apk update && apk add --no-cache openssl

COPY package*.json ./

COPY prisma ./prisma/

RUN npm install

RUN npx prisma generate

COPY . .

RUN npm run build

EXPOSE 8080

CMD ["node", "dist/index.js"]