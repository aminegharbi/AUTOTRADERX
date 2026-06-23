import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { VisionService }  from './vision.service';
import { PricingService } from './pricing.service';
import { ContentService } from './content.service';

@ApiTags('ai')
@Controller('ai')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AIController {
  constructor(
    private vision: VisionService,
    private pricing: PricingService,
    private content: ContentService,
  ) {}

  @Post('recognize')
  @ApiOperation({ summary: 'AI vehicle recognition from 1-2 photos (< 15s)' })
  recognize(@Body() body: { image_urls: string[] }) {
    return this.vision.recognizeVehicle(body.image_urls);
  }

  @Post('price-suggest')
  @ApiOperation({ summary: 'AI market price suggestion for a vehicle' })
  pricesSuggest(@Body() body: any) {
    return this.pricing.suggestPrice(body);
  }

  @Post('generate-description')
  @ApiOperation({ summary: 'AI-generated listing title, description, SEO' })
  generateDescription(@Body() body: any) {
    return this.content.generateListing(body);
  }
}
