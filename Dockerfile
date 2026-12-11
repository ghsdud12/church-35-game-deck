FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 8799
ENV PORT=8799
CMD ["node", "server.mjs"]
