# 🗺️ Financial Agent API - 專案開發藍圖 (Roadmap)

這份藍圖記錄了 AI 財經助理從「核心原型 (MVP)」到「企業級微服務 (Production-Ready Microservice)」的 4 個發展階段。
此專案旨在整合大語言模型 (DeepSeek)、向量檢索 (pgvector) 與後端微服務架構 (NestJS)，最終打造具備非同步處理與 RAG 能力的完整系統。

---

## 🟢 階段一：MVP 核心大腦 (原型驗證期)
**目標：打通「提問 -> 抓取資料 -> AI 分析 -> 資料庫儲存」的主線任務。**

- [x] 搭建純淨 NestJS 專案架構
- [x] 建立 Docker Compose 基礎設施 (PostgreSQL `pgvector` + Redis)
- [x] 整合 LangChain 與 DeepSeek API (`@langchain/openai`)
- [x] 實作 Tool Calling (掛載 Yahoo Finance 新聞爬蟲)
- [ ] 整合 TypeORM 與 PostgreSQL 連線
- [ ] 建立 `AnalysisHistory` 實體 (Entity)，紀錄 API 呼叫歷史與 Token 消耗
- [ ] 透過 Git Submodule 掛載 `charlie-ai-protocols` 提示詞知識庫
- [ ] 實作全域錯誤攔截器 (Global Exception Filter)，統一 API 錯誤回應格式

---

## 🟡 階段二：RAG 知識庫與非同步處理 (系統深化期)
**目標：解決 AI 爬網頁的延遲瓶頸，賦予系統長期記憶與向量檢索能力。**

- [ ] 整合 `@nestjs/schedule` 實作 Cron Jobs (每日自動抓取台股/美股重大新聞)
- [ ] 引入 `BullMQ` (搭配 Redis) 實作非同步任務佇列 (Background Tasks)
- [ ] 實作文字向量化 (Text Embedding) 邏輯，將新聞轉換為向量
- [ ] 深度運用 `pgvector` 實作 RAG (Retrieval-Augmented Generation) 相似度檢索
- [ ] 優化 AI Prompt：在送出請求前，自動附加資料庫中最相關的 5 則歷史新聞

---

## 🟠 階段三：前端對接與架構加固 (全端整合期)
**目標：準備對外見客，建立 API 防護網與自動化文件，並完成前後端串接。**

- [ ] 實作 API Rate Limiting (限流器)，防止單一 IP 惡意消耗 DeepSeek API 額度
- [ ] 實作 Redis Cache，快取熱門股票 (如 2330.TW) 的短期分析結果
- [ ] 整合 `@nestjs/swagger`，自動生成 OpenAPI 規格與測試文件
- [ ] 啟動前端專案 (Next.js / React)，實作 SWR 或 React Query 進行非同步資料獲取
- [ ] 實作前端 Loading 骨架屏 (Skeleton) 與即時串流 (Streaming) 體驗
- [ ] 在 Docker Compose 中加入 Nginx，設定反向代理 (Reverse Proxy) 與 CORS

---

## 🔴 階段四：部署、監控與維運 (生產上線期)
**目標：確保系統在雲端穩定運行，具備商業級的可靠度與自動化部署能力。**

- [ ] 撰寫 GitHub Actions 腳本，實作 CI/CD (自動化測試與 Docker Image 打包)
- [ ] 部署系統至雲端環境 (如 AWS EC2、GCP、Zeabur 或 Render)
- [ ] 拔除 `console.log`，導入 `Winston` 等專業日誌追蹤系統 (Logging)
- [ ] 評估並導入 APM (Application Performance Monitoring) 工具 (如 Sentry) 監控系統錯誤率
- [ ] 撰寫自動化腳本，定期備份 PostgreSQL 資料庫 (如備份至 S3)

---
*「架構的演進是一場馬拉松，重點不是一次寫出完美的系統，而是每一行程式碼都為下一階段做好準備。」*