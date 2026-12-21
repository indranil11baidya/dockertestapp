FROM node:22

WORKDIR /testapp

COPY package*.json ./

RUN npm install

COPY . .

CMD ["node", "server.js"]