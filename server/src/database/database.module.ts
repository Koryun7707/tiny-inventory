import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { Store } from '../stores/entities/store.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Store, Product])],
  providers: [SeedService],
  exports: [SeedService],
})
export class DatabaseModule {}
