import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { AiStockService } from './ai-stock.service';
import { FinmindStockListItem } from '../common/interfaces';
import { StockList } from '../stocks/entities/stock-list.entity';

@Injectable()
export class AiStockSyncService {
  private readonly logger = new Logger(AiStockSyncService.name);
  private readonly SUPPORTED_MARKETS = new Set(['twse', 'tpex']);

  constructor(
    private readonly finmindService: AiStockService,
    @InjectRepository(StockList)
    private readonly stockListRepo: Repository<StockList>,
  ) {}

  // ==========================================
  // 排程任務：每天凌晨 2 點自動執行
  // ==========================================
  /**
   * 排程入口。
   * 負責觸發完整的股票清單同步流程，並統一記錄成功或失敗的執行結果。
   */
  @Cron('0 2 * * *')
  async handleDailyStockSync(): Promise<void> {
    this.logger.log('開始執行台股清單同步排程...');

    try {
      const syncedCount = await this.syncStockList();
      this.logger.log(`同步完成！成功更新 ${syncedCount} 筆股票至資料庫。`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '未知錯誤';
      this.logger.error(`同步失敗: ${message}`);
      throw error; // 🔥 拋出錯誤，讓呼叫此方法的人 (手動同步) 知道失敗了
    }
  }

  // ==========================================
  // 從資料庫抽出的方法 (給 Controller 用的)
  // ==========================================
  /**
   * 讀取目前系統資料庫中的股票主檔清單。
   * 給 Controller 或其他應用層在不重新打外部 API 的情況下直接取得最新資料。
   */
  async getAllStocksFromDb(): Promise<StockList[]> {
    return this.stockListRepo.find();
  }

  // ==========================================
  // 🚀 [手動觸發] 同步的方法
  // ==========================================
  /**
   * 手動同步入口。
   * 執行與排程相同的同步流程，完成後額外回傳最新的資料庫清單，方便 API 直接回應前端。
   */
  async triggerSyncManually(): Promise<{
    success: boolean;
    message: string;
    data: StockList[];
  }> {
    try {
      this.logger.log('開始執行手動台股清單同步...');
      const syncedCount = await this.syncStockList();
      this.logger.log(`手動同步完成！成功更新 ${syncedCount} 筆股票至資料庫。`);

      // 2. 寫入完成後，立刻從資料庫把最新鮮的資料撈出來
      const latestStocks = await this.getAllStocksFromDb();

      // 3. 一併回傳
      return {
        success: true,
        message: '手動同步完成，並回傳最新清單',
        data: latestStocks,
      };
    } catch (error: unknown) {
      // 如果同步失敗，攔截錯誤並回傳失敗狀態，避免伺服器 Crash
      const message =
        error instanceof Error ? error.message : '同步發生例外錯誤';
      return {
        success: false,
        message: `手動同步失敗: ${message}`,
        data: [],
      };
    }
  }

  /**
   * 核心同步流程的 orchestration。
   * 依序完成抓取、去重、映射與寫入，並回傳本次成功寫入的筆數。
   */
  private async syncStockList(): Promise<number> {
    const rawData = await this.fetchStockListItems();
    const dedupedItems = this.dedupeStockListItems(rawData);
    const entities = this.mapToStockEntities(dedupedItems);

    await this.saveStockList(entities);

    return entities.length;
  }

  /**
   * 向 FinMind 取得原始股票清單，並做最基本的資料形狀驗證。
   * 若回傳不是陣列，代表上游資料格式異常，直接中止同步流程。
   */
  private async fetchStockListItems(): Promise<FinmindStockListItem[]> {
    const rawData = await this.finmindService.getStockList();

    if (!Array.isArray(rawData)) {
      throw new Error('FinMind API 回傳的資料格式異常');
    }

    return rawData;
  }

  /**
   * 清洗並去除外部資料中的重複股票代號。
   * 目前只保留上市與上櫃資料，若同一檔股票出現多筆，會優先保留日期較新的那一筆。
   */
  private dedupeStockListItems(
    rawData: FinmindStockListItem[],
  ): FinmindStockListItem[] {
    const uniqueStockMap = new Map<string, FinmindStockListItem>();

    for (const item of rawData) {
      if (!this.isSupportedMarket(item)) {
        continue;
      }

      const existingItem = uniqueStockMap.get(item.stock_id);

      if (!existingItem || this.isMoreRecentItem(item, existingItem)) {
        uniqueStockMap.set(item.stock_id, item);
      }
    }

    return Array.from(uniqueStockMap.values());
  }

  /**
   * 判斷股票是否屬於目前支援同步的市場範圍。
   * 現階段僅同步台灣上市 (`twse`) 與上櫃 (`tpex`) 資料。
   */
  private isSupportedMarket(item: FinmindStockListItem): boolean {
    return this.SUPPORTED_MARKETS.has(item.type);
  }

  /**
   * 比較兩筆同股票代號資料的更新時間。
   * 若候選資料日期較新則回傳 true；若日期格式異常，會優先保留可解析的資料。
   */
  private isMoreRecentItem(
    candidate: FinmindStockListItem,
    current: FinmindStockListItem,
  ): boolean {
    const candidateDate = Date.parse(candidate.date);
    const currentDate = Date.parse(current.date);

    if (Number.isNaN(candidateDate)) {
      return false;
    }

    if (Number.isNaN(currentDate)) {
      return true;
    }

    return candidateDate > currentDate;
  }

  /**
   * 將清洗後的 FinMind 原始資料轉為可寫入資料庫的 `StockList` Entity 陣列。
   */
  private mapToStockEntities(items: FinmindStockListItem[]): StockList[] {
    return items.map((item) => this.toStockEntity(item));
  }

  /**
   * 將單筆 FinMind 股票資料映射成系統內的股票主檔 Entity。
   * 這裡集中處理 symbol、market 與 instrument type 等欄位正規化規則。
   */
  private toStockEntity(item: FinmindStockListItem): StockList {
    return this.stockListRepo.create({
      symbol: `${item.stock_id}.TW`,
      code: item.stock_id,
      name: item.stock_name,
      nameEn: null,
      aliases: null,
      market: 'TW',
      type: this.resolveInstrumentType(item),
      isActive: true,
    });
  }

  /**
   * 依據 FinMind 的產業分類推導系統內使用的商品類型。
   * 目前只區分 `ETF` 與一般股票 `EQUITY`。
   */
  private resolveInstrumentType(item: FinmindStockListItem): string {
    return item.industry_category.includes('ETF') ? 'ETF' : 'EQUITY';
  }

  /**
   * 以 `symbol` 作為衝突鍵將股票主檔寫入資料庫。
   * 若資料已存在則更新，否則建立新紀錄。
   */
  private async saveStockList(entities: StockList[]): Promise<void> {
    await this.stockListRepo.upsert(entities, ['symbol']);
  }
}
