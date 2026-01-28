import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
    const store = this.storeRepository.create(createStoreDto);
    return this.storeRepository.save(store);
  }

  async findAll(): Promise<Store[]> {
    return this.storeRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Store> {
    const store = await this.storeRepository.findOne({
      where: { id },
    });

    if (!store) {
      throw new NotFoundException(`Store with ID "${id}" not found`);
    }

    return store;
  }

  async findOneWithProducts(id: string): Promise<Store> {
    const store = await this.storeRepository.findOne({
      where: { id },
      relations: ['products'],
    });

    if (!store) {
      throw new NotFoundException(`Store with ID "${id}" not found`);
    }

    return store;
  }

  async update(id: string, updateStoreDto: UpdateStoreDto): Promise<Store> {
    const store = await this.findOne(id);
    Object.assign(store, updateStoreDto);
    return this.storeRepository.save(store);
  }

  async remove(id: string): Promise<void> {
    const store = await this.findOne(id);
    await this.storeRepository.remove(store);
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.storeRepository.count({ where: { id } });
    return count > 0;
  }

  async getStoreStats(id: string): Promise<{
    storeId: string;
    storeName: string;
    totalProducts: number;
    totalQuantity: number;
    totalInventoryValue: number;
    averagePrice: number;
    productsByCategory: { category: string; count: number; value: number }[];
    lowStockProducts: number;
    outOfStockProducts: number;
  }> {
    const store = await this.findOne(id);

    const stats = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.products', 'product')
      .where('store.id = :id', { id })
      .select([
        'store.id as "storeId"',
        'store.name as "storeName"',
        'COUNT(product.id)::int as "totalProducts"',
        'COALESCE(SUM(product.quantity), 0)::int as "totalQuantity"',
        'COALESCE(SUM(product.price * product.quantity), 0)::float as "totalInventoryValue"',
        'COALESCE(AVG(product.price), 0)::float as "averagePrice"',
        'COUNT(CASE WHEN product.quantity < 10 AND product.quantity > 0 THEN 1 END)::int as "lowStockProducts"',
        'COUNT(CASE WHEN product.quantity = 0 THEN 1 END)::int as "outOfStockProducts"',
      ])
      .groupBy('store.id')
      .getRawOne();

    // Get products by category
    const categoryStats = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.products', 'product')
      .where('store.id = :id', { id })
      .select([
        'product.category as category',
        'COUNT(product.id)::int as count',
        'COALESCE(SUM(product.price * product.quantity), 0)::float as value',
      ])
      .groupBy('product.category')
      .getRawMany();

    return {
      storeId: store.id,
      storeName: store.name,
      totalProducts: stats?.totalProducts || 0,
      totalQuantity: stats?.totalQuantity || 0,
      totalInventoryValue: parseFloat(stats?.totalInventoryValue || '0'),
      averagePrice: parseFloat(stats?.averagePrice || '0'),
      productsByCategory: categoryStats.filter((c) => c.category !== null),
      lowStockProducts: stats?.lowStockProducts || 0,
      outOfStockProducts: stats?.outOfStockProducts || 0,
    };
  }
}
