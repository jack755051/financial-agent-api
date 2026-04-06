import { InjectRedis } from '@nestjs-modules/ioredis';
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import Redis from 'ioredis';
import { firstValueFrom } from 'rxjs';
import { FinmindApiError, FinmindLoginResponse } from 'src/common/interfaces';

@Injectable()
export class AiStockService {
  // 定義一個內部預設值，如果 ENV 沒設就用這個 (24小時)
  private readonly DEFAULT_TTL = 86400;

  constructor(
    @InjectRedis() private readonly redis: Redis,
    private readonly httpService: HttpService,
  ) {}

  async getFinMindToken(): Promise<string> {
    // 1. 從 ENV 拿 Key 名稱與 TTL
    const redisKey = process.env.FINMIND_REDIS_KEY || 'finmind:token';
    const baseUrl =
      process.env.FINMIND_BASEURL || 'https://api.finmindtrade.com/api/v4';
    const tokenTtl = process.env.FINMIND_TOKEN_TTL || this.DEFAULT_TTL;

    // 2. 轉型 TTL：字串轉整數，如果失敗則用預設值
    const ttl = parseInt(tokenTtl.toString(), 10) || this.DEFAULT_TTL;

    const cachedToken = await this.redis.get(redisKey);
    if (cachedToken) {
      console.log('[Redis] 命中快取 Token');
      return cachedToken;
    }

    console.log('[API] Redis 沒資料，準備登入 FinMind...');
    const url = `${baseUrl}/login`;
    const payload = {
      user_id: process.env.FINMIND_USER_ID,
      password: process.env.FINMIND_PASSWORD,
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post<FinmindLoginResponse>(url, payload),
      );
      const data = response.data;

      if (data.status !== 200) {
        throw new Error(`FinMind 錯誤: ${data.msg}`);
      }

      const newToken = data.token;

      // 3. 存入 Redis，使用解析後的 ttl
      await this.redis.set(redisKey, newToken, 'EX', ttl);

      return newToken;
    } catch (error) {
      const err = error as AxiosError | FinmindApiError | Error;
      const errorMessage =
        ('response' in err && err.response?.data) ||
        ('message' in err && err.message) ||
        'unknown error';
      console.error('FinMind 登入失敗:', errorMessage);
      throw error;
    }
  }
}
