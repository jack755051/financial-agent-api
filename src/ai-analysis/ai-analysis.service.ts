import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { TickerQuoteResponse } from 'src/common/interfaces/ai-analysis.interface';
import { ApiResponse } from 'src/common/interfaces/api-response.interface';
import { AiAnalysisMessages } from 'src/messages'; // 確認你的路徑是否正確
import YahooFinance from 'yahoo-finance2'; // 改回大寫開頭的 Class 引入

// 依照 TypeScript 的要求，建立一個實例
const yahooFinance = new YahooFinance();

@Injectable()
export class AiAnalysisService {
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
