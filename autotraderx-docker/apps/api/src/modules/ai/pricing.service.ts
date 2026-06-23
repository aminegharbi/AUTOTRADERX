import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class PricingService {
  private openai: OpenAI;
  private readonly logger = new Logger(PricingService.name);

  constructor(private config: ConfigService) {
    this.openai = new OpenAI({ apiKey: this.config.get('OPENAI_API_KEY') });
  }

  async suggestPrice(vehicleData: any) {
    const prompt = `You are a Dubai automotive market pricing expert.
Given this vehicle: ${JSON.stringify(vehicleData)}

Provide a JSON pricing analysis for the UAE/Dubai market in AED:
{
  "ai_suggested_price": number,
  "ai_min_price": number,
  "ai_max_price": number,
  "pricing_notes": "brief market context",
  "market_demand": "high|medium|low"
}
Consider: GCC spec premium, mileage, current Dubai market, export value.`;

    const res = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 300,
    });

    return JSON.parse(res.choices[0].message.content ?? '{}');
  }
}
