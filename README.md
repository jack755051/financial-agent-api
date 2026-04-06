# 📈 Financial Agent API

這是一個基於 **NestJS** 與 **LangChain** 構建的 AI 財經助理後端服務。
透過整合 **DeepSeek** 大語言模型與自訂工具 (如 Yahoo Finance 爬蟲)，為前端提供即時的財經新聞分析與投資情緒摘要。

## 🛠️ 技術棧 (Tech Stack)

- **框架:** [NestJS](https://nestjs.com/) (TypeScript)
- **AI 整合:** LangChain (`@langchain/openai`, `@langchain/core`)
- **大語言模型:** DeepSeek (模型: `deepseek-chat`)
- **資料庫:** PostgreSQL + `pgvector` (支援未來 RAG 向量檢索)
- **快取系統:** Redis
- **資料來源:** `yahoo-finance2`

## 📂 專案結構 (Project Structure)

\`\`\`text
financial-agent-api/
├── docs/
│   └── charlie-ai-protocols/   # (Git Submodule) AI 提示詞與知識庫協議
├── src/
│   ├── ai-analysis/            # 核心模組：AI 財經分析 API
│   ├── tools/                  # AI 工具箱 (如：新聞爬蟲、財報抓取)
│   └── types/                  # 全域共用型別 (Interfaces / DTOs)
├── docker-compose.yml          # 基礎設施部署腳本
└── .env                        # 環境變數 (需自行建立)
\`\`\`

## 🚀 快速開始 (Getting Started)

### 1. 系統要求
- Node.js (v18+)
- Docker & Docker Compose
- DeepSeek API Key

### 2. 環境變數設定
在根目錄建立 `.env` 檔案，並填入以下資訊：
\`\`\`env
DEEPSEEK_API_KEY="sk-你的_API_KEY"
DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
\`\`\`

### 3. 安裝依賴與子模組
\`\`\`bash
# 安裝 Node 套件
npm install

# 初始化並更新 AI 協議知識庫 (Submodule)
git submodule update --init --recursive
\`\`\`

### 4. 啟動基礎設施 (Database & Redis)
\`\`\`bash
docker compose up -d
\`\`\`

### 5. 啟動開發伺服器
\`\`\`bash
npm run start:dev
\`\`\`

伺服器將於 \`http://localhost:3000\` 啟動。

## 📡 API 測試 (Endpoints)

### `POST /ai-analysis/news`
分析特定股票的最新新聞。

**Request Body:**
\`\`\`json
{
  "ticker": "2330.TW",
  "amount": 3
}
\`\`\`
