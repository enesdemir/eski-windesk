import { Module } from '@nestjs/common';


import { redisClientFactory } from './redis.connection';
import { RedisService } from './service/redis.service';
import { RedisRepository } from './repository/redis.repository';

@Module({
    imports: [],
    controllers: [],
    providers: [redisClientFactory, RedisRepository, RedisService],

    exports: [RedisService],
})
export class RedisModule {}
