import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { AiAnalysisMessages } from 'src/messages';
import { AiAnalysisService } from './ai-analysis.service';

@Controller('ai-analysis')
export class AiAnalysisController {
  constructor(private readonly aiAnalysisService: AiAnalysisService) {}

  @Get('search')
  async searchTicker(@Query('keyword') keyword: string) {
    // 1. 防呆檢查：確保關鍵字存在且不為空
    if (!keyword || keyword.trim() === '') {
      throw new BadRequestException(AiAnalysisMessages.ERRORS.KEYWORD_REQUIRED);
    }

    // 2. 轉交給 Service 處理
    return this.aiAnalysisService.lookupTicker(keyword.trim());
  }
}
