FROM node:20-alpine

WORKDIR /app

# Enable corepack for Yarn
RUN corepack enable

COPY . .

# This succeeds - full install with devDependencies
# RUN yarn install

# This fails - production install without devDependencies
RUN yarn workspaces focus --production @repro/server

CMD ["node", "packages/server/index.js"]
