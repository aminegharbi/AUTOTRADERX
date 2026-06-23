import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class ContentService {
  private openai: OpenAI;

  constructor(private config: ConfigService) {
    this.openai = new OpenAI({ apiKey: this.config.get('OPENAI_API_KEY') });
  }

  async generateListing(vehicleData: any) {
    const prompt = `You are an automotive listing copywriter for Dubai's premium market.
Vehicle: ${JSON.stringify(vehicleData)}

Generate a JSON with:
{
  "title": "compelling 80-char listing title",
  "description": "200-word premium listing description in English",
  "seo_keywords": ["array", "of", "10", "seo", "keywords"],
  "features": ["array of key vehicle features", "max 10 items"]
}`;

    const res = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 600,
    });

    return JSON.parse(res.choices[0].message.content ?? '{}');
  }
}
