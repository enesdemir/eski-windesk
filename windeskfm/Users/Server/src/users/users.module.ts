import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserRepository } from './repositories/user.repository';
import { UserController } from './controllers/users.controller';
import { UserService } from './services/users.service';
import { UserWorkSpaceRepository } from './repositories/user.workspace.repository';
import { UserWorkSpaceController } from './controllers/users.workspaces.controller';
import { UserWorkSpaceService } from './services/users.workspace.service';
import { UserWorkSpaceFolderController } from './controllers/users.workspaces.folder.controller';
import { UserWorkSpaceFolderService } from './services/users.workspace.folder.service';
import { UserWorkSpaceFolderRepository } from './repositories/user.workspace.folder.repository';
import { UserWorkSpaceProjectController } from './controllers/users.workspaces.project.controller';
import { UserWorkSpaceProjectService } from './services/users.workspace.project.service';
import { UserWorkSpaceProjectRepository } from './repositories/user.workspace.project.repository';
import { UsersListenerController } from './controllers/users.listener';
import { UsersResolver } from './resolvers/users.resolver';
import { MetricModule } from 'src/metrics/metric.module';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { RedisModule } from 'src/redis/redis.module';
import { UserContainerController } from './controllers/users.container.controller';
import { UserContainerService } from './services/users.container.service';
import { UserContainerRepository } from './repositories/user.container.repository';
import { ServiceAccountRepository } from './repositories/service.account.repository';
import { ServiceAccountService } from './services/service.account.service';
import { ServiceAccountController } from './controllers/service.account.controller';
import { ServiceAccountListener } from './controllers/service-account.listener';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { OgmModule } from 'src/ogm/ogm.module';
import { UtilsRepository } from 'src/utils/repository/utils.repository';
import { UtilsModule } from 'src/utils/utils.module';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
import { FreeIPAService } from './services/freeipa.service';
import { FreeIPAController } from './controllers/freeipa.controller';
import { UserCreationProcessor } from './processors/user-creation.processor';
import { CronModule } from 'src/cron/cron.module';
import { forwardRef } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { ClassificationModule } from 'src/classification/classification.module';
import { AuditLogModule } from 'src/audit-log/audit-log.module';
dotenv.config();

@Module({
  imports: [
    HttpModule,
    MetricModule,
    RedisModule,
    OgmModule,
    UtilsModule,
    AuditLogModule,
    forwardRef(() => CronModule),
    BullModule.registerQueue({
      name: 'user-creation',
    }),
    FeatureFlagModule.forRoot({
      graphqlEndpoint: process.env.FEATURE_FLAG_URL, // Your GraphQL API endpoint
      redisOptions: { host: process.env.CACHE_HOST, port: process.env.CACHE_PORT }, // Redis configuration
      applicationName: 'CAFM', // Application name for feature flags
      stageName: process.env.FEATURE_FLAG_STAGE_NAME, // Global stage configuration
      defaultCustomerInstance: process.env.FEATURE_FLAG_CUSTOMER, // Optional for single-tenant mode
    }),
    ClassificationModule
  ],
  controllers: [
    ServiceAccountListener,
    ServiceAccountController,
    UserController,
    UsersListenerController,
    UserWorkSpaceController,
    UserWorkSpaceFolderController,
    UserWorkSpaceProjectController,
    UserContainerController,
    FreeIPAController,
  ],
  exports: [UserService, ServiceAccountService, FreeIPAService],
  providers: [

    ServiceAccountService,
    UserService,
    UserWorkSpaceService,
    UserWorkSpaceFolderService,
    UserWorkSpaceProjectService,
    UserContainerService,
    UsersResolver,
    FreeIPAService,
    UserCreationProcessor,
    {
      provide: RepositoryEnums.SERVICE_ACCOUNT,
      useClass: ServiceAccountRepository,
    },
    {
      provide: RepositoryEnums.USER,
      useClass: UserRepository,
    },
    {
      provide: RepositoryEnums.USER_CONTAINER,
      useClass: UserContainerRepository,
    },
    { provide: SearchStringRepository, useClass: SearchStringRepository },
    {
      provide: RepositoryEnums.USER_WORKSPACE,
      useClass: UserWorkSpaceRepository,
    },
    {
      provide: RepositoryEnums.USER_WORKSPACE_FOLDER,
      useClass: UserWorkSpaceFolderRepository,
    },
    {
      provide: RepositoryEnums.USER_WORKSPACE_PROJECT,
      useClass: UserWorkSpaceProjectRepository,
    },
    {
      provide: RepositoryEnums.UTILS,
      useClass: UtilsRepository,
    },
    {
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
  ],
})
export class UsersModule { }
