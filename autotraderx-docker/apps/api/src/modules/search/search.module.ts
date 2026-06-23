import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { SearchController } from './search.controller';
import { SearchService }    from './search.service';

@Module({
  imports: [
    ElasticsearchModule.registerAsync({
      imports: [ConfigModule],
      inject:  [ConfigService],
      useFactory: (config: ConfigService) => ({
        node: config.get<string>('ELASTICSEARCH_URL', 'http://elasticsearch:9200'),
        maxRetries: 3,
        requestTimeout: 5000,
        pingTimeout: 3000,
      }),
    }),
  ],
  controllers: [SearchController],
  providers:   [SearchService],
  exports:     [SearchService],
})
export class SearchModule {}
