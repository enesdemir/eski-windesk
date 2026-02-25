import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditLogService } from './audit-log.service';
import { ConnectionEnums } from 'src/common/const/connection.enum';
import { AuditLog, AuditLogSchema } from './models/audit-log.model';

@Module({
  imports: [
    MongooseModule.forFeature(
      [{ name: AuditLog.name, schema: AuditLogSchema }],
      ConnectionEnums.USER,
    ),
  ],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}
