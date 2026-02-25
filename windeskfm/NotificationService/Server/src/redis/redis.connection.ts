import { FactoryProvider } from '@nestjs/common';
import { Redis } from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { RepositoryEnums } from 'src/common/const/repository.enum';

export const redisClientFactory: FactoryProvider<Redis> = {
    provide: RepositoryEnums.REDIS_CLIENT,
    useFactory: async (configService: ConfigService) => {
        const redisInstance = new Redis({
            host: configService.get('CACHE_HOST'),
            port: +configService.get('CACHE_PORT'),
        });

        redisInstance.on('error', e => {
            throw new Error(`Redis connection failed: ${e}`);
        });

        return redisInstance;
    },
    inject: [ConfigService],
};

