// src/finmind/messages/finmind.messages.ts
export const FinmindMessages = {
  // 啟動與系統日誌 (Developer Logs)
  LOGS: {
    SKIP_TOKEN_INIT:
      '[FinmindClient] 略過 Token 初始化，缺少 FINMIND_API_TOKEN',
    TOKEN_INIT_SUCCESS: '[FinmindClient] Token 初始化完成',
    TOKEN_INIT_FAILED: '[FinmindClient] Token 初始化失敗:',
  },

  // 錯誤處理 (Error Exceptions)
  ERRORS: {
    MISSING_ENV_TOKEN: '環境變數缺少 FINMIND_API_TOKEN',
    API_INTERNAL_ERROR: 'FinMind API 內部處理錯誤',
    API_REQUEST_FAILED: '第三方 API 請求失敗',
    UNKNOWN_ERROR: '第三方 API 請求發生未知的錯誤',
  },
} as const;
