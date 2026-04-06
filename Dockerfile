# 使用輕量級的 Node.js 映像檔
FROM node:20-alpine AS builder

WORKDIR /app

# 先複製 package.json 安裝套件 (利用 Docker 緩存機制加速)
COPY package*.json ./
RUN npm install

# 複製所有原始碼並打包
COPY . .
RUN npm run build

# 啟動階段
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

EXPOSE 3000

# 啟動編譯後的 NestJS
CMD ["npm", "run", "start:prod"]
