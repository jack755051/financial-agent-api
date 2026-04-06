export const AiAnalysisMessages = {
  // 錯誤訊息區
  ERRORS: {
    KEYWORD_REQUIRED: '請提供有效的搜尋關鍵字 (keyword)',
    TICKER_NOT_FOUND: '找不到該股票代號',
    FETCH_YAHOO_FAILED: '無法取得股票資訊，請稍後再試',
    API_KEY_MISSING: 'AI 服務設定異常，請檢查環境變數',
  },

  // 成功訊息區 (如果有需要統一回傳格式的話)
  SUCCESS: {
    SEARCH_COMPLETED: '搜尋成功',
    ANALYSIS_COMPLETED: 'AI 分析報告生成完畢',
  },

  // 驗證訊息區 (給 DTO 用)
  VALIDATION: {
    TICKER_FORMAT_INVALID: '股票代號格式錯誤 (例如應為 2330.TW)',
  },
} as const;
