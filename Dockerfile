FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --prod --frozen-lockfile
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["pnpm", "start"]
