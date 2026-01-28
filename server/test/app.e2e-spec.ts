import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('API (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Auth', () => {
    it('/api/auth/login (POST) - should login with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'admin@demo.com',
          password: 'demo123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe('admin@demo.com');

      authToken = response.body.accessToken;
    });

    it('/api/auth/login (POST) - should reject invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'admin@demo.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('/api/auth/me (GET) - should return current user', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.email).toBe('admin@demo.com');
    });

    it('/api/auth/me (GET) - should reject without token', async () => {
      await request(app.getHttpServer()).get('/api/auth/me').expect(401);
    });
  });

  describe('Stores', () => {
    let createdStoreId: string;

    it('/api/stores (GET) - should return all stores', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/stores')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('/api/stores (POST) - should create store with auth', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/stores')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Store',
          address: '123 Test Street',
          phone: '+1-555-1234',
        })
        .expect(201);

      expect(response.body.name).toBe('Test Store');
      createdStoreId = response.body.id;
    });

    it('/api/stores (POST) - should reject without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/stores')
        .send({
          name: 'Test Store',
          address: '123 Test Street',
        })
        .expect(401);
    });

    it('/api/stores (POST) - should validate input', async () => {
      await request(app.getHttpServer())
        .post('/api/stores')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '', // Invalid - empty
        })
        .expect(400);
    });

    it('/api/stores/:id (GET) - should return store by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/stores/${createdStoreId}`)
        .expect(200);

      expect(response.body.id).toBe(createdStoreId);
    });

    it('/api/stores/:id (GET) - should return 404 for non-existent store', async () => {
      await request(app.getHttpServer())
        .get('/api/stores/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });

    it('/api/stores/:id/stats (GET) - should return store stats', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/stores/${createdStoreId}/stats`)
        .expect(200);

      expect(response.body).toHaveProperty('totalProducts');
      expect(response.body).toHaveProperty('totalInventoryValue');
    });

    it('/api/stores/:id (PATCH) - should update store', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/stores/${createdStoreId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Store Name',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Store Name');
    });

    it('/api/stores/:id (DELETE) - should delete store', async () => {
      await request(app.getHttpServer())
        .delete(`/api/stores/${createdStoreId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });
  });

  describe('Products', () => {
    let storeId: string;
    let productId: string;

    beforeAll(async () => {
      // Create a store for products
      const storeResponse = await request(app.getHttpServer())
        .post('/api/stores')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Product Test Store',
          address: '456 Product Street',
        });
      storeId = storeResponse.body.id;
    });

    it('/api/products (GET) - should return paginated products', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/products')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta).toHaveProperty('page');
      expect(response.body.meta).toHaveProperty('totalItems');
    });

    it('/api/products (GET) - should support filtering', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/products?category=electronics&minPrice=10&maxPrice=1000')
        .expect(200);

      expect(response.body).toHaveProperty('data');
    });

    it('/api/products (POST) - should create product with auth', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Product',
          description: 'A test product',
          category: 'electronics',
          price: 99.99,
          quantity: 50,
          sku: 'TEST-001',
          storeId: storeId,
        })
        .expect(201);

      expect(response.body.name).toBe('Test Product');
      productId = response.body.id;
    });

    it('/api/products (POST) - should reject without storeId', async () => {
      await request(app.getHttpServer())
        .post('/api/products')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Product',
          category: 'electronics',
          price: 99.99,
          quantity: 50,
        })
        .expect(400);
    });

    it('/api/products/:id (GET) - should return product by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(response.body.id).toBe(productId);
      expect(response.body).toHaveProperty('store');
    });

    it('/api/products/:id (PATCH) - should update product', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          price: 149.99,
        })
        .expect(200);

      expect(parseFloat(response.body.price)).toBe(149.99);
    });

    it('/api/products/:id (DELETE) - should delete product', async () => {
      await request(app.getHttpServer())
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });

    afterAll(async () => {
      // Cleanup
      await request(app.getHttpServer())
        .delete(`/api/stores/${storeId}`)
        .set('Authorization', `Bearer ${authToken}`);
    });
  });

  describe('Stats', () => {
    it('/api/stats/overview (GET) - should return overview', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/stats/overview')
        .expect(200);

      expect(response.body).toHaveProperty('totalStores');
      expect(response.body).toHaveProperty('totalProducts');
      expect(response.body).toHaveProperty('totalInventoryValue');
    });

    it('/api/stats/inventory-value (GET) - should return inventory by store', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/stats/inventory-value')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('totalValue');
    });

    it('/api/stats/categories (GET) - should return category distribution', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/stats/categories')
        .expect(200);

      expect(response.body).toHaveProperty('data');
    });

    it('/api/stats/low-stock (GET) - should return low stock products', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/stats/low-stock')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('totalLowStock');
      expect(response.body).toHaveProperty('totalOutOfStock');
    });
  });
});
