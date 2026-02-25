import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage } from 'mongoose';
import { SmsLogsFilterInput, SmsLogsConnection } from 'src/graphql/gql-types';
import { AuditLogDocument } from '@signumtte/audit-log';

@Injectable()
export class SmsLogService {
  constructor(@InjectModel('AuditLog') private readonly auditLogModel: Model<AuditLogDocument>) {}

  async getSmsLogs(
    filter: SmsLogsFilterInput = {},
    pagination: { limit?: number; offset?: number } = {},
  ): Promise<SmsLogsConnection> {
    const { phone, person, status, dateFrom, dateTo, periodUid, personUid } = filter;
    const limit = Math.min(Math.max(pagination.limit ?? 20, 1), 100);
    const offset = Math.max(pagination.offset ?? 0, 0);

    const match: Record<string, any> = { 'body.type': 'sms' };
    if (phone) match['body.to'] = phone;
    if (person) match['body.person'] = person;
    if (status) match['body.status'] = status;
    if (periodUid) match['body.periodUid'] = periodUid;
    if (personUid) match['body.personUid'] = personUid;
    //if (content) match['body.content'] = content;
    if (dateFrom || dateTo) {
      match['body.createdAt'] = {};
      if (dateFrom) match['body.createdAt'].$gte = dateFrom;
      if (dateTo) match['body.createdAt'].$lte = dateTo;
    }

    const pipeline: PipelineStage[] = [
      { $match: match },
      { $sort: { 'body.createdAt': -1 as const } },
      { $skip: offset },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          to: '$body.to',
          content: '$body.content',
          person: '$body.person',
          periodUid: '$body.periodUid',
          personUid: '$body.personUid',
          status: '$body.status',
          message: '$body.message',
          createdAt: '$body.createdAt',
          //content: '$body.content',
        },
      },
    ];

    const [items, total] = await Promise.all([
      this.auditLogModel.aggregate(pipeline).exec(),
      this.auditLogModel.countDocuments(match),
    ]);

    return { items: items as any, total, limit, offset };
  }
}
