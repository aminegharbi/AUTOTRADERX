import { Controller, Get, Param, Query, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BrandsService } from './brands.service';

@ApiTags('catalog')
@Controller()
export class BrandsController {
  constructor(private readonly brands: BrandsService) {}

  @Get('brands')
  @ApiOperation({ summary: 'List all active vehicle brands (optionally filtered by parent_group / country).' })
  @ApiQuery({ name: 'parent_group', required: false })
  @ApiQuery({ name: 'country',      required: false })
  list(@Query('parent_group') pg?: string, @Query('country') c?: string) {
    return this.brands.listBrands({ parent_group: pg, country: c });
  }

  @Get('brands/parent-groups')
  @ApiOperation({ summary: 'List distinct parent groups (BYD Group, Geely Holding, Chery Group, …).' })
  parentGroups() {
    return this.brands.parentGroups().then(list => ({ items: list }));
  }

  @Get('brands/catalog')
  @ApiOperation({ summary: 'Full nested catalog: brands → models (used to bootstrap the dealer form).' })
  catalog() {
    return this.brands.fullCatalog();
  }

  @Get('brands/stats')
  @ApiOperation({ summary: 'Counts of brands, models and parent groups.' })
  stats() {
    return this.brands.stats();
  }

  @Get('brands/:idOrSlug')
  @ApiOperation({ summary: 'Get a single brand by id or slug.' })
  one(@Param('idOrSlug') idOrSlug: string) {
    return this.brands.getBrand(idOrSlug);
  }

  @Get('brands/:idOrSlug/models')
  @ApiOperation({ summary: 'List models for a brand.' })
  models(@Param('idOrSlug') idOrSlug: string) {
    return this.brands.listModels(idOrSlug);
  }

  @Post('catalog/match')
  @ApiOperation({ summary: 'Resolve a raw (make, model) tuple to a canonical catalog entry + parent_group hierarchy.' })
  match(@Body() body: { make: string; model?: string }) {
    return this.brands.matchVehicle(body.make, body.model);
  }
}
