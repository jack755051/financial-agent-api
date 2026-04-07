import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('stock_list')
export class StockList {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column()
  symbol: string;

  @Index()
  @Column()
  code: string;

  @Index()
  @Column()
  name: string;

  @Column({ type: 'varchar', name: 'name_en', nullable: true })
  nameEn: string | null;

  @Column({ type: 'simple-array', nullable: true })
  aliases: string[] | null;

  @Column()
  market: string;

  @Column()
  type: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
