import { Module } from '@nestjs/common';
import { UtilsService } from './service/utils.service';
import { UtilsRepository } from './repository/utils.repository';
import { HttpModule } from '@nestjs/axios';
import { MetricModule } from 'src/metrics/metric.module';
import { RedisModule } from 'src/redis/redis.module';
import { OgmModule } from 'src/ogm/ogm.module';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';

@Module({
    imports: [
        HttpModule,
        MetricModule,
        RedisModule,
        OgmModule
    ],
    controllers: [],
    providers: [UtilsRepository, UtilsService,
        {
            provide: NodeRelationHandler,
            useClass: NodeRelationHandler,
        },
        { provide: HttpRequestHandler, useClass: HttpRequestHandler },
        { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
        { provide: SearchStringRepository, useClass: SearchStringRepository },

    ],

    exports: [UtilsService],
})
export class UtilsModule { }


