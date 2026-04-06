import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('analysis_history') // 這會成為 PostgreSQL 裡面的真實資料表名稱
export class AnalysisHistory {
  // 1. 主鍵 (Primary Key)：強烈建議用 UUID，安全性與擴充性都比流水號 (1, 2, 3...) 好
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 10, default: 'TW' })
  market: string; // 例如: 'TW', 'US', 'HK'

  // 2. 股票代號 (如: '2330.TW')
  @Column({ type: 'varchar', length: 20 })
  ticker: string;

  // 3. 參考新聞來源：因為這是一個陣列物件，PostgreSQL 超強的 'jsonb' 格式是完美選擇
  // 它可以讓我們把爬蟲抓到的 JSON 直接塞進去，未來甚至可以對 JSON 內容下 SQL 查詢
  @Column({ type: 'jsonb', nullable: true })
  news_sources: any;

  // 4. AI 分析報告：報告可能會很長，所以不用 varchar，改用 text
  @Column({ type: 'text' })
  ai_report: string;

  // 5. Token 消耗紀錄 (選填)：紀錄 AI 花了多少 Token，方便未來算成本或做限流
  @Column({ type: 'int', nullable: true })
  prompt_tokens: number;

  @Column({ type: 'int', nullable: true })
  completion_tokens: number;

  // 6. 時間戳記：TypeORM 會自動幫我們填入建立與更新時間
  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
