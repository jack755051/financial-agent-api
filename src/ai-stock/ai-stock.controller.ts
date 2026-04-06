import { Controller, Get, Post } from '@nestjs/common';
import type { ApiResponse, IStockList } from 'src/common/interfaces'; // 確保引入路徑正確
import { AiStockService } from './ai-stock.service';

@Controller('ai-stock')
export class AiStockController {
  constructor(private readonly aiStockService: AiStockService) {}

  @Post('login')
  async LoginFinMind(): Promise<ApiResponse<{ token: string }>> {
    // 我們直接呼叫 Service，Service 會自己去讀 .env 裡的帳密
    const token = await this.aiStockService.getFinMindToken();

    // 嚴格遵守你的 ApiResponse 介面
    return {
      code: 0,
      success: true,
      message: 'FinMind 認證成功',
      data: {
        token: token,
      },
    };
  }

  @Get('stock-list')
  async GetStockList(): Promise<ApiResponse<IStockList>> {
    const rawStockList = await this.aiStockService.getStockList();

    return {
      code: 0,
      success: true,
      message: 'FinMind 認證成功',
      data: rawStockList,
    };
  }
}
