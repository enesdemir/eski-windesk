import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type KeyValueDocument = HydratedDocument<KeyValue>;

@Schema()
export class KeyValue {
  @Prop()
  key: string;

  @Prop()
  valueBoolean: boolean;

  @Prop()
  valueString: string;

  @Prop()
  valueNumber: number;

}



export const KeyValueSchema = SchemaFactory.createForClass(KeyValue);



