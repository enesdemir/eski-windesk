import { Processor, Process } from '@nestjs/bull';
import { MailService } from '../mail.service';
import { Queues } from 'src/common/const/queue.enum';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Mail } from '../entities/mail.entity';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
//import { ElasticsearchLogService } from 'src/elasticsearch-log/elasticsearch-log.service';
import { LogIndex } from 'src/elasticsearch-log/types/log-index.enum';
import { EmailLogDocument, StatusNameEnum } from 'src/elasticsearch-log/types/log-document.interface';
import { EmailData } from '../dto/send-email-request.dto';

@Processor(Queues.EMAIL)
export class EmailProcessor {
  constructor(
    private readonly mailService: MailService,
    @InjectModel(Mail.name) private mailModel: Model<Mail>,
    //private readonly elasticsearchLogService: ElasticsearchLogService,
  ) {}

  @Process()
  async handleEmailJob(job: any) {
    try {
      const transactionId = generateUuid();
      const { to: emails, subject, templateKey, replacements, realm }: EmailData = job.data;
      
      await this.mailService.sendEmail({
        to: emails,
        subject,
        templateKey,
        replacements,
        realm
      });

      // await this.mailModel.create({
      //   transactionId,
      //   to: emails,
      //   subject,
      //   status: true,
      //   createdAt: new Date(),
      // });

    } catch (error) {
      throw error;
    }
  }
}
