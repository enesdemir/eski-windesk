import { Inject, Injectable } from '@nestjs/common';
import { RoleRepository } from '../repositories/role.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CompositeSubRolesDto, RoleCreateDto } from '../dto/role.dto';

@Injectable()
export class RoleService {

  constructor(@Inject(RepositoryEnums.ROLE) private readonly roleRepository: RoleRepository) { }


  /**
   * find All Roles
   */

  findAll(header) {
    return this.roleRepository.findAll(header);
  }

  deleteAllKeycloakRoles(header: any) {
    return this.roleRepository.deleteAllKeycloakRoles(header);
  }

  addKeycloakRoles(header) {
    return this.roleRepository.addKeycloakRoles(header);
  }
  getCompositeSubRoles(compositeSubRoleDto: CompositeSubRolesDto, header) {
    return this.roleRepository.getCompositeSubRoles(compositeSubRoleDto, header);
  }

  syncKeycloakRoles(header) {
    return this.roleRepository.syncKeycloakRoles(header);
  }
}
