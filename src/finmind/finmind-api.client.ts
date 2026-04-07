import { InjectRedis } from '@nestjs-modules/ioredis';
import { HttpService } from '@nestjs/axios';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import Redis from 'ioredis';
import { Method, isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

// 如果你的別名已經設定成功，可以使用 '@messages'，否則請保持這個相對路徑
import { FinmindMessages } from '../messages/index';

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

  async onApplicationBootstrap(): Promise<void> {
    if (!this.hasFinMindToken()) {
      console.warn(FinmindMessages.LOGS.SKIP_TOKEN_INIT);
      return;
    }
    try {
      await this.getFinMindToken();
      console.log(FinmindMessages.LOGS.TOKEN_INIT_SUCCESS);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '未知錯誤';
      console.error(`${FinmindMessages.LOGS.TOKEN_INIT_FAILED} ${message}`);
    }
  }

  private hasFinMindToken(): boolean {
    return Boolean(process.env.FINMIND_API_TOKEN?.trim());
  }

  private async getFinMindToken(): Promise<string> {
    const redisKey = process.env.FINMIND_REDIS_KEY || 'finmind:token';
    const tokenTtl = process.env.FINMIND_TOKEN_TTL || this.DEFAULT_TTL;
    const ttl = parseInt(tokenTtl.toString(), 10) || this.DEFAULT_TTL;
    const token = process.env.FINMIND_API_TOKEN?.trim();

    if (!token) throw new Error(FinmindMessages.ERRORS.MISSING_ENV_TOKEN);

    const cachedToken = await this.redis.get(redisKey);
    if (cachedToken) return cachedToken;

    await this.redis.set(redisKey, token, 'EX', ttl);
    return token;
  }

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

  private async sendRequest<T, D = unknown>(
    method: Method,
    path: string,
    options: { data?: D; params?: RequestParams } = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const token = await this.getFinMindToken();

    const finalParams: RequestParams = {
      ...options.params,
      token,
    };

    try {
      // 這裡刻意讓 request 接收 unknown，因為我們要自己剝離外層，不能直接套用 T
      const response = await firstValueFrom(
        this.httpService.request<unknown>({
          method,
          url,
          data: options.data,
          params: finalParams,
        }),
      );

      const resData = response.data as Record<string, unknown>;

      if (typeof resData.status === 'number' && resData.status !== 200) {
        const errorMsg =
          typeof resData.msg === 'string'
            ? resData.msg
            : FinmindMessages.ERRORS.API_INTERNAL_ERROR;
        throw new Error(errorMsg);
      }

      // 🔥 關鍵解法：直接剝去 { msg, status } 外衣，只回傳裡面的 data 屬性並斷言為泛型 T
      return resData.data as T;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        const axiosData = error.response?.data as
          | Record<string, unknown>
          | undefined;
        const msg =
          typeof axiosData?.msg === 'string' ? axiosData.msg : error.message;
        throw new Error(`${FinmindMessages.ERRORS.API_REQUEST_FAILED}: ${msg}`);
      }

      if (error instanceof Error) {
        throw new Error(
          `${FinmindMessages.ERRORS.API_REQUEST_FAILED}: ${error.message}`,
        );
      }

      throw new Error(FinmindMessages.ERRORS.UNKNOWN_ERROR);
    }
  }
}
