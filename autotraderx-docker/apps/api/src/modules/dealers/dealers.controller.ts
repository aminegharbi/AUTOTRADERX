import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { DealersService } from './dealers.service';
@ApiTags('dealers')
@Controller('dealers')
export class DealersController {
  constructor(private service: DealersService) {}
  @Get() findAll(@Query('free_zone') freeZone: string) { return this.service.findAll(freeZone); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Post() @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  create(@Body() body: any) { return this.service.create(body); }
  @Patch(':id') @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  update(@Param('id') id: string, @Body() body: any) { return this.service.update(id, body); }
  @Post(':id/verify') @UseGuards(AuthGuard('jwt')) @ApiBearerAuth()
  verify(@Param('id') id: string) { return this.service.verify(id); }
}
