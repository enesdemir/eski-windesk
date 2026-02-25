import { PartialType } from '@nestjs/swagger';
import { CreateTaskTypeDto } from './create-task-type.dto';
import { IsOptional } from 'class-validator';

export class UpdateTaskTypeDto {
    id: number;

    @IsOptional()
    properties: string[]
}
