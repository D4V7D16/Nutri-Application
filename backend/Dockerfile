FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

# The official image's node user is uid/gid 1000, the group Render requires to read /etc/secrets.
USER node

# Render injects PORT (10000 by default); this only documents it.
EXPOSE 10000

CMD ["node", "src/server.ts"]
