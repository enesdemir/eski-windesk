import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LogDocument = HydratedDocument<Log>;

@Schema()
export class Log {
  @Prop()
  transactionId: string;

  @Prop()
  activityName: string;

  @Prop()
  date: string;

  @Prop({ type: Object })
  requestBody: object;

  @Prop({ type: Object })
  responseBody: object;

  @Prop()
  type: "request" | "response";

  @Prop()
  integrationType: "SAP" | "YYS" | "SIEMENS";

  @Prop()
  user: string;

  @Prop()
  groups: string;


  @Prop()
  state: string;


  @Prop()
  wdId: number;
  
  @Prop()
  windeskTaskType: string;

  @Prop()
  task?: string;

  @Prop()
  labels?: string[];
  
}

export const LogSchema = SchemaFactory.createForClass(Log);

export type SiemensLogDocument = HydratedDocument<SiemensLog>;

@Schema()
export class SiemensLog {
  @Prop()
  transactionId: string;

  @Prop()
  activityName: string;

  @Prop()
  date: string;

  @Prop({ type: Object })
  requestBody: object;

  @Prop({ type: Object })
  responseBody: object;

  @Prop()
  type: "request" | "response";

  @Prop()
  integrationType: "SAP" | "YYS" | "SIEMENS";

  @Prop()
  user: string;

  @Prop()
  groups: string;


  @Prop()
  state: string;


  @Prop()
  wdId: number;
  
  @Prop()
  windeskTaskType: string;

  @Prop()
  task?: string;

  @Prop()
  labels?: string[];
  
}

export const SiemensLogSchema = SchemaFactory.createForClass(SiemensLog);




