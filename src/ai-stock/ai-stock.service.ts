import { InjectRedis } from '@nestjs-modules/ioredis';
import { HttpService } from '@nestjs/axios';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import Redis from 'ioredis';
import { firstValueFrom } from 'rxjs';
import { IStockList } from 'src/common/interfaces';

@Injectable()
export class AiStockService implements OnApplicationBootstrap {
  // 定義一個內部預設值，如果 ENV 沒設就用這個 (24小時)
  private readonly DEFAULT_TTL = 86400;
  private readonly baseUrl = process.env.FINMIND_BASEURL;

  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly httpService: HttpService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.hasFinMindToken()) {
      console.warn(
        '[Startup] 略過 FinMind Token 初始化，缺少 FINMIND_API_TOKEN',
      );
      return;
    }

    try {
      await this.getFinMindToken();
      console.log('[Startup] FinMind Token 初始化完成');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      console.error('[Startup] FinMind Token 初始化失敗:', message);
    }
  }

  async getFinMindToken(): Promise<string> {
    const redisKey = process.env.FINMIND_REDIS_KEY || 'finmind:token';
    const tokenTtl = process.env.FINMIND_TOKEN_TTL || this.DEFAULT_TTL;
    const ttl = parseInt(tokenTtl.toString(), 10) || this.DEFAULT_TTL;
    const token = process.env.FINMIND_API_TOKEN?.trim();

    if (!token) {
      throw new Error('缺少 FinMind Token 設定：請確認 FINMIND_API_TOKEN');
    }

    const cachedToken = await this.redis.get(redisKey);
    if (cachedToken) {
      console.log('[Redis] 命中快取 Token');
      return cachedToken;
    }

    console.log('[API] Redis 沒資料，準備初始化 FinMind Token...');
    await this.redis.set(redisKey, token, 'EX', ttl);
    return token;
  }

  private hasFinMindToken(): boolean {
    return Boolean(process.env.FINMIND_API_TOKEN?.trim());
  }

  async getStockList(): Promise<IStockList> {
    // 1. 取得 Token (會自動走 Redis 快取)
    const token = await this.getFinMindToken();
    const baseUrl = this.baseUrl
      ? `${this.baseUrl}/data`
      : 'https://api.finmindtrade.com/api/v4/data';

    // 2. 設定請求參數 (對應 Python 的 parameter)
    const params = {
      dataset: 'TaiwanStockInfo',
      token: token, // FinMind 支援直接放在 params
    };

    try {
      // 3. 發送 GET 請求 (對應 Python 的 requests.get)
      // 使用 firstValueFrom 將 RxJS Observable 轉為 Promise
      const response = await firstValueFrom(
        this.httpService.get<IStockList>(baseUrl, { params }),
      );

      // 4. 回傳資料 (對應 Python 的 resp.json())
      // 注意：FinMind 的結構通常是 { msg: "success", status: 200, data: [...] }
      return response.data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown error';
      console.error('[API] 取得股票清單失敗:', message);
      throw new Error('無法從 FinMind 取得股票清單');
    }
  }
}
