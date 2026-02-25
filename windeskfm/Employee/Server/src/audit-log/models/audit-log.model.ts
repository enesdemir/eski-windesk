import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ timestamps: true, collection: 'audit-logs' })
export class AuditLog {
  @Prop({ required: true })
  action: string;

  @Prop({ required: true })
  actorId: string;

  @Prop({ required: true })
  realm: string;

  @Prop()
  resource?: string;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;

  @Prop({ default: () => new Date().toISOString() })
  createdAt: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
