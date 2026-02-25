import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { KAFKA_SERVICE } from './kafka.constants';
@Injectable()
export class NestKafkaService {
  private readonly producer: ClientKafka;
  private subscribers: string[] = [];
  constructor(@Inject(KAFKA_SERVICE) producer: ClientKafka) {
    this.producer = producer;
  }

  async producerSendMessage(topicName: string, message: string, key?: string) {
    try {
      await this.producer.emit(topicName, message);
    } catch (error) {
      throw error;
    }
  }

  async sendMessageSync(topicName: string, message: string) {
    try {
      this.handleSubscribe(topicName);
      const response = await firstValueFrom(
        this.producer.send(topicName, message),
      );
      return response;
    } catch (error) {
      throw error;
    }
  }

  private handleSubscribe(topicName: string) {
    if (!this.subscribers.includes(topicName)) {
      this.subscribers.push(topicName);
      this.producer.subscribeToResponseOf(topicName);
    }
  }
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////
}
