import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StatsService } from './stats.service';
import { Store } from '../stores/entities/store.entity';
import { Product } from '../products/entities/product.entity';

describe('StatsService', () => {
  let service: StatsService;

  const mockStoreRepository = {
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockProductRepository = {
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const createMockQueryBuilder = (result: any) => ({
    leftJoin: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getRawOne: jest.fn().mockResolvedValue(result),
    getRawMany: jest.fn().mockResolvedValue(result),
    getMany: jest.fn().mockResolvedValue(result),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatsService,
        {
          provide: getRepositoryToken(Store),
          useValue: mockStoreRepository,
        },
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<StatsService>(StatsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOverview', () => {
    it('should return system overview statistics', async () => {
      mockStoreRepository.count
        .mockResolvedValueOnce(4) // totalStores
        .mockResolvedValueOnce(3); // activeStores

      const productStats = {
        totalProducts: 20,
        activeProducts: 18,
        totalInventoryValue: '50000.00',
        totalQuantity: 500,
        lowStockProductsCount: 5,
        outOfStockProductsCount: 2,
      };

      mockProductRepository.createQueryBuilder.mockReturnValue(
        createMockQueryBuilder(productStats),
      );

      const result = await service.getOverview();

      expect(result).toEqual({
        totalStores: 4,
        activeStores: 3,
        totalProducts: 20,
        activeProducts: 18,
        totalInventoryValue: 50000,
        totalQuantity: 500,
        averageProductsPerStore: 5,
        lowStockProductsCount: 5,
        outOfStockProductsCount: 2,
      });
    });

    it('should handle empty database', async () => {
      mockStoreRepository.count.mockResolvedValue(0);

      const emptyStats = {
        totalProducts: 0,
        activeProducts: 0,
        totalInventoryValue: '0',
        totalQuantity: 0,
        lowStockProductsCount: 0,
        outOfStockProductsCount: 0,
      };

      mockProductRepository.createQueryBuilder.mockReturnValue(
        createMockQueryBuilder(emptyStats),
      );

      const result = await service.getOverview();

      expect(result.totalStores).toBe(0);
      expect(result.totalProducts).toBe(0);
      expect(result.averageProductsPerStore).toBe(0);
    });
  });

  describe('getInventoryValueByStore', () => {
    it('should return inventory value breakdown by store', async () => {
      const storeValues = [
        {
          storeId: '1',
          storeName: 'Store 1',
          totalValue: '30000.00',
          productCount: 10,
        },
        {
          storeId: '2',
          storeName: 'Store 2',
          totalValue: '20000.00',
          productCount: 8,
        },
      ];

      mockStoreRepository.createQueryBuilder.mockReturnValue({
        leftJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(storeValues),
      });

      const result = await service.getInventoryValueByStore();

      expect(result.totalValue).toBe(50000);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].percentageOfTotal).toBe(60);
      expect(result.data[1].percentageOfTotal).toBe(40);
    });
  });

  describe('getCategoryDistribution', () => {
    it('should return product distribution by category', async () => {
      mockProductRepository.count.mockResolvedValue(20);

      const categoryStats = [
        {
          category: 'electronics',
          productCount: 10,
          totalQuantity: 100,
          totalValue: '25000.00',
          averagePrice: '250.00',
        },
        {
          category: 'clothing',
          productCount: 10,
          totalQuantity: 200,
          totalValue: '15000.00',
          averagePrice: '75.00',
        },
      ];

      mockProductRepository.createQueryBuilder.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(categoryStats),
      });

      const result = await service.getCategoryDistribution();

      expect(result.data).toHaveLength(2);
      expect(result.data[0].percentageOfProducts).toBe(50);
    });
  });

  describe('getLowStockProducts', () => {
    it('should return products with low stock', async () => {
      const lowStockProducts = [
        {
          id: '1',
          name: 'Product 1',
          sku: 'SKU-001',
          quantity: 0,
          storeId: 'store-1',
          store: { name: 'Store 1' },
        },
        {
          id: '2',
          name: 'Product 2',
          sku: 'SKU-002',
          quantity: 5,
          storeId: 'store-1',
          store: { name: 'Store 1' },
        },
      ];

      mockProductRepository.createQueryBuilder.mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(lowStockProducts),
      });

      const result = await service.getLowStockProducts();

      expect(result.data).toHaveLength(2);
      expect(result.totalOutOfStock).toBe(1);
      expect(result.totalLowStock).toBe(1);
    });
  });
});
