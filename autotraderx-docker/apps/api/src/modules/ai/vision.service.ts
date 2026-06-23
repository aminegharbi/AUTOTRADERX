import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { PricingService } from './pricing.service';
import { ContentService } from './content.service';
import { BrandsService } from '../brands/brands.service';

@Injectable()
export class VisionService {
  private openai: OpenAI;
  private readonly logger = new Logger(VisionService.name);

  constructor(
    private config: ConfigService,
    private pricing: PricingService,
    private content: ContentService,
    private brands: BrandsService,
  ) {
    this.openai = new OpenAI({ apiKey: this.config.get('OPENAI_API_KEY') });
  }

  async recognizeVehicle(imageUrls: string[]) {
    const start = Date.now();
    this.logger.log(`AI recognition started for ${imageUrls.length} image(s)`);

    const contentParts: OpenAI.Chat.ChatCompletionContentPart[] = [
      {
        type: 'text',
        text: `You are an expert automotive analyst specialized in the Dubai/Export market.
Analyze the vehicle photo(s) and return ONLY valid JSON:
{
  "make": "string (e.g. Toyota, Land Rover, BYD, Jetour, Denza, Zeekr…)",
  "model": "string",
  "year": number,
  "generation": "string or null (e.g. LC300, J250, W463)",
  "trim": "string or null (e.g. VX-R, GR Sport, Black Badge)",
  "body_type": "sedan|suv|suv_crossover|coupe|pickup|van_passenger|truck|convertible|wagon|hatchback",
  "exterior_color": "string",
  "interior_color": "string or null",
  "engine_type": "string or null (e.g. 3.5L Twin-Turbo V6)",
  "fuel_type": "petrol|diesel|hybrid|electric|phev|unknown",
  "transmission": "automatic|manual|cvt|dct|pdk|single-speed|unknown",
  "drive_type": "fwd|rwd|awd|4wd|4x4|4matic|4motion|unknown",
  "horsepower": number or null,
  "cylinders": number or null,
  "vin": "string or null",
  "confidence": number between 0 and 1,
  "notes": "any uncertainty notes"
}
Be precise on Chinese brands (BYD/Denza/Yangwang, Chery/Jetour/Exeed/Jaecoo, Geely/Zeekr, GWM/Haval/Tank/WEY, MG, Changan/Deepal/Avatr, BAIC, GAC, Hongqi, Nio, XPeng, JAC) — they share many design cues.`,
      },
      ...imageUrls.map(url => ({
        type: 'image_url' as const,
        image_url: { url, detail: 'high' as const },
      })),
    ];

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: contentParts }],
      response_format: { type: 'json_object' },
      max_tokens: 800,
    });

    let vehicleData: any;
    try {
      vehicleData = JSON.parse(response.choices[0].message.content ?? '{}');
    } catch {
      throw new BadRequestException('AI could not parse vehicle data from image');
    }

    if (!vehicleData.make || !vehicleData.model) {
      throw new BadRequestException('No vehicle detected. Please use a clearer photo.');
    }

    // ── Canonicalize via the catalog (parent_group hierarchy) ──
    const match = await this.brands
      .matchVehicle(vehicleData.make, vehicleData.model)
      .catch(err => {
        this.logger.warn(`Catalog match failed: ${err?.message}`);
        return null;
      });

    if (match) {
      this.logger.log(
        `🎯 Catalog match: ${match.hierarchy.join(' → ')} (via ${match.matched_via}, conf ${match.confidence})`,
      );
      // Override with canonical names
      vehicleData.make = match.brand.name;
      if (match.model) vehicleData.model = match.model.name;

      // Surface the hierarchy + extra metadata
      vehicleData.brand_id        = match.brand.id;
      vehicleData.model_id        = match.model?.id ?? null;
      vehicleData.parent_group    = match.brand.parent_group ?? null;
      vehicleData.country_origin  = match.brand.country_origin ?? null;
      vehicleData.market_position = match.brand.market_position ?? null;
      vehicleData.brand_hierarchy = match.hierarchy;
      vehicleData.catalog_match   = {
        matched_via: match.matched_via,
        confidence:  match.confidence,
      };

      // Cross-check the catalog body_type / segment / GCC default
      if (match.model) {
        if (!vehicleData.body_type) vehicleData.body_type = match.model.body_type;
        if (!vehicleData.segment)   vehicleData.segment   = match.model.segment;
        if (match.model.gcc_spec_default !== undefined && vehicleData.gcc_spec == null) {
          vehicleData.gcc_spec = match.model.gcc_spec_default;
        }
      }

      // Combine the AI's image-confidence with our catalog confidence
      vehicleData.confidence = Math.min(
        1,
        ((vehicleData.confidence ?? 0.7) * 0.6) + (match.confidence * 0.4),
      );
    } else {
      this.logger.warn(`⚠ No catalog match for ${vehicleData.make} ${vehicleData.model}`);
      vehicleData.catalog_match = { matched_via: 'none', confidence: 0 };
    }

    // Enrich with pricing + content in parallel
    const [pricingData, contentData] = await Promise.all([
      this.pricing.suggestPrice(vehicleData).catch(() => ({})),
      this.content.generateListing(vehicleData).catch(() => ({})),
    ]);

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    this.logger.log(
      `AI recognition complete in ${elapsed}s — ${vehicleData.make} ${vehicleData.model} ` +
      `(conf ${(vehicleData.confidence ?? 0).toFixed(2)})`,
    );

    return { ...vehicleData, ...pricingData, ...contentData, processing_time_s: +elapsed };
  }
}
