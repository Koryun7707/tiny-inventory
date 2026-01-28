# Tiny Inventory Management System

A full-stack inventory management application for tracking stores and their products.

## Quick Start

```bash
docker compose up --build
```

Once running:
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:3001/api
- **Swagger Docs**: http://localhost:3001/api/docs

## Demo Credentials

```
Email: admin@demo.com
Password: demo123
```

## API Sketch

```
POST   /api/auth/login                    # Login with email/password
GET    /api/auth/me                       # Get current user (protected)

GET    /api/stores                        # List all stores
GET    /api/stores/:id                    # Get store details
GET    /api/stores/:id/stats              # Get store statistics (aggregation)
POST   /api/stores                        # Create store (protected)
PATCH  /api/stores/:id                    # Update store (protected)
DELETE /api/stores/:id                    # Delete store (protected)

GET    /api/products?page=1&category=electronics&minPrice=10  # Filtered products
GET    /api/products/:id                  # Get product details
POST   /api/products                      # Create product (protected)
PATCH  /api/products/:id                  # Update product (protected)
DELETE /api/products/:id                  # Delete product (protected)

GET    /api/stats/overview                # System-wide statistics
GET    /api/stats/inventory-value         # Inventory value by store
GET    /api/stats/categories              # Product distribution by category
GET    /api/stats/low-stock               # Low stock alerts
```

## Decisions & Trade-offs

### Backend

1. **NestJS** - Chosen for its modular architecture, built-in TypeScript support, and excellent documentation. Provides decorators-based approach that makes code clean and maintainable.

2. **PostgreSQL** - Production-ready RDBMS with excellent support for complex aggregations needed for statistics. Provides ACID compliance and handles concurrent operations well.

3. **TypeORM** - Declarative entity definitions with decorators that integrate seamlessly with NestJS. Auto-generates migrations and provides query builder for complex operations.

4. **JWT Authentication** - Stateless authentication that works well with REST APIs. Simple implementation with hardcoded demo user as per requirements.

5. **Class-validator** - Provides declarative validation with decorators, automatic error messages, and integrates well with NestJS pipes.

### Frontend

1. **React + Vite** - Fast development experience with HMR. Vite provides optimal build output with code splitting.

2. **TanStack Query** - Handles caching, background refetching, and loading/error states automatically. Significantly reduces boilerplate for data fetching.

3. **Tailwind CSS v4** - Utility-first approach enables rapid UI development without context switching. New v4 provides better performance and smaller bundle.

4. **React Router v6** - Standard routing solution with nested routes and protected route patterns.

### Architecture Trade-offs

- **In-memory seed data** over migrations: Simpler setup for demo, data resets on container restart. In production, would use migration-based seeding.

- **Hardcoded user** over full auth system: Meets requirements while keeping scope manageable. Would add proper user management in production.

- **Synchronize: true** in TypeORM: Convenient for development, but would use migrations in production to avoid data loss.

- **Frontend filtering** via query params: Enables shareable URLs and browser history integration, but requires backend to handle all filter combinations.

## Testing Approach

### Backend Testing

**Unit Tests** (`npm test`):
- Service layer tests with mocked repositories
- Focus on business logic: validation, aggregation calculations, error handling
- Tests for AuthService, StoresService, StatsService

**E2E Tests** (`npm run test:e2e`):
- API endpoint integration tests
- Tests authentication flow and protected routes
- Validates request/response formats and HTTP status codes
- Tests pagination and filtering behavior

### Testing Rationale

- **Unit tests** cover business logic independently of infrastructure
- **E2E tests** verify the full request/response cycle
- **Mocked database** in tests for isolation and speed
- Focus on critical paths: auth, CRUD operations, statistics calculations

### What's Not Tested (time constraints)

- Frontend component tests (would use React Testing Library)
- Full integration tests with real database
- Performance/load testing

## Project Structure

```
├── server/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/          # Authentication module
│   │   ├── stores/        # Stores CRUD
│   │   ├── products/      # Products CRUD with filtering
│   │   ├── stats/         # Aggregation endpoints
│   │   ├── database/      # Seed data service
│   │   └── common/        # Shared utilities
│   └── test/              # E2E tests
├── web/                   # React Frontend
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── components/   # UI components
│   │   ├── pages/        # Route pages
│   │   ├── context/      # Auth context
│   │   └── types/        # TypeScript types
├── docker-compose.yml
└── README.md
```

## If I Had More Time

1. **Real-time updates with WebSockets** - Implement live inventory updates across clients when stock changes, useful for multi-user environments.

2. **Bulk operations and CSV import/export** - Add ability to import products from CSV and export inventory reports for business users.

3. **Charts and data visualization** - Add interactive charts (Chart.js or Recharts) for inventory trends, sales forecasting, and category distribution visualization.

## Development

### Backend only
```bash
cd server
npm install
npm run start:dev
```

### Frontend only
```bash
cd web
npm install
npm run dev
```

### Run tests
```bash
cd server
npm test        # Unit tests
npm run test:e2e  # E2E tests (requires running database)
```

## Tech Stack

- **Backend**: NestJS, TypeORM, PostgreSQL, JWT, Swagger
- **Frontend**: React, TypeScript, Vite, TanStack Query, Tailwind CSS
- **Infrastructure**: Docker, Docker Compose, Nginx
