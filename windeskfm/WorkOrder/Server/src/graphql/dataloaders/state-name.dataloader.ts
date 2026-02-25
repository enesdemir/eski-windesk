import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

export class StateNameDataLoader {
  private cache = new Map<number, string | null>();
  private pendingBatch = new Set<number>();
  private batchPromise: Promise<void> | null = null;

  constructor(private readonly neo4jService: Neo4jService) {}

  async load(stateId: number): Promise<string | null> {
    // Check cache first
    if (this.cache.has(stateId)) {
      return this.cache.get(stateId)!;
    }

    // Add to pending batch
    this.pendingBatch.add(stateId);

    // If no batch is currently running, start one
    if (!this.batchPromise) {
      this.batchPromise = this.executeBatch();
    }

    // Wait for the batch to complete
    await this.batchPromise;

    // Return cached result
    return this.cache.get(stateId) || null;
  }

  private async executeBatch(): Promise<void> {
    // Wait a tick to collect more IDs
    await new Promise(resolve => setImmediate(resolve));

    const stateIds = Array.from(this.pendingBatch);
    this.pendingBatch.clear();
    this.batchPromise = null;

    if (stateIds.length === 0) return;

    try {
      const stateNames = await this.batchGetStateNames(stateIds);
      
      // Cache all results
      stateIds.forEach((stateId, index) => {
        this.cache.set(stateId, stateNames[index]);
      });
    } catch (error) {
      console.error('Error in executeBatch:', error);
      // Cache null for all failed IDs
      stateIds.forEach(stateId => {
        this.cache.set(stateId, null);
      });
    }
  }

  private async batchGetStateNames(stateIds: readonly number[]): Promise<Array<string | null>> {
    try {
      // Use Neo4j session to run raw cypher query since we need to batch the calls
      const driver = this.neo4jService.getDriver();
      const session = driver.session();

      try {
        const query = `
          MATCH (s:State) 
          WHERE id(s) IN $stateIds 
            AND s.isDeleted = false 
            AND s.isCanceled = false
          RETURN id(s) as stateId, s.name as name
        `;

        const result = await session.run(query, { stateIds: Array.from(stateIds) });
        
        // Create a map for O(1) lookup
        const stateMap = new Map<number, string>();
        result.records.forEach(record => {
          const stateId = record.get('stateId').toNumber();
          const name = record.get('name');
          stateMap.set(stateId, name);
        });

        // Return results in the same order as requested
        return stateIds.map(stateId => stateMap.get(stateId) || null);
      } finally {
        await session.close();
      }
    } catch (error) {
      console.error('Error in batchGetStateNames:', error);
      // Return null for all requested IDs in case of error
      return stateIds.map(() => null);
    }
  }

  clearCache(): void {
    this.cache.clear();
    this.pendingBatch.clear();
    this.batchPromise = null;
  }
}
