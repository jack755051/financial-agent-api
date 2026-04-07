import { Controller, Get, Post } from '@nestjs/common';
import { AiStockService } from './ai-stock.service';
import { AiStockSyncService } from './ai-stock-sync.service';
import type { ApiResponse, FinmindStockListItem } from '../common/interfaces';
import { StockList } from '../stocks/entities/stock-list.entity';

@Controller('ai-stock')
export class AiStockController {
  constructor(
    private readonly aiStockService: AiStockService,
    private readonly syncService: AiStockSyncService,
  ) {}

  /**
   * 1. [測試用] 直接向 FinMind 請求最新股票清單
   * URL: GET /ai-stock/fetch-raw
   */
  @Get('fetch-raw')
  async getRawStockList(): Promise<ApiResponse<FinmindStockListItem[]>> {
    // 這裡拿到的已經是剝除外衣的純淨陣列了！
    const rawStockList = await this.aiStockService.getStockList();

    return {
      code: 0,
      success: true,
      message: '成功從 FinMind 取得即時清單',
      data: rawStockList,
    };
  }

  /**
   * 2. [操作] 手動觸發排程，將 FinMind 資料清洗後寫入資料庫
   * URL: POST /ai-stock/sync
   */
  @Post('sync')
  async syncStocksToDb(): Promise<ApiResponse<StockList[]>> {
    const result = await this.syncService.triggerSyncManually();

    return {
      code: 0,
      success: result.success,
      message: result.message,
      data: result.data, // 這裡會把寫入完成的最新資料吐給前端
    };
  }

  /**
   * 3. [正式 API] 給前端使用的股票清單（從你自己的資料庫撈出）
   * URL: GET /ai-stock/list
   */
  @Get('list')
  async getStocksFromDb(): Promise<ApiResponse<StockList[]>> {
    const stocks = await this.syncService.getAllStocksFromDb();

    return {
      code: 0,
      success: true,
      message: '成功取得系統股票清單',
      data: stocks,
    };
  }
}
