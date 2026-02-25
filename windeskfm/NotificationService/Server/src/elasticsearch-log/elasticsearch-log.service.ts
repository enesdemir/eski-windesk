import { HttpException, Injectable } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { LogIndex } from './types/log-index.enum';
import { 
  BaseLogDocument
} from './types/log-document.interface';

@Injectable()
export class ElasticsearchLogService {
  constructor(private readonly elasticsearchService: ElasticsearchService) {}

  async log<T extends BaseLogDocument>(index: LogIndex, document: T): Promise<void> {
    try {
      await this.elasticsearchService.index({
        index,
        document: {
          ...document,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      throw new HttpException(error,500);
    }
  }

  async search<T>(index: LogIndex, query: any): Promise<T[]> {
    try {
      const response = await this.elasticsearchService.search({
        index,
        body: query,
      });
  
      return response.hits.hits.map(hit => hit._source as T);
    } catch (error) {
      throw new HttpException(error,500);
    }
   
  }
} 