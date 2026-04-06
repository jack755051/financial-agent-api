import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('stock_list')
export class StockList {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column()
  symbol: string; // 機器認的代號，例如：2330.TW 或 AAPL

  @Index()
  @Column()
  code: string; // 顯示用的代號，例如：2330 或 AAPL

  @Index()
  @Column()
  name: string; // 股票名稱，例如：台積電

  @Column({ nullable: true })
  nameEn: string; // 英文名稱（美股必備）

  @Column()
  market: string; // 市場標籤：TW, US, HK

  @Column()
  type: string; // 類型：EQUITY (股票), ETF

  @Column({ default: true })
  isActive: boolean; // 是否還在市，下市則改為 false

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
