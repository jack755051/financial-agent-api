import { Module } from '@nestjs/common';
import { AiAnalysisController } from './ai-analysis.controller';
import { AiAnalysisService } from './ai-analysis.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalysisHistory } from './entities/analysis-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AnalysisHistory])],
  controllers: [AiAnalysisController],
  providers: [AiAnalysisService],
})
export class AiAnalysisModule {}
