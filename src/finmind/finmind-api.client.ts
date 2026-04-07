import { InjectRedis } from '@nestjs-modules/ioredis';
import { HttpService } from '@nestjs/axios';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import Redis from 'ioredis';
import { Method, isAxiosError } from 'axios'; // 👈 新增 isAxiosError
import { firstValueFrom } from 'rxjs';

// 定義乾淨的 Query 參數型別，拒絕 any
type RequestParams = Record<string, string | number | boolean | undefined>;

@Injectable()
export class FinmindApiClient implements OnApplicationBootstrap {
  private readonly baseUrl =
    process.env.FINMIND_BASEURL || 'https://api.finmindtrade.com/api/v4';
  private readonly DEFAULT_TTL = 86400;

  constructor(
    private readonly httpService: HttpService,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  // ==========================================
  // 生命週期：啟動時自動初始化 Token
  // ==========================================
  async onApplicationBootstrap(): Promise<void> {
    if (!this.hasFinMindToken()) {
      console.warn('[FinmindClient] 略過 Token 初始化，缺少 FINMIND_API_TOKEN');
      return;
    }
    try {
      await this.getFinMindToken();
      console.log('[FinmindClient] Token 初始化完成');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '未知錯誤';
      console.error('[FinmindClient] Token 初始化失敗:', message);
    }
  }

  // ==========================================
  // Token 管理邏輯
  // ==========================================
  private hasFinMindToken(): boolean {
    return Boolean(process.env.FINMIND_API_TOKEN?.trim());
  }

  private async getFinMindToken(): Promise<string> {
    const redisKey = process.env.FINMIND_REDIS_KEY || 'finmind:token';
    const tokenTtl = process.env.FINMIND_TOKEN_TTL || this.DEFAULT_TTL;
    const ttl = parseInt(tokenTtl.toString(), 10) || this.DEFAULT_TTL;
    const token = process.env.FINMIND_API_TOKEN?.trim();

    if (!token) throw new Error('缺少 FINMIND_API_TOKEN');

    const cachedToken = await this.redis.get(redisKey);
    if (cachedToken) return cachedToken;

    await this.redis.set(redisKey, token, 'EX', ttl);
    return token;
  }

  // ==========================================
  // 公開方法 (Public API)
  // T: 回傳資料型別, D: 傳送資料型別
  // ==========================================
  async get<T>(path: string, params?: RequestParams): Promise<T> {
    return this.sendRequest<T>('GET', path, { params });
  }

  async post<T, D = unknown>(
    path: string,
    data?: D,
    params?: RequestParams,
  ): Promise<T> {
    return this.sendRequest<T, D>('POST', path, { data, params });
  }

  async put<T, D = unknown>(path: string, data?: D): Promise<T> {
    return this.sendRequest<T, D>('PUT', path, { data });
  }

  async delete<T>(path: string, params?: RequestParams): Promise<T> {
    return this.sendRequest<T>('DELETE', path, { params });
  }

  // ==========================================
  // 核心邏輯 (Private Method)
  // ==========================================
  private async sendRequest<T, D = unknown>(
    method: Method,
    path: string,
    options: { data?: D; params?: RequestParams } = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const token = await this.getFinMindToken();

    // 這裡我們明確定義 finalParams 的結構，消除 Unsafe assignment
    const finalParams: RequestParams = {
      ...options.params,
      token,
    };

    try {
      const response = await firstValueFrom(
        this.httpService.request<T>({
          method,
          url,
          data: options.data,
          params: finalParams,
        }),
      );

      // 嚴格型別檢查 FinMind 專屬的 200 錯誤狀態
      // 將 response.data 視為一個不知名但以字串為 key 的物件來進行安全檢查
      const resData = response.data as Record<string, unknown>;

      if (typeof resData.status === 'number' && resData.status !== 200) {
        const errorMsg =
          typeof resData.msg === 'string' ? resData.msg : 'API 內部錯誤';
        throw new Error(errorMsg);
      }

      return response.data;
    } catch (error: unknown) {
      // 1. 如果是 Axios 丟出的網路錯誤
      if (isAxiosError(error)) {
        // 安全地提取 Axios 錯誤裡面的 response data (符合嚴格換行排版)
        const axiosData = error.response?.data as
          | Record<string, unknown>
          | undefined;

        const msg =
          typeof axiosData?.msg === 'string' ? axiosData.msg : error.message;
        throw new Error(`第三方 API 請求失敗: ${msg}`);
      }

      // 2. 如果是我們自己上方 throw 出來的 Error (例如 status !== 200)
      if (error instanceof Error) {
        throw new Error(`第三方 API 請求失敗: ${error.message}`);
      }

      // 3. 終極保底處理
      throw new Error('第三方 API 請求發生未知的錯誤');
    }
  }
}
