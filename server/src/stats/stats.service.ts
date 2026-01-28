import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../stores/entities/store.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getOverview(): Promise<{
    totalStores: number;
    activeStores: number;
    totalProducts: number;
    activeProducts: number;
    totalInventoryValue: number;
    totalQuantity: number;
    averageProductsPerStore: number;
    lowStockProductsCount: number;
    outOfStockProductsCount: number;
  }> {
    // Get store counts
    const [totalStores, activeStores] = await Promise.all([
      this.storeRepository.count(),
      this.storeRepository.count({ where: { isActive: true } }),
    ]);

    // Get product stats
    const productStats = await this.productRepository
      .createQueryBuilder('product')
      .select([
        'COUNT(product.id)::int as "totalProducts"',
        'COUNT(CASE WHEN product.isActive = true THEN 1 END)::int as "activeProducts"',
        'COALESCE(SUM(product.price * product.quantity), 0)::float as "totalInventoryValue"',
        'COALESCE(SUM(product.quantity), 0)::int as "totalQuantity"',
        'COUNT(CASE WHEN product.quantity < 10 AND product.quantity > 0 THEN 1 END)::int as "lowStockProductsCount"',
        'COUNT(CASE WHEN product.quantity = 0 THEN 1 END)::int as "outOfStockProductsCount"',
      ])
      .getRawOne();

    const averageProductsPerStore =
      totalStores > 0 ? productStats.totalProducts / totalStores : 0;

    return {
      totalStores,
      activeStores,
      totalProducts: productStats.totalProducts || 0,
      activeProducts: productStats.activeProducts || 0,
      totalInventoryValue: parseFloat(productStats.totalInventoryValue || '0'),
      totalQuantity: productStats.totalQuantity || 0,
      averageProductsPerStore: Math.round(averageProductsPerStore * 100) / 100,
      lowStockProductsCount: productStats.lowStockProductsCount || 0,
      outOfStockProductsCount: productStats.outOfStockProductsCount || 0,
    };
  }

  async getInventoryValueByStore(): Promise<{
    data: {
      storeId: string;
      storeName: string;
      totalValue: number;
      productCount: number;
      percentageOfTotal: number;
    }[];
    totalValue: number;
  }> {
    const storeValues = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.products', 'product')
      .select([
        'store.id as "storeId"',
        'store.name as "storeName"',
        'COALESCE(SUM(product.price * product.quantity), 0)::float as "totalValue"',
        'COUNT(product.id)::int as "productCount"',
      ])
      .groupBy('store.id')
      .orderBy('"totalValue"', 'DESC')
      .getRawMany();

    const totalValue = storeValues.reduce(
      (sum, s) => sum + parseFloat(s.totalValue || '0'),
      0,
    );

    const data = storeValues.map((store) => ({
      storeId: store.storeId,
      storeName: store.storeName,
      totalValue: parseFloat(store.totalValue || '0'),
      productCount: store.productCount || 0,
      percentageOfTotal:
        totalValue > 0
          ? Math.round((parseFloat(store.totalValue || '0') / totalValue) * 10000) / 100
          : 0,
    }));

    return { data, totalValue };
  }

  async getCategoryDistribution(): Promise<{
    data: {
      category: string;
      productCount: number;
      totalQuantity: number;
      totalValue: number;
      averagePrice: number;
      percentageOfProducts: number;
    }[];
  }> {
    const totalProducts = await this.productRepository.count();

    const categoryStats = await this.productRepository
      .createQueryBuilder('product')
      .select([
        'product.category as category',
        'COUNT(product.id)::int as "productCount"',
        'COALESCE(SUM(product.quantity), 0)::int as "totalQuantity"',
        'COALESCE(SUM(product.price * product.quantity), 0)::float as "totalValue"',
        'COALESCE(AVG(product.price), 0)::float as "averagePrice"',
      ])
      .groupBy('product.category')
      .orderBy('"productCount"', 'DESC')
      .getRawMany();

    const data = categoryStats.map((cat) => ({
      category: cat.category,
      productCount: cat.productCount || 0,
      totalQuantity: cat.totalQuantity || 0,
      totalValue: parseFloat(cat.totalValue || '0'),
      averagePrice: Math.round(parseFloat(cat.averagePrice || '0') * 100) / 100,
      percentageOfProducts:
        totalProducts > 0
          ? Math.round((cat.productCount / totalProducts) * 10000) / 100
          : 0,
    }));

    return { data };
  }

  async getLowStockProducts(): Promise<{
    data: {
      id: string;
      name: string;
      sku: string | null;
      quantity: number;
      storeName: string;
      storeId: string;
    }[];
    totalLowStock: number;
    totalOutOfStock: number;
  }> {
    const lowStockProducts = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.store', 'store')
      .where('product.quantity < 10')
      .orderBy('product.quantity', 'ASC')
      .getMany();

    const data = lowStockProducts.map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      quantity: product.quantity,
      storeName: product.store?.name || 'Unknown',
      storeId: product.storeId,
    }));

    const totalLowStock = data.filter((p) => p.quantity > 0).length;
    const totalOutOfStock = data.filter((p) => p.quantity === 0).length;

    return { data, totalLowStock, totalOutOfStock };
  }
}
