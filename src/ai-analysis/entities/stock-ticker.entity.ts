import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('stock_tickers')
export class StockTicker {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  symbol: string; // 唯一機器代碼，例如: '2330.TW', 'TSM'

  @Column()
  code: string; // 顯示代碼，例如: '2330', 'TSM'

  @Column()
  name_cn: string; // 中文名: '台積電'

  @Column()
  name_en: string; // 英文名: 'Taiwan Semiconductor'

  @Column({ type: 'simple-array', nullable: true })
  alias: string[]; // 別名陣列: ['護國神山', '積體電路', '台積']

  @Column()
  market: string; // 市場標籤: 'TW', 'US', 'HK'

  @Column()
  type: string; // 類型: 'EQUITY', 'ETF'

  @UpdateDateColumn()
  updated_at: Date; // 紀錄上次同步時間
}
