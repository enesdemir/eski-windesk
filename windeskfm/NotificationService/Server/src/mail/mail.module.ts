import { forwardRef, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { EmailProcessor } from './consumers/mail.queue';
import { EmailListenerController } from './consumers/kafka.listener';
import { BullModule } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { MongooseModule } from '@nestjs/mongoose';
import { Mail, MailSchema } from './entities/mail.entity';
import { EmailTemplateService } from 'src/email-template/service/email-template.service';
import { EmailTemplateModule } from 'src/email-template/email-template.module';

//import { ElasticsearchLogModule } from 'src/elasticsearch-log/elasticsearch-log.module';

@Module({
  providers: [MailService,EmailProcessor,EmailTemplateService],
  controllers: [MailController,EmailListenerController],
  exports: [MailService],
  imports:[
    BullModule.registerQueueAsync({
      name: Queues.EMAIL,
    }),
    MongooseModule.forFeature([{ name: Mail.name, schema: MailSchema }]),
    forwardRef(() => EmailTemplateModule),
    //ElasticsearchLogModule
  ],
  
})
export class MailModule {}
