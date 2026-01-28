import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { StoresService } from './stores.service';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';

describe('StoresService', () => {
  let service: StoresService;
  let repository: Repository<Store>;

  const mockStore: Store = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Test Store',
    address: '123 Test St',
    phone: '+1-555-0100',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    products: [],
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    count: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoresService,
        {
          provide: getRepositoryToken(Store),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<StoresService>(StoresService);
    repository = module.get<Repository<Store>>(getRepositoryToken(Store));

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new store', async () => {
      const createStoreDto: CreateStoreDto = {
        name: 'New Store',
        address: '456 New St',
        phone: '+1-555-0200',
      };

      mockRepository.create.mockReturnValue(mockStore);
      mockRepository.save.mockResolvedValue(mockStore);

      const result = await service.create(createStoreDto);

      expect(mockRepository.create).toHaveBeenCalledWith(createStoreDto);
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockStore);
    });
  });

  describe('findAll', () => {
    it('should return an array of stores', async () => {
      const stores = [mockStore];
      mockRepository.find.mockResolvedValue(stores);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(stores);
    });
  });

  describe('findOne', () => {
    it('should return a store if found', async () => {
      mockRepository.findOne.mockResolvedValue(mockStore);

      const result = await service.findOne(mockStore.id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockStore.id },
      });
      expect(result).toEqual(mockStore);
    });

    it('should throw NotFoundException if store not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return the store', async () => {
      const updateDto = { name: 'Updated Store' };
      const updatedStore = { ...mockStore, ...updateDto };

      mockRepository.findOne.mockResolvedValue(mockStore);
      mockRepository.save.mockResolvedValue(updatedStore);

      const result = await service.update(mockStore.id, updateDto);

      expect(result.name).toEqual('Updated Store');
    });

    it('should throw NotFoundException if store not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', { name: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove the store', async () => {
      mockRepository.findOne.mockResolvedValue(mockStore);
      mockRepository.remove.mockResolvedValue(mockStore);

      await service.remove(mockStore.id);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockStore);
    });

    it('should throw NotFoundException if store not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('exists', () => {
    it('should return true if store exists', async () => {
      mockRepository.count.mockResolvedValue(1);

      const result = await service.exists(mockStore.id);

      expect(result).toBe(true);
    });

    it('should return false if store does not exist', async () => {
      mockRepository.count.mockResolvedValue(0);

      const result = await service.exists('non-existent-id');

      expect(result).toBe(false);
    });
  });
});
