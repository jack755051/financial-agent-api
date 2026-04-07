import { Injectable, InternalServerErrorException } from '@nestjs/common';
import YahooFinance from 'yahoo-finance2'; // 改回大寫開頭的 Class 引入
import { ApiResponse, TickerQuoteResponse } from '../common/interfaces';
import { AiAnalysisMessages } from '../messages';

// 依照 TypeScript 的要求，建立一個實例
const yahooFinance = new YahooFinance();

@Injectable()
export class AiAnalysisService {
  /**
   * 根據使用者輸入的關鍵字查詢 Yahoo Finance 股票候選清單。
   * 會先呼叫搜尋 API，再將結果轉成系統前端可直接使用的標準回應格式。
   */
  async lookupTicker(keyword: string) {
    try {
      const encodedKeyword = encodeURIComponent(keyword);
      const result = await yahooFinance.search(encodedKeyword, {
        newsCount: 0,
      });

      console.log(result);

      const cleanQuotes = result.quotes
        .filter((quote) => quote.isYahooFinance)
        .map((quote) => ({
          symbol: quote.symbol,
          name: quote.shortname || quote.longname || '',
          exchange: quote.exchDisp || quote.exchange || '',
          type: quote.quoteType || 'EQUITY',
        }));

      const response: ApiResponse<TickerQuoteResponse[]> = {
        code: 0,
        success: true,
        message: AiAnalysisMessages.SUCCESS?.SEARCH_COMPLETED || '搜尋成功',
        data: cleanQuotes,
      };

      return response;
    } catch (error) {
      console.error(`[Error] 搜尋 Ticker 失敗 (${keyword}):`, error);
      throw new InternalServerErrorException(
        AiAnalysisMessages.ERRORS.FETCH_YAHOO_FAILED,
      );
    }
  }
}
