import { Module } from '@nestjs/common';
import { RoleController } from './controllers/role.controller';
import { RoleService } from './services/role.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RoleRepository } from './repositories/role.repository';
import { RoleResolver } from './resolvers/role.resolver';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { HttpModule } from '@nestjs/axios';
import { UtilsRepository } from 'src/utils/repository/utils.repository';
import { OgmModule } from 'src/ogm/ogm.module';
import { UtilsModule } from 'src/utils/utils.module';

@Module({
  controllers: [RoleController],
  providers: [RoleService,
    RoleResolver,
    {
      provide: RepositoryEnums.ROLE,
      useClass: RoleRepository,
    },
    {
      provide: RepositoryEnums.UTILS,
      useClass: UtilsRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
  ],
  imports: [HttpModule,OgmModule,UtilsModule]
})
export class RoleModule { }
