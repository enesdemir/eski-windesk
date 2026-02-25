import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { StateNameDataLoader } from './state-name.dataloader';

@Injectable()
export class DataLoaderService {
  private stateNameDataLoader: StateNameDataLoader;

  constructor(private readonly neo4jService: Neo4jService) {
    this.stateNameDataLoader = new StateNameDataLoader(this.neo4jService);
  }

  getStateNameDataLoader(): StateNameDataLoader {
    return this.stateNameDataLoader;
  }

  // Clear all caches (useful for testing or when data changes)
  clearAllCaches(): void {
    this.stateNameDataLoader.clearCache();
  }
}
