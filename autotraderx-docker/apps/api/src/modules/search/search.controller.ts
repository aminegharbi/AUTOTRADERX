import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SearchService } from './search.service';
@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private service: SearchService) {}
  @Get('vehicles') @ApiOperation({ summary: 'Search vehicles (Elasticsearch, < 300ms)' })
  search(@Query() query: any) { return this.service.searchVehicles(query); }
}
