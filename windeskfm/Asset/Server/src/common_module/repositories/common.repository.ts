import { HttpException,Injectable } from '@nestjs/common';
import { CommonInterface } from 'src/common/interface/common.interface';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

@Injectable()
export class CommonRepository implements CommonInterface {
  constructor(private readonly kafkaService: NestKafkaService) {}
  async deleteNodesWithTransactionId(transactionId: string) {
    try {
      await this.kafkaService.producerSendMessage('deleteNodesWithTransactionId', JSON.stringify({ transactionId }));

      return { message: 'success' };
      
    } catch (err) {
      throw new HttpException('bad request', 400)
    }

  }
}
