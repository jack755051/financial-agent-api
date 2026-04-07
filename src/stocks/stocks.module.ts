import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockList } from './entities/stock-list.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StockList])],
  exports: [TypeOrmModule],
})
export class StocksModule {}
