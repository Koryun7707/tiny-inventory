import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { StoresService } from '../stores/stores.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly storesService: StoresService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Verify store exists
    const storeExists = await this.storesService.exists(createProductDto.storeId);
    if (!storeExists) {
      throw new BadRequestException(
        `Store with ID "${createProductDto.storeId}" not found`,
      );
    }

    // Check for duplicate SKU if provided
    if (createProductDto.sku) {
      const existingProduct = await this.productRepository.findOne({
        where: { sku: createProductDto.sku },
      });
      if (existingProduct) {
        throw new BadRequestException(
          `Product with SKU "${createProductDto.sku}" already exists`,
        );
      }
    }

    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  async findAll(
    filterDto: FilterProductsDto,
  ): Promise<PaginatedResponseDto<Product>> {
    const {
      page = 1,
      limit = 10,
      category,
      storeId,
      minPrice,
      maxPrice,
      minStock,
      maxStock,
      search,
      lowStockOnly,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filterDto;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.store', 'store');

    // Apply filters
    if (category) {
      queryBuilder.andWhere('product.category = :category', { category });
    }

    if (storeId) {
      queryBuilder.andWhere('product.storeId = :storeId', { storeId });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    if (minStock !== undefined) {
      queryBuilder.andWhere('product.quantity >= :minStock', { minStock });
    }

    if (maxStock !== undefined) {
      queryBuilder.andWhere('product.quantity <= :maxStock', { maxStock });
    }

    if (search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search OR product.sku ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (lowStockOnly) {
      queryBuilder.andWhere('product.quantity < 10');
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('product.isActive = :isActive', { isActive });
    }

    // Get total count
    const totalItems = await queryBuilder.getCount();

    // Apply sorting
    const validSortFields = ['name', 'price', 'quantity', 'createdAt', 'category'];
    const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`product.${actualSortBy}`, sortOrder);

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const products = await queryBuilder.getMany();

    return new PaginatedResponseDto(products, page, limit, totalItems);
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['store'],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return product;
  }

  async findByStore(storeId: string): Promise<Product[]> {
    // Verify store exists
    await this.storesService.findOne(storeId);

    return this.productRepository.find({
      where: { storeId },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    // Check for duplicate SKU if changing
    if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
      const existingProduct = await this.productRepository.findOne({
        where: { sku: updateProductDto.sku },
      });
      if (existingProduct) {
        throw new BadRequestException(
          `Product with SKU "${updateProductDto.sku}" already exists`,
        );
      }
    }

    Object.assign(product, updateProductDto);
    return this.productRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
  }
}
