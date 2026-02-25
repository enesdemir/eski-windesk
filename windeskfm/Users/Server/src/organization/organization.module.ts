import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { OrganizationListenerController } from './organization.listener';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { UsersModule } from '../users/users.module';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { UtilsModule } from 'src/utils/utils.module';

@Module({
  imports: [HttpModule, UsersModule, UtilsModule],
  providers: [
    OrganizationService,
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
  ],
  controllers: [OrganizationListenerController, OrganizationController],
  
})
export class OrganizationModule {}
