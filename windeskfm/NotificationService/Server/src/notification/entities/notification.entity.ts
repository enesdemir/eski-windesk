import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema()
export class Notification {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  operationType: string;

  @Prop({ required: true, type: Object })
  payload: object;

  @Prop({ default: false })
  is_deleted: boolean;

  @Prop({ default: () => new Date().toISOString() })
  created_at: string;

  @Prop({ default: () => new Date().toISOString() })
  updated_at: string;

  @Prop({ default: false })
  is_read: boolean;

  @Prop({ required: true })
  user_id: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);