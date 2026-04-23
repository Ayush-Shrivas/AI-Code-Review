FROM node:22-alpine

WORKDIR /app

COPY package.json /app/package.json
COPY apps/frontend/package.json /app/apps/frontend/package.json
COPY packages/shared/package.json /app/packages/shared/package.json

RUN npm install

COPY apps/frontend /app/apps/frontend
COPY packages /app/packages

WORKDIR /app/apps/frontend

RUN npm run build

CMD ["npm", "run", "start"]
