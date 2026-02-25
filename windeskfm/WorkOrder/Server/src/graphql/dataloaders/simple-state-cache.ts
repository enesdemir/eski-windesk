import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

/**
 * Simple in-memory cache for state names per GraphQL request
 * This is a simpler alternative to the batching DataLoader if you prefer
 */
export class SimpleStateNameCache {
  private cache = new Map<number, string | null>();

  constructor(private readonly neo4jService: Neo4jService) {}

  async getStateName(stateId: number): Promise<string | null> {
    if (this.cache.has(stateId)) {
      return this.cache.get(stateId)!;
    }

    try {
      const stateName = await this.neo4jService.findByIdAndFilters(
        stateId, 
        [Neo4jLabelEnum.STATE], 
        { isDeleted: false, isCanceled: false }, 
        []
      );
      
      const result = stateName?.properties?.name || null;
      this.cache.set(stateId, result);
      return result;
    } catch (error) {
      console.error('Error fetching state name:', error);
      this.cache.set(stateId, null);
      return null;
    }
  }

  clearCache(): void {
    this.cache.clear();
  }
}
