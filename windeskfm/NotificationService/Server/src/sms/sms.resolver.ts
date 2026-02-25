import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Public } from 'nest-keycloak-connect';
import { GraphQLError } from 'graphql';
import { SmsService } from './sms.service';
import { SmsLogService } from './sms-log.service';
import { SmsLogsConnection } from 'src/graphql/gql-types';

@Resolver()
export class SmsResolver {
  constructor(
    private readonly smsService: SmsService,
    private readonly smsLogService: SmsLogService,
  ) {}

  @Public()
  @UseGuards()
  @Mutation('sendSms')
  async sendSms(
    @Args('input') input: { phone: string; content: string; person: string; periodUid?: string; personUid?: string },
    @Context() _context,
  ): Promise<{ result: any; success: boolean; message: string; statusCode: number }> {
    try {
      const result = await this.smsService.sendNotification({
        phone: input.phone,
        content: input.content,
        person: input.person,
        ...(input.periodUid && { periodUid: input.periodUid }),
        ...(input.personUid && { personUid: input.personUid }),
      });

      return {
        result,
        success: true,
        message: 'SMS sent successfully',
        statusCode: 200,
      };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'SMS send FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }

  @Public()
  @UseGuards()
  @Query('getSmsLogs')
  async getSmsLogs(
    @Args('filter')
    filter: {
      phone?: string;
      person?: string;
      status?: string;
      dateFrom?: string;
      dateTo?: string;
      periodUid?: string;
      personUid?: string;
      content?: string;
    },
    @Args('pagination') pagination: { limit?: number; offset?: number },
  ): Promise<SmsLogsConnection> {
    try {
      const result = await this.smsLogService.getSmsLogs(filter, pagination);
      return result;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Get SMS logs FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
