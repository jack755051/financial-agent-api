// src/ai-stock/ai-stock.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiStockController } from './ai-stock.controller';
import { AiStockService } from './ai-stock.service';
import { StockList } from './entities/stock-list.entity';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [TypeOrmModule.forFeature([StockList]), HttpModule],
  controllers: [AiStockController],
  providers: [AiStockService],
})
export class AiStockModule {}
