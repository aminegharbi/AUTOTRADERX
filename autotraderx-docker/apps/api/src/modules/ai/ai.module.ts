import { Module } from '@nestjs/common';
import { AIController }    from './ai.controller';
import { VisionService }   from './vision.service';
import { PricingService }  from './pricing.service';
import { ContentService }  from './content.service';
import { BrandsModule }    from '../brands/brands.module';

@Module({
  imports: [BrandsModule],   // ← so VisionService can use BrandsService.matchVehicle()
  controllers: [AIController],
  providers: [VisionService, PricingService, ContentService],
  exports: [VisionService, PricingService, ContentService],
})
export class AIModule {}
