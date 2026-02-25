import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { DmnInterface } from 'src/common/interface/dmn.interface';
import { DecisionModelNotation } from './entities/dmn.entity';
import { CreateDmnDto } from './dto/create-dmn.dto';
import { DmnRepository } from './repositories/dmn.repository';
import { RedisService } from 'src/redis/service/redis.service';
import { Error } from 'mongoose';
/**
 * Dmn Service
 */
@Injectable()
export class DmnService {
  /**
   * Get dmnRepository instance from BaseInterfaceRepository
   * @param {DmnInterface} DmnInterface
   */
  constructor(
    @Inject(RepositoryEnums.DMN)
    private readonly dmnRepository: DmnRepository,
    private readonly redisService: RedisService,
  ) {}

  create(createDmnDto: CreateDmnDto, header: any) {
    return this.dmnRepository.create(createDmnDto, header);
  }
  createGenericDmn(header: any) {
    return this.dmnRepository.createGenericDmn(header);
  }
  createMobileDmn(header: any) {
    return this.dmnRepository.createMobileDmn(header);
  }

  findAll(header: any) {
    return this.dmnRepository.findAll(header);
  }
  findAllWithPagination(neo4jQuery, header: any) {
    return this.dmnRepository.findAllWithPagination(neo4jQuery, header);
  }

  findById(id: string, header: any) {
    return this.dmnRepository.findById(id, header);
  }

  findOneByName(name: string, header: any) {
    return this.dmnRepository.findOneByName(name, header);
  }

  async remove(id: string, header: any) {
    // Get DMN data before removing to invalidate cache
    try {
      const dmnData = await this.findById(id, header);
      const result = await this.dmnRepository.remove(id, header);
      
      // Invalidate cache after successful removal
      if (dmnData && dmnData.name && header.workspaceId) {
        await this.invalidateDmnCache(dmnData.name, header.workspaceId);
      }
      
      return result;
    } catch (error) {
      // If we can't get the DMN data, still try to remove it
      return this.dmnRepository.remove(id, header);
    }
  }
  
  async update(id, updateDmnDto, header) {
    const result = await this.dmnRepository.update(id, updateDmnDto, header);
    
    // Invalidate cache when DMN is updated
    if (updateDmnDto.name && header.workspaceId) {
      await this.invalidateDmnCache(updateDmnDto.name, header.workspaceId);
    }
    
    return result;
  }

  //////////////////////////////////////////////////////
  createGenericDmnV2(header: any) {
    return this.dmnRepository.createGenericDmnV2(header);
  }

  async createGenericDmnForWorkFlow(header) {
    return this.dmnRepository.createGenericDmnForWorkFlow(header);
  }
  async createGenericDmnForSLA(header) {
    return this.dmnRepository.createGenericDmnForSLA(header);
  }

  async createGenericDmnForGroup(header) {
    return this.dmnRepository.createGenericDmnForGroup(header);
  }

  async createGenericDmnForNotification(header) {
    return this.dmnRepository.createGenericDmnForNotification(header);
  }

  /**
   * Generate a cache key for getBestMatch method
   */
  private generateBestMatchCacheKey(inputData: Record<string, any>, dmnCode: string, workspaceId: number | string): string {
    // Create a deterministic hash of the input data
    const sortedInputData = Object.keys(inputData)
      .sort()
      .reduce((result, key) => {
        result[key] = inputData[key];
        return result;
      }, {});
    
    const inputHash = Buffer.from(JSON.stringify(sortedInputData)).toString('base64');
    return `dmn:bestmatch:${workspaceId}:${dmnCode}:${inputHash}`;
  }

  /**
   * Generate a cache key for getExactMatches method
   */
  private generateExactMatchCacheKey(inputData: Record<string, any>, dmnCode: string, workspaceId: number | string): string {
    // Create a deterministic hash of the input data
    const sortedInputData = Object.keys(inputData)
      .sort()
      .reduce((result, key) => {
        result[key] = inputData[key];
        return result;
      }, {});
    
    const inputHash = Buffer.from(JSON.stringify(sortedInputData)).toString('base64');
    return `dmn:exactmatch:${workspaceId}:${dmnCode}:${inputHash}`;
  }

  /**
   * Generate a cache key pattern for invalidating DMN-related caches
   */
  private generateDmnCachePattern(dmnCode: string, workspaceId: number | string): string {
    return `dmn:*:${workspaceId}:${dmnCode}:*`;
  }

  /**
   * Invalidate cache for a specific DMN
   */
  async invalidateDmnCache(dmnCode: string, workspaceId: number | string): Promise<void> {
    try {
      const pattern = this.generateDmnCachePattern(dmnCode, workspaceId);
      const keys = await this.redisService.scanKeys(pattern);
      
      if (keys && keys.length > 0) {
        for (const key of keys) {
          await this.redisService.delete(key);
        }
        console.log(`Invalidated ${keys.length} cache entries for DMN: ${dmnCode}`);
      }
    } catch (error) {
      console.error('Error invalidating DMN cache:', error);
      // Don't throw error to avoid breaking the main functionality
    }
  }

  /**
   * Clear all DMN caches for a workspace
   */
  async clearWorkspaceDmnCache(workspaceId: number | string): Promise<void> {
    try {
      const pattern = `dmn:*:${workspaceId}:*`;
      const keys = await this.redisService.scanKeys(pattern);
      
      if (keys && keys.length > 0) {
        for (const key of keys) {
          await this.redisService.delete(key);
        }
        console.log(`Cleared ${keys.length} DMN cache entries for workspace: ${workspaceId}`);
      }
    } catch (error) {
      console.error('Error clearing workspace DMN cache:', error);
      // Don't throw error to avoid breaking the main functionality
    }
  }

  /**
   * Get cache statistics for a workspace
   */
  async getWorkspaceCacheStats(workspaceId: number | string): Promise<{
    totalCacheEntries: number;
    bestMatchEntries: number;
    exactMatchEntries: number;
    cacheKeys: string[];
  }> {
    try {
      const pattern = `dmn:*:${workspaceId}:*`;
      const keys = await this.redisService.scanKeys(pattern);
      
      const bestMatchKeys = keys.filter(key => key.includes(':bestmatch:'));
      const exactMatchKeys = keys.filter(key => key.includes(':exactmatch:'));
      
      return {
        totalCacheEntries: keys.length,
        bestMatchEntries: bestMatchKeys.length,
        exactMatchEntries: exactMatchKeys.length,
        cacheKeys: keys
      };
    } catch (error) {
      console.error('Error getting workspace cache stats:', error);
      return {
        totalCacheEntries: 0,
        bestMatchEntries: 0,
        exactMatchEntries: 0,
        cacheKeys: []
      };
    }
  }

  computeMatchScore(condition, itemValue, weight) {
    const { operator, value } = condition;

    if (operator === '*') return weight * 0.1; // Wildcard match (low priority)
    if (itemValue === undefined) return 0; // No match if value is missing

    switch (operator) {
      case '>=':
        return itemValue >= value ? weight * (1 - value / itemValue) : 0; // Partial match scoring
      case '<=':
        return itemValue <= value ? weight * (1 - itemValue / value) : 0;
      case '>':
        return itemValue > value ? weight * (1 - value / itemValue) : 0;
      case '<':
        return itemValue < value ? weight * (1 - itemValue / value) : 0;
      case '=':
        return itemValue == value ? weight * 1 : 0;
      case '!=':
        return itemValue !== value ? weight * 1 : 0;
      case 'IN':
        return value.map(String).includes(String(itemValue)) ? weight * 1 : 0;
      case 'NOT IN':
        return !value.map(String).includes(String(itemValue)) ? weight * 1 : 0;
      case 'BETWEEN':
        return itemValue >= value[0] && itemValue <= value[1] ? weight * 1 : 0;
      case 'REGEX':
        return new RegExp(value).test(itemValue) ? weight * 1 : 0; // Regex match
      default:
        return 0; // Unsupported operator
    }
  }

  async getBestMatch({
    inputData,
    dmnCode,
    workspaceId,
  }: {
    inputData: Record<string, any>;
    dmnCode: string;
    workspaceId: number | string;
  }): Promise<Record<string, any>> {
    const cacheKey = this.generateBestMatchCacheKey(inputData, dmnCode, workspaceId);
    const cacheExpiry = 3600; // 1 hour in seconds
    
    try {
      // Try to get from cache first
      const cachedResult = await this.redisService.get(cacheKey);
      if (cachedResult) {
        console.log(`Cache hit for DMN getBestMatch: ${cacheKey}`);
        return JSON.parse(cachedResult);
      }
      
      console.log(`Cache miss for DMN getBestMatch: ${cacheKey}`);
      
      const [dmnData] = await this.dmnRepository.DMN2Model.find({
        where: {
          name: dmnCode,
          WorkSpace: {
            id: +workspaceId,
          },
        },
      });
  
      const columnsSchema = JSON.parse(dmnData.columnSchema);
      const rules = JSON.parse(dmnData.rules);
      const weights = JSON.parse(dmnData.argWeight);
      const resultField = columnsSchema.find((column) => column.isResult);
      const fieldsOfExactMatch = columnsSchema.filter((column) => column.isExactMatch);

      // eliminate rules that don't match the exact match fields
      const filteredRules = rules.filter((rule) => {
        return fieldsOfExactMatch.every((column) => {
          const ruleCondition = rule[column.field] || { operator: '*', value: '' };
          const inputValue = inputData[column.field];
          if (ruleCondition.operator == '=' && inputValue != ruleCondition.value) {
            return false; // rule doesn't match the exact match field
          }
          if (ruleCondition.operator === 'IN' && !ruleCondition.value.map(String).includes(String(inputValue))) {
            return false; // rule doesn't match the exact match field
          }
          if (ruleCondition.operator === 'BETWEEN' && (inputValue < ruleCondition.value[0] || inputValue > ruleCondition.value[1])) {
            return false; // rule doesn't match the exact match field
          }
          if (ruleCondition.operator === 'REGEX' && !new RegExp(ruleCondition.value).test(inputValue)) {
            return false; // rule doesn't match the exact match field 
          }
          return true; // rule matches the exact match field
        });
      });
      console.log(`Filtered Rules: ${filteredRules.length} rules after exact match filtering`);

  

      let bestRule: Record<string, { operator: string; value: any }> | null = null;
      let maxScore = -1;
      let minWildcards = Infinity;
      console.log(JSON.stringify({inputData}, null, 2));
      for (const rule of filteredRules) {
        let totalScore = 0;
        let wildcardCount = 0;
        let specificMatchCount = 0;
  
        console.log(`\nEvaluating Rule: ${rule.id}`);
  
        for (const column of columnsSchema) {
          const { field, possibleOperators, isResult } = column;
          if (isResult) continue;
  
          const inputValue = inputData[field];
          const ruleCondition = rule[field] || { operator: '*', value: '' };
  
          if (possibleOperators && !possibleOperators.includes(ruleCondition.operator)) {
             console.log(`Invalid operator for ${field}`);
            totalScore = -1;
            break;
          }
  
          const fieldWeight = weights[field] || 1;
          const conditionScore = this.computeMatchScore(ruleCondition, inputValue, fieldWeight);
  
          if (ruleCondition.operator === '*') wildcardCount++;
          else specificMatchCount++;
  
          totalScore += conditionScore;

          console.log(`  ➤ ${field}: ${ruleCondition.operator} ${ruleCondition.value} | Score: ${conditionScore}`);
        }
  
        if (totalScore < 0) continue;
  
        // const specificityFactor = specificMatchCount / columnsSchema.length;
        // totalScore *= 1 + specificityFactor;
  
        if (totalScore > maxScore || (totalScore === maxScore && wildcardCount < minWildcards)) {
          maxScore = totalScore;
          minWildcards = wildcardCount;
          bestRule = rule;
        }
      }
  
       console.log(`Best Rule -> ${bestRule?.id || 'None'}, Score: ${maxScore.toFixed(2)}`);
  
      let result = undefined;
      if (bestRule) {
        const mappedResult: Record<string, any> = Object.fromEntries(
          Object.entries(bestRule).map(([key, val]) => {
            if (val && typeof val === 'object' && 'value' in val) {
              return [key, val.value];
            }
            return [key, val]; // fallback if value isn't nested
          })
        );
        result = mappedResult;
      }
  
      // Cache the result
      try {
        await this.redisService.setWithExpiry(cacheKey, JSON.stringify(result), cacheExpiry);
        console.log(`Cached DMN getBestMatch result: ${cacheKey}`);
      } catch (cacheError) {
        console.error('Error caching DMN getBestMatch result:', cacheError);
        // Don't throw error to avoid breaking the main functionality
      }
  
      return result;
    } catch (e) {
      // If there's a cache error, log it but don't let it break the main functionality
      if (e.message && e.message.includes('redis')) {
        console.error('Redis error in getBestMatch:', e);
      }
      throw e;
    }
  }
  

  async getExactMatches({
    inputData,
    dmnCode,
    workspaceId,
  }: {
    inputData: Record<string, any>;
    dmnCode: string;
    workspaceId: number | string;
  }): Promise<Record<string, any>[]> {
    const cacheKey = this.generateExactMatchCacheKey(inputData, dmnCode, workspaceId);
    const cacheExpiry = 3600; // 1 hour in seconds
    
    try {
      // Try to get from cache first
      const cachedResult = await this.redisService.get(cacheKey);
      if (cachedResult) {
        console.log(`Cache hit for DMN getExactMatches: ${cacheKey}`);
        return JSON.parse(cachedResult);
      }
      
      console.log(`Cache miss for DMN getExactMatches: ${cacheKey}`);
      
      const [dmnData] = await this.dmnRepository.DMN2Model.find({
        where: {
          name: dmnCode,
          WorkSpace: {
            id: +workspaceId,
          },
        },
      });
      if(!dmnData) {
        const emptyResult = [];
        // Cache empty result as well
        try {
          await this.redisService.setWithExpiry(cacheKey, JSON.stringify(emptyResult), cacheExpiry);
        } catch (cacheError) {
          console.error('Error caching empty DMN getExactMatches result:', cacheError);
        }
        return emptyResult;
      }
      const columnsSchema = JSON.parse(dmnData.columnSchema);
      const rules = JSON.parse(dmnData.rules);
      const weights = JSON.parse(dmnData.argWeight); // doesn't mean anything in this context, 
      const resultField = columnsSchema.find((column) => column.isResult);
      const exactMatches: Record<string, any>[] = [];
      const debug = true;
      console.log(`\nInput Data: ${JSON.stringify(inputData, null, 2)}`);
      console.log(`\nColumns Schema: ${JSON.stringify(rules, null, 2)}`);
      for (const rule of rules) {
        let isExactMatch = true;
  
         console.log(`\nEvaluating Rule: ${rule.id}`);
  
        for (const column of columnsSchema) {
          const { field, possibleOperators, isResult } = column;
          if (isResult) continue;
  
          const inputValue = inputData[field];
          const ruleCondition = rule[field] || { operator: '*', value: '' };
  
          if (possibleOperators && !possibleOperators.includes(ruleCondition.operator)) {
             console.log(`Invalid operator for ${field}`);
            isExactMatch = false;
            break;
          }
  
          if (ruleCondition.operator != '=' || inputValue != ruleCondition.value) {
            isExactMatch = false;
            break;
          }
  
           console.log(`➤ ${field}: ${ruleCondition.operator} ${ruleCondition.value} | Exact Match`);
        }
  
        if (isExactMatch) {
          const mappedRule = Object.fromEntries(
            Object.entries(rule).map(([key, val]) => {
              if (val && typeof val === 'object' && 'value' in val) {
                return [key, val.value];
              }
              return [key, val]; // fallback
            })
          );
          exactMatches.push(mappedRule);
        }
      }
  
      console.log(`Exact Matches -> ${exactMatches.length > 0 ? exactMatches.map((rule: any) => rule.id).join(', ') : 'None'}`);
  
      const result = exactMatches.length > 0 ? exactMatches : [];
      
      // Cache the result
      try {
        await this.redisService.setWithExpiry(cacheKey, JSON.stringify(result), cacheExpiry);
        console.log(`Cached DMN getExactMatches result: ${cacheKey}`);
      } catch (cacheError) {
        console.error('Error caching DMN getExactMatches result:', cacheError);
        // Don't throw error to avoid breaking the main functionality
      }
      
      return result;
    } catch (e) {
      // If there's a cache error, log it but don't let it break the main functionality
      if (e.message && e.message.includes('redis')) {
        console.error('Redis error in getExactMatches:', e);
      }
      console.error("Error in getExactMatches", e);
      return [];
    }
  }
  
}
