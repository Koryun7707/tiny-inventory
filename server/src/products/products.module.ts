import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController, StoreProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { StoresModule } from '../stores/stores.module';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), StoresModule],
  controllers: [ProductsController, StoreProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
