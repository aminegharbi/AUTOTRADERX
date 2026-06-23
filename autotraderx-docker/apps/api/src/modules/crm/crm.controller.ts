import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CrmService } from './crm.service';
@ApiTags('crm')
@Controller('crm')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class CrmController {
  constructor(private service: CrmService) {}
  @Get('leads') findAll(@Request() req: any, @Query('stage') stage: string) { return this.service.findByDealer(req.user.id, stage); }
  @Post('leads') create(@Request() req: any, @Body() body: any) { return this.service.create(req.user.id, body); }
  @Patch('leads/:id') update(@Param('id') id: string, @Body() body: any) { return this.service.update(id, body); }
  @Get('pipeline') pipeline(@Request() req: any) { return this.service.pipeline(req.user.id); }
}
