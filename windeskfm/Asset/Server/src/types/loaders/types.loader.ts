import { TypesService } from '../services/types.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

/**
 * Simple batch loader for materials - No external dependencies
 * Collects requests and batches them together
 */
export class TypesMaterialsLoader {
  private cache: Map<string, any[]> = new Map();
  private pendingRequests: Map<string, { resolve: (value: any[]) => void; reject: (error: any) => void }> = new Map();
  private batchTimeout: NodeJS.Timeout | null = null;
  private readonly BATCH_DELAY_MS = 10; // Small delay to collect multiple requests (increased for better batching)

  constructor(
    private readonly typesService: TypesService,
    private readonly superSet: Neo4jLabelEnum,
  ) {}

  async load(typeId: string): Promise<any[]> {
    // Check cache first
    if (this.cache.has(typeId)) {
      return this.cache.get(typeId)!;
    }

    // Return promise that will be resolved when batch is processed
    return new Promise<any[]>((resolve, reject) => {
      this.pendingRequests.set(typeId, { resolve, reject });

      // Clear existing timeout
      if (this.batchTimeout) {
        clearTimeout(this.batchTimeout);
      }

      // Set timeout to process batch
      this.batchTimeout = setTimeout(() => {
        this.processBatch();
      }, this.BATCH_DELAY_MS);
    });
  }

  private async processBatch(): Promise<void> {
    if (this.pendingRequests.size === 0) {
      this.batchTimeout = null;
      return;
    }

    const typeIds = Array.from(this.pendingRequests.keys());
    const requests = new Map(this.pendingRequests);
    this.pendingRequests.clear();
    this.batchTimeout = null;
    
    try {
      // Load all materials in batch
      const startTime = Date.now();
      const materialsMap = await this.typesService.getTypesMaterialsBatch(typeIds, this.superSet);
      const duration = Date.now() - startTime;

      // Resolve all promises and update cache
      typeIds.forEach((typeId) => {
        const materials = materialsMap.get(typeId) || [];
        this.cache.set(typeId, materials);
        const request = requests.get(typeId);
        if (request) {
          request.resolve(materials);
        }
      });
    } catch (error) {
      // Reject all promises on error
      typeIds.forEach((typeId) => {
        const request = requests.get(typeId);
        if (request) {
          request.reject(error);
        }
      });
    }
  }

  clear(typeId: string): void {
    this.cache.delete(typeId);
    this.pendingRequests.delete(typeId);
  }

  clearAll(): void {
    this.cache.clear();
    // Reject all pending requests
    this.pendingRequests.forEach((request) => {
      request.reject(new Error('Loader cleared'));
    });
    this.pendingRequests.clear();
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }
  }
}

/**
 * Simple batch loader for measurement units - No external dependencies
 * Collects requests and batches them together
 */
export class TypesMeasurementUnitsLoader {
  private cache: Map<string, any> = new Map();
  private pendingRequests: Map<string, { resolve: (value: any) => void; reject: (error: any) => void }> = new Map();
  private batchTimeout: NodeJS.Timeout | null = null;
  private readonly BATCH_DELAY_MS = 10; // Small delay to collect multiple requests (increased for better batching)

  constructor(
    private readonly typesService: TypesService,
    private readonly userLanguage: string,
  ) {}

  async load(typeId: string): Promise<any> {
    // Check cache first
    if (this.cache.has(typeId)) {
      return this.cache.get(typeId)!;
    }

    // Return promise that will be resolved when batch is processed
    return new Promise<any>((resolve, reject) => {
      this.pendingRequests.set(typeId, { resolve, reject });

      // Clear existing timeout
      if (this.batchTimeout) {
        clearTimeout(this.batchTimeout);
      }

      // Set timeout to process batch
      this.batchTimeout = setTimeout(() => {
        this.processBatch();
      }, this.BATCH_DELAY_MS);
    });
  }

  private async processBatch(): Promise<void> {
    if (this.pendingRequests.size === 0) {
      this.batchTimeout = null;
      return;
    }

    const typeIds = Array.from(this.pendingRequests.keys());
    const requests = new Map(this.pendingRequests);
    this.pendingRequests.clear();
    this.batchTimeout = null;

    // Log batch processing for debugging
    try {
      // Load all measurement units in batch
      const startTime = Date.now();
      const measurementUnitsMap = await this.typesService.getTypesMeasurementUnitsBatch(typeIds, this.userLanguage);
      const duration = Date.now() - startTime;

      // Resolve all promises and update cache
      typeIds.forEach((typeId) => {
        const unit = measurementUnitsMap.get(typeId) || null;
        this.cache.set(typeId, unit);
        const request = requests.get(typeId);
        if (request) {
          request.resolve(unit);
        }
      });
    } catch (error) {
      // Reject all promises on error
      typeIds.forEach((typeId) => {
        const request = requests.get(typeId);
        if (request) {
          request.reject(error);
        }
      });
    }
  }

  clear(typeId: string): void {
    this.cache.delete(typeId);
    this.pendingRequests.delete(typeId);
  }

  clearAll(): void {
    this.cache.clear();
    // Reject all pending requests
    this.pendingRequests.forEach((request) => {
      request.reject(new Error('Loader cleared'));
    });
    this.pendingRequests.clear();
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }
  }
}
