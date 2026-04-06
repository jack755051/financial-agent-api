export interface finmindLoginRequest {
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
