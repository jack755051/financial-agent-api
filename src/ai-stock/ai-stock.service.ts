import { Injectable } from '@nestjs/common';
import { FinmindApiClient } from '../finmind/finmind-api.client';
import { FinmindStockListItem } from '../common/interfaces';

@Injectable()
export class AiStockService {
  constructor(private readonly finmindClient: FinmindApiClient) {}

  /**
   * 從 FinMind API 取得台灣股票清單（TaiwanStockInfo）。
   * 所有的 Token 注入、URL 拼接與錯誤處理都已經由 FinmindApiClient 接管。
   * @returns FinMind 回傳的股票清單資料
   */
  async getStockList(): Promise<FinmindStockListItem[]> {
    return this.finmindClient.get<FinmindStockListItem[]>('/data', {
      dataset: 'TaiwanStockInfo',
    });
  }
}
