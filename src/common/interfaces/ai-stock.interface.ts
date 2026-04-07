export interface FinmindLoginRequest {
  user_id: string;
  password: string;
}

export interface FinmindLoginResponse {
  status: number;
  msg: string;
  token: string;
}

export interface FinmindApiError {
  response?: {
    data?: unknown;
  };
  message?: string;
}

export interface FinmindRawTicker {
  symbol?: string;
  shortname?: string;
  longname?: string;
  exchDisp?: string;
  exchange?: string;
  quoteType?: string;
}

export interface FinmindStockListItem {
  industry_category: string; // 產業別
  stock_id: string; // 股票代碼
  stock_name: string; // 股票名稱
  type: string; // 市場別
  date: string; // 更新日期
}
