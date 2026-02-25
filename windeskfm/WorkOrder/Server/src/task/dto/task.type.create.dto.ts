import { ApiProperty} from '@nestjs/swagger';
import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';



export class TaskTypeDto extends IdentifierLabelDto {
  
  @ApiProperty({type: LabelCodeDto})
  @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
  @Type(() => LabelCodeDto)
  labelCodeDto: LabelCodeDto;

 
} 