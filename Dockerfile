FROM node

ENV MONGODB_USERNAME=admin \
    MONGODB_PASSWORD=qwerty

WORKDIR /testapp

COPY . .

EXPOSE 5050

CMD ["node", "/testapp/server.js"]