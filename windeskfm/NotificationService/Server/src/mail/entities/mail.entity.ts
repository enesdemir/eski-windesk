import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MailDocument = HydratedDocument<Mail>;

@Schema()
export class Mail {
  @Prop({ required: true })
  realm: string;

  @Prop({ required: true })
  to: string;

  @Prop({ required: true })
  templateId: string;

  @Prop({ required: true, type: Object })
  replacements: object;

  @Prop({ required: true })
  subject: string;

  @Prop({ default: () => new Date().toISOString() })
  created_at: string;


  @Prop({ required: true })
  transactionId: string;

}

export const MailSchema = SchemaFactory.createForClass(Mail);