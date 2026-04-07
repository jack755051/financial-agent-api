import { Module } from '@nestjs/common';
import { FinmindApiClient } from './finmind-api.client';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [],
  providers: [FinmindApiClient],
  exports: [FinmindApiClient],
})
export class FinmindModule {}
