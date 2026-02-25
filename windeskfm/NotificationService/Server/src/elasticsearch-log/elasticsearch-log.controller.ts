import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { ElasticsearchLogService } from './elasticsearch-log.service';
import {  EmailLogDocument, PushLogDocument } from './types/log-document.interface';
import { LogIndex } from './types/log-index.enum';
import { Unprotected } from 'nest-keycloak-connect';

@Controller('logs')
export class ElasticsearchLogController {
  constructor(private readonly elasticsearchLogService: ElasticsearchLogService) {}

/*   @Post('sms')
  @Unprotected()
  async createSmsLog(@Body() logData: Omit<SmsLogDocument, 'timestamp'>) {
    await this.elasticsearchLogService.log<SmsLogDocument>(LogIndex.SMS, {
      ...logData,
      timestamp: new Date(),
    });
    return { success: true, message: 'SMS log created' };
  } */

  @Post('email')
  @Unprotected()
  async createEmailLog(@Body() logData: Omit<EmailLogDocument, 'timestamp'>) {
    await this.elasticsearchLogService.log<EmailLogDocument>(LogIndex.EMAIL, {
      ...logData,
      timestamp: new Date(),
    });
    return { success: true, message: 'Email log created' };
  }

  @Post('push')
  @Unprotected()
  async createPushLog(@Body() logData: Omit<PushLogDocument, 'timestamp'>) {
    await this.elasticsearchLogService.log<PushLogDocument>(LogIndex.PUSH, {
      ...logData,
      timestamp: new Date(),
    });
    return { success: true, message: 'Push notification log created' };
  }

  @Get('search')
  @Unprotected()
  async searchLogs(
    @Query('index') index: LogIndex,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('status') status?: string,
  ) {
    const query = {
      query: {
        bool: {
          must: [
            startDate && endDate ? {
              range: {
                timestamp: {
                  gte: startDate,
                  lte: endDate,
                },
              },
            } : null,
            status ? {
              match: {
                status: status,
              },
            } : null,
          ].filter(Boolean),
        },
      },
      sort: [
        { timestamp: { order: 'desc' } },
      ],
    };

    return await this.elasticsearchLogService.search(index, query);
  }
} 