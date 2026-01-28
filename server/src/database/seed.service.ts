import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../stores/entities/store.entity';
import { Product, ProductCategory } from '../products/entities/product.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const storeCount = await this.storeRepository.count();

    if (storeCount > 0) {
      this.logger.log('Database already seeded, skipping...');
      return;
    }

    this.logger.log('Seeding database...');

    // Create stores
    const stores = await this.storeRepository.save([
      {
        name: 'Downtown Electronics',
        address: '123 Main St, New York, NY 10001',
        phone: '+1-555-0101',
        isActive: true,
      },
      {
        name: 'Fashion Hub',
        address: '456 Oak Ave, Los Angeles, CA 90001',
        phone: '+1-555-0102',
        isActive: true,
      },
      {
        name: 'Fresh Market',
        address: '789 Pine Rd, Chicago, IL 60601',
        phone: '+1-555-0103',
        isActive: true,
      },
      {
        name: 'Home & Living',
        address: '321 Elm St, Houston, TX 77001',
        phone: '+1-555-0104',
        isActive: true,
      },
    ]);

    this.logger.log(`Created ${stores.length} stores`);

    // Create products for each store
    const products: Partial<Product>[] = [
      // Downtown Electronics (index 0)
      {
        name: 'Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        category: ProductCategory.ELECTRONICS,
        price: 149.99,
        quantity: 45,
        sku: 'ELEC-WH-001',
        storeId: stores[0].id,
      },
      {
        name: 'Smartphone Charger',
        description: 'Fast charging USB-C charger 65W',
        category: ProductCategory.ELECTRONICS,
        price: 29.99,
        quantity: 120,
        sku: 'ELEC-SC-002',
        storeId: stores[0].id,
      },
      {
        name: 'Bluetooth Speaker',
        description: 'Portable waterproof bluetooth speaker',
        category: ProductCategory.ELECTRONICS,
        price: 79.99,
        quantity: 8, // Low stock
        sku: 'ELEC-BS-003',
        storeId: stores[0].id,
      },
      {
        name: 'USB Hub 7-Port',
        description: 'USB 3.0 hub with 7 ports',
        category: ProductCategory.ELECTRONICS,
        price: 34.99,
        quantity: 0, // Out of stock
        sku: 'ELEC-UH-004',
        storeId: stores[0].id,
      },
      {
        name: 'Laptop Stand',
        description: 'Ergonomic aluminum laptop stand',
        category: ProductCategory.ELECTRONICS,
        price: 49.99,
        quantity: 25,
        sku: 'ELEC-LS-005',
        storeId: stores[0].id,
      },

      // Fashion Hub (index 1)
      {
        name: 'Cotton T-Shirt',
        description: '100% organic cotton t-shirt, various colors',
        category: ProductCategory.CLOTHING,
        price: 24.99,
        quantity: 200,
        sku: 'CLTH-TS-001',
        storeId: stores[1].id,
      },
      {
        name: 'Denim Jeans',
        description: 'Classic fit denim jeans',
        category: ProductCategory.CLOTHING,
        price: 59.99,
        quantity: 75,
        sku: 'CLTH-DJ-002',
        storeId: stores[1].id,
      },
      {
        name: 'Winter Jacket',
        description: 'Warm winter jacket with hood',
        category: ProductCategory.CLOTHING,
        price: 129.99,
        quantity: 5, // Low stock
        sku: 'CLTH-WJ-003',
        storeId: stores[1].id,
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes',
        category: ProductCategory.CLOTHING,
        price: 89.99,
        quantity: 40,
        sku: 'CLTH-RS-004',
        storeId: stores[1].id,
      },
      {
        name: 'Wool Sweater',
        description: 'Merino wool sweater',
        category: ProductCategory.CLOTHING,
        price: 79.99,
        quantity: 0, // Out of stock
        sku: 'CLTH-WS-005',
        storeId: stores[1].id,
      },

      // Fresh Market (index 2)
      {
        name: 'Organic Apples',
        description: 'Fresh organic apples, 1kg bag',
        category: ProductCategory.FOOD,
        price: 4.99,
        quantity: 150,
        sku: 'FOOD-OA-001',
        storeId: stores[2].id,
      },
      {
        name: 'Whole Grain Bread',
        description: 'Freshly baked whole grain bread',
        category: ProductCategory.FOOD,
        price: 3.49,
        quantity: 50,
        sku: 'FOOD-WB-002',
        storeId: stores[2].id,
      },
      {
        name: 'Almond Milk',
        description: 'Unsweetened almond milk, 1L',
        category: ProductCategory.FOOD,
        price: 4.29,
        quantity: 80,
        sku: 'FOOD-AM-003',
        storeId: stores[2].id,
      },
      {
        name: 'Dark Chocolate',
        description: '70% dark chocolate bar, 100g',
        category: ProductCategory.FOOD,
        price: 5.99,
        quantity: 3, // Low stock
        sku: 'FOOD-DC-004',
        storeId: stores[2].id,
      },
      {
        name: 'Greek Yogurt',
        description: 'Plain Greek yogurt, 500g',
        category: ProductCategory.FOOD,
        price: 6.49,
        quantity: 60,
        sku: 'FOOD-GY-005',
        storeId: stores[2].id,
      },

      // Home & Living (index 3)
      {
        name: 'Wooden Coffee Table',
        description: 'Solid oak coffee table, modern design',
        category: ProductCategory.FURNITURE,
        price: 249.99,
        quantity: 12,
        sku: 'FURN-CT-001',
        storeId: stores[3].id,
      },
      {
        name: 'Office Chair',
        description: 'Ergonomic office chair with lumbar support',
        category: ProductCategory.FURNITURE,
        price: 199.99,
        quantity: 20,
        sku: 'FURN-OC-002',
        storeId: stores[3].id,
      },
      {
        name: 'Bookshelf',
        description: '5-tier wooden bookshelf',
        category: ProductCategory.FURNITURE,
        price: 149.99,
        quantity: 7, // Low stock
        sku: 'FURN-BS-003',
        storeId: stores[3].id,
      },
      {
        name: 'Table Lamp',
        description: 'LED table lamp with adjustable brightness',
        category: ProductCategory.OTHER,
        price: 39.99,
        quantity: 35,
        sku: 'OTHR-TL-001',
        storeId: stores[3].id,
      },
      {
        name: 'Building Blocks Set',
        description: 'Educational building blocks for kids, 500 pieces',
        category: ProductCategory.TOYS,
        price: 34.99,
        quantity: 25,
        sku: 'TOYS-BB-001',
        storeId: stores[3].id,
      },
      {
        name: 'Remote Control Car',
        description: 'High-speed RC car with rechargeable battery',
        category: ProductCategory.TOYS,
        price: 49.99,
        quantity: 0, // Out of stock
        sku: 'TOYS-RC-002',
        storeId: stores[3].id,
      },
    ];

    await this.productRepository.save(products);

    this.logger.log(`Created ${products.length} products`);
    this.logger.log('Database seeding completed!');
  }
}
