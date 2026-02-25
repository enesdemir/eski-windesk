import { CreateSupportInput } from './create-support.input';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateSupportInput extends PartialType(CreateSupportInput) {
  id: number;
}
