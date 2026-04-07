// src/ai-stock/ai-stock.module.ts
import { Module } from '@nestjs/common';
import { AiStockService } from './ai-stock.service';
import { AiStockController } from './ai-stock.controller';
import { FinmindModule } from '../finmind/finmind.module';
import { AiStockSyncService } from './ai-stock-sync.service';
import { StocksModule } from '../stocks/stocks.module';

@Module({
  imports: [FinmindModule, StocksModule],
  controllers: [AiStockController],
  providers: [AiStockService, AiStockSyncService],
})
export class AiStockModule {}
