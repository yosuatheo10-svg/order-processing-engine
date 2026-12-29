FROM node:22-alpine
WORKDIR /app
RUN apk upgrade --no-cache
COPY package*.json ./
RUN npm ci --omit=dev && rm -rf /usr/local/lib/node_modules/npm
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
