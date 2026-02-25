import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConnectionEnums } from 'src/common/const/connection.enum';
import { AuditLog } from './models/audit-log.model';

export interface CreateAuditLogInput {
  action: string;
  actorId: string;
  realm: string;
  resource?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditLogService implements OnModuleInit {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectModel(AuditLog.name, ConnectionEnums.USER)
    private readonly auditLogModel: Model<AuditLog>,
  ) {}

  onModuleInit() {
    this.logger.debug('AuditLogService initialized');
  }

  async create(input: CreateAuditLogInput): Promise<AuditLog> {
    const log = new this.auditLogModel({
      ...input,
      createdAt: new Date().toISOString(),
    });
    const saved = await log.save();
    this.logger.debug(`Audit log created: ${input.action} for user ${input.actorId}`);
    return saved;
  }
}
