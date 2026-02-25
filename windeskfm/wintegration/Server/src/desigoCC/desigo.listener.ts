import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { DesigoService } from './desigo.service';

@Controller('desigoListener')
@Unprotected()
export class DesigoListener {

  constructor(private desigoService: DesigoService) { }

  @EventPattern('location_insert_update')
  async locationInsertUpdate(@Payload() message) {
    return await this.desigoService.locationInsertUpdate(message);
  }

  @EventPattern('location_delete')
  async locationDelete(@Payload() message) {
    return await this.desigoService.locationDelete(message);
  }

  @EventPattern('location_move_change')
  async locationMoveChange(@Payload() message) {
    return await this.desigoService.locationMoveChange(message);
  }

  @EventPattern('location_merger')
  async locationMerger(@Payload() message) {
    return await this.desigoService.locationMerger(message);
  }

  @EventPattern('location_partition')
  async locationPartition(@Payload() message) {
    return await this.desigoService.locationPartition(message);
  }

  @EventPattern('desigo_component_insert_update')
  async componentInsertUpdate(@Payload() message) {
    const { components, trId } = message;
    return await this.desigoService.componentInsertUpdate(components, trId);
  }

  @EventPattern('desigo_component_move_change')
  async componentMoveChange(@Payload() message) {
    const { from, to, trId } = message;
    return await this.desigoService.componentMoveChange({ from, to }, trId);
  }

  @EventPattern('desigo_component_delete')
  async componentDelete(@Payload() message) {
    const { components, trId } = message;
    return await this.desigoService.componentDelete(components, trId);
  }
}
