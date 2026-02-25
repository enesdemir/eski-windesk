import { Inject, Injectable } from '@nestjs/common';
import { RedisRepository } from '../repository/redis.repository';


@Injectable()
export class RedisService {
    constructor(@Inject(RedisRepository) private readonly redisRepository: RedisRepository) {}

    async get( key: string): Promise<string | null> {
        return this.redisRepository.get(key);
    }

    async set( key: string, value: string): Promise<void> {
        await this.redisRepository.set(key, value);
    }

    async setWithExpiry(key: string, value: string, expiry: number): Promise<void> {
        await this.redisRepository.setWithExpiry(key, value, expiry);
    }

    async setWithExpiryNX(key: string, value: string, expiry: number): Promise<boolean> {
        return await this.redisRepository.setWithExpiryNX(key, value, expiry);
    }

    async delete(key: string): Promise<void> {
        await this.redisRepository.delete(key);
    }

    async scanKeys(pattern: string): Promise<string[] | any>  {
      return await this.redisRepository.scanKeys(pattern)
    }   
}
