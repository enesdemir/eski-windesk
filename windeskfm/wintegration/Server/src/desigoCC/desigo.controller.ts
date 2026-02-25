import { Body, Controller, Post } from '@nestjs/common';
import { Unprotected } from 'nest-keycloak-connect';
import { DesigoService } from './desigo.service';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { EmptyDesigoDto } from './desigo.interface';

@ApiTags('Desigo')
@ApiBearerAuth('JWT-auth')
@Controller('desigo')
@Unprotected()
export class DesigoController {

  constructor(private desigoService: DesigoService) { }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'location insert update',
  })
  @Post('/location_insert_update')
  async locationInsertUpdate(@Body() message: any) {
    return await this.desigoService.locationInsertUpdate(message);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'location delete',
  })
  @Post('/location_delete')
  async locationDelete(@Body() message: any) {
    return await this.desigoService.locationDelete(message);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'location move change',
  })
  @Post('/location_move_change')
  async locationMoveChange(@Body() message: any) {
    return await this.desigoService.locationMoveChange(message);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'location merger',
  })
  @Post('/location_merger')
  async locationMerger(@Body() message: any) {
    return await this.desigoService.locationMerger(message);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'location partition',
  })
  @Post('/location_partition')
  async locationPartition(@Body() message: any) {
    return await this.desigoService.locationPartition(message);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'component insert update',
  })
  @Post('/desigo_component_insert_update')
  async componentInsertUpdate(@Body() message: any) {
    const { components, trId } = message;
    return await this.desigoService.componentInsertUpdate(components, trId);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'component move change',
  })
  @Post('/desigo_component_move_change')
  async componentMoveChange(@Body() message: any) {
    const { from, to, trId } = message;
    return await this.desigoService.componentMoveChange({ from, to }, trId);
  }

  @ApiBody({
    type: EmptyDesigoDto,
    description: 'component delete',
  })
  @Post('/desigo_component_delete')
  async componentDelete(@Body() message: any) {
    const { components, trId } = message;
    return await this.desigoService.componentDelete(components, trId);
  }

  // alarm suppression
  @ApiBody({
    type: EmptyDesigoDto,
    description: 'alarm suppression',
  })
  @Post('/desigo_alarm_suppression')
  async alarmSuppression(@Body() message: any) {
    const { trId, referenceId, data } = message;
    return await this.desigoService.alarmSuppression(trId,referenceId,data);
  }
}
