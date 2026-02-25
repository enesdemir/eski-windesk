import { InjectQueue } from '@nestjs/bull';
import { Controller, UseFilters } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { Queue } from 'bull';
import { Queues } from 'src/common/const/queue.enum';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('emailListener')
export class EmailListenerController {
  constructor(@InjectQueue(Queues.EMAIL) private readonly emailQueue: Queue) {}

  @EventPattern('sendEmail')
  async emailListener(@Payload() message) {
    try {
      const { to, subject, templateKey, replacements, realm } = message;

      await this.emailQueue
        .add({
          to,
          subject,
          templateKey,
          replacements,
          realm
        })
        .then(() => console.log('Email is added to queue'))
        .catch((err) => {
          console.log(err);
          throw err;
        });
    } catch (error) {
      throw error
    }
  }
}
