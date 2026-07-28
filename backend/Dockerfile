FROM node:20-slim

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends graphicsmagick ghostscript && \
    rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Defensive: ocrAgent.js and upload.js already create uploads/ at runtime
# (fs.mkdirSync) if missing, but ensuring it exists at build time too means
# the uploads-data volume never mounts onto a path that doesn't exist yet.
RUN mkdir -p /app/uploads

EXPOSE 5000

CMD ["node", "server.js"]