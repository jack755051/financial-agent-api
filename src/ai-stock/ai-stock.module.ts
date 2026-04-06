// src/ai-stock/ai-stock.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiStockService } from './ai-stock.service';
import { StockList } from './entities/stock-list.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StockList])],
  providers: [AiStockService],
})
export class AiStockModule {}
