import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Store } from '../../stores/entities/store.entity';

export enum ProductCategory {
  ELECTRONICS = 'electronics',
  CLOTHING = 'clothing',
  FOOD = 'food',
  FURNITURE = 'furniture',
  TOYS = 'toys',
  OTHER = 'other',
}

@Entity('products')
export class Product {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Product name', example: 'Wireless Headphones' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({
    description: 'Product description',
    example: 'High-quality wireless headphones with noise cancellation',
    required: false,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @ApiProperty({
    description: 'Product category',
    enum: ProductCategory,
    example: ProductCategory.ELECTRONICS,
  })
  @Column({ type: 'enum', enum: ProductCategory })
  category: ProductCategory;

  @ApiProperty({ description: 'Product price', example: 99.99 })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ description: 'Quantity in stock', example: 50 })
  @Column({ type: 'int', default: 0 })
  quantity: number;

  @ApiProperty({
    description: 'Stock Keeping Unit',
    example: 'WH-001',
    required: false,
  })
  @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
  sku: string | null;

  @ApiProperty({ description: 'Whether the product is active', example: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Store, (store) => store.products, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'storeId' })
  store: Store;

  @ApiProperty({ description: 'Store ID', example: 'uuid' })
  @Column()
  storeId: string;
}
