// src/ai-stock/ai-stock.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiStockService } from './ai-stock.service';
import { StockList } from './entities/stock-list.entity';
import { HttpModule } from '@nestjs/axios';
import { AiStockController } from './ai-stock.controller';

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([StockList])],
  controllers: [AiStockController],
  providers: [AiStockService],
})
export class AiStockModule {}
