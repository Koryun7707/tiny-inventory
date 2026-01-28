import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StatsService } from './stats.service';

@ApiTags('stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get system-wide overview statistics' })
  @ApiResponse({
    status: 200,
    description: 'System overview including total stores, products, inventory value, etc.',
  })
  getOverview() {
    return this.statsService.getOverview();
  }

  @Get('inventory-value')
  @ApiOperation({ summary: 'Get inventory value breakdown by store' })
  @ApiResponse({
    status: 200,
    description: 'Inventory value per store with percentages',
  })
  getInventoryValueByStore() {
    return this.statsService.getInventoryValueByStore();
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get product distribution by category' })
  @ApiResponse({
    status: 200,
    description: 'Product counts and values grouped by category',
  })
  getCategoryDistribution() {
    return this.statsService.getCategoryDistribution();
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get products with low stock levels' })
  @ApiResponse({
    status: 200,
    description: 'List of products with quantity < 10',
  })
  getLowStockProducts() {
    return this.statsService.getLowStockProducts();
  }
}
