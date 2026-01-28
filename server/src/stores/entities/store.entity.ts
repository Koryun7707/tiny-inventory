import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

@Entity('stores')
export class Store {
  @ApiProperty({ description: 'Unique identifier', example: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Store name', example: 'Downtown Electronics' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({
    description: 'Store address',
    example: '123 Main St, New York, NY 10001',
  })
  @Column({ length: 255 })
  address: string;

  @ApiProperty({
    description: 'Store phone number',
    example: '+1-555-0101',
    required: false,
  })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @ApiProperty({ description: 'Whether the store is active', example: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Product, (product) => product.store, { cascade: true })
  products: Product[];
}
