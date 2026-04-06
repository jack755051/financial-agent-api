import { InjectRedis } from '@nestjs-modules/ioredis';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class AiStockService implements OnApplicationBootstrap {
  // 定義一個內部預設值，如果 ENV 沒設就用這個 (24小時)
  private readonly DEFAULT_TTL = 86400;

  constructor(@InjectRedis() private readonly redis: Redis) {}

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
}
