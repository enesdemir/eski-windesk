import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';
import { count } from 'rxjs';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RedisRepositoryInterface } from 'src/common/interface/redis.interface';





@Injectable()
export class RedisRepository implements OnModuleDestroy, RedisRepositoryInterface {
    constructor(@Inject(RepositoryEnums.REDIS_CLIENT) private readonly redisClient: Redis) {}

    onModuleDestroy(): void {
        this.redisClient.disconnect();
    }

    async get( key: string): Promise<string | null> {
        return this.redisClient.get(`${key}`);
    }

    async set( key: string, value: string): Promise<void> {
        await this.redisClient.set(`${key}`, value);
    }

    async delete(key: string): Promise<void> {
        await this.redisClient.del(`${key}`);
    }

    async setWithExpiry(key: string, value: string, expiry: number): Promise<void> {
        await this.redisClient.set(`${key}`, value, 'EX', expiry);
    }

    async setWithExpiryNX(key: string, value: string, expiry: number): Promise<boolean> {
        const result = await this.redisClient.set(`${key}`, value, 'EX', expiry, 'NX');
        return result === 'OK';
        
    }



    // async scanKeys(pattern: string): Promise<string[]> {
    //     let cursor = '0';
    //     const foundKeys: string[] = [];

    //     do {
    //         const [nextCursor, keys] = await this.redisClient.scan(cursor, 'MATCH', pattern, 'COUNT', '100');
    //         cursor = nextCursor;
    //         foundKeys.push(...keys);
    //     } while (cursor !== '0');

    //     return foundKeys;
    //     }




async scanKeys(pattern: string): Promise<string[]> {
  let cursor = '0';
  const foundKeys: string[] = [];

  do {
    const [nextCursor, keys] = await this.redisClient.scan(cursor, 'MATCH', pattern, 'COUNT', 100); // sayı olarak ver!
    cursor = nextCursor;
    foundKeys.push(...keys);
  } while (cursor !== '0');

  return foundKeys;
}


}
