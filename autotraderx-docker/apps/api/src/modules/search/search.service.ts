import { Injectable, Logger } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  constructor(private es: ElasticsearchService) {}

  async searchVehicles(query: any) {
    const must: any[] = [{ term: { status: 'available' } }];
    const filter: any[] = [];
    if (query.q) must.push({ multi_match: { query: query.q, fields: ['make^3','model^3','trim^2','title^2'], fuzziness: 'AUTO' } });
    if (query.make) filter.push({ term: { 'make.keyword': query.make } });
    if (query.model) filter.push({ term: { 'model.keyword': query.model } });
    if (query.fuel_type) filter.push({ term: { fuel_type: query.fuel_type } });
    if (query.body_type) filter.push({ term: { body_type: query.body_type } });
    if (query.export_eligible === 'true') filter.push({ term: { export_eligible: true } });
    if (query.price_min || query.price_max) filter.push({ range: { price_aed: { gte: query.price_min, lte: query.price_max } } });
    if (query.year_min || query.year_max) filter.push({ range: { year: { gte: query.year_min, lte: query.year_max } } });

    try {
      const res = await this.es.search({
        index: 'vehicles',
        from: ((+query.page || 1) - 1) * (+query.limit || 24),
        size: +query.limit || 24,
        body: {
          query: { bool: { must, filter } },
          sort: query.sort === 'price_asc' ? [{ price_aed: 'asc' }] :
                query.sort === 'price_desc' ? [{ price_aed: 'desc' }] : [{ listed_at: 'desc' }],
          aggs: {
            makes: { terms: { field: 'make.keyword', size: 30 } },
            body_types: { terms: { field: 'body_type.keyword', size: 10 } },
            price_stats: { stats: { field: 'price_aed' } },
          },
        },
      });
      return {
        total: (res.hits.total as any).value,
        vehicles: res.hits.hits.map(h => h._source),
        facets: { makes: (res.aggregations?.makes as any)?.buckets, price_stats: res.aggregations?.price_stats },
      };
    } catch (err) {
      this.logger.warn('Elasticsearch unavailable, falling back to empty results');
      return { total: 0, vehicles: [], facets: {} };
    }
  }
}
