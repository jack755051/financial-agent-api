import { Module } from '@nestjs/common';
import { AiAnalysisController } from './ai-analysis.controller';
import { AiAnalysisService } from './ai-analysis.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { StockTicker } from './entities/stock-ticker.entity';
import { AnalysisHistory } from './entities/analysis-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AnalysisHistory, StockTicker]),
    HttpModule,
  ],
  controllers: [AiAnalysisController],
  providers: [AiAnalysisService],
})
export class AiAnalysisModule {}
