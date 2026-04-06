import { FinmindRawTicker, TickerQuoteResponse } from 'src/common/interfaces';

export class TickerMapper {
  static toClient(raw: FinmindRawTicker): TickerQuoteResponse {
    return {
      symbol: raw.symbol ?? '',
      name: raw.shortname ?? raw.longname ?? raw.symbol ?? '',
      exchange: raw.exchDisp || raw.exchange || 'Unknown',
      type: raw.quoteType || 'EQUITY',
    };
  }
}
