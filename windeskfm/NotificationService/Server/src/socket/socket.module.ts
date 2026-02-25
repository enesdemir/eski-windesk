import { Module } from '@nestjs/common';
import { SocketGateway } from './events.gateway';
import { KarelController, SocketController } from './SocketController';
import { SocketListener } from './socket.listener';
import { MailModule } from 'src/mail/mail.module';
import { SocketService } from './socket.service';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { UtilsService } from 'src/utils/service/utils.service';
import { UtilsRepository } from 'src/utils/repository/utils.repository';

@Module({
  imports:[MailModule,ConfigModule,HttpModule],
  providers: [SocketGateway, SocketService, HttpRequestHandler, UtilsService, UtilsRepository],
  controllers:[SocketController,SocketListener,KarelController],
  exports: [SocketGateway]
})
export class SocketModule {}  