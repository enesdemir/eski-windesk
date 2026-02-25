/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { Span, OtelMethodCounter } from 'nestjs-otel';
import { CreateContainerGroupDto, GetContainerAssigneeRolesDto } from '../dto/create-group.dto';
import { UserToContainerGroupDto, UserToContainerGroupsDto } from '../dto/create-user.dto';
import { UserContainerInterface } from 'src/common/interface/user.container.interface';
import { CompositeContainerRolesDto, ContainerRolesDto, ProcessCompositeRolesDto, RolesForContainerAssigneeDto } from '../dto/roles-for-groups.dto';

/**
 * User Service
 */
@Injectable()
export class UserContainerService {
  /**
   * Get userRepository instance from BaseInterfaceRepository
   * @param {UserFunctionInterface} UserFunctionInterface
   */
  constructor(
    @Inject(RepositoryEnums.USER_CONTAINER)
    private readonly userContainerRepository: UserContainerInterface,
  ) {}

  /**
   * get Container Roles
   */
  @Span('User - create')
  @OtelMethodCounter()
  getContainerRoles(containerId, containerType, neo4jQuery, header) {
    return this.userContainerRepository.getContainerRoles(containerId, containerType, neo4jQuery, header);
  }

  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  createContainerRoles(createContainerRolesDto: ContainerRolesDto, header) {
    return this.userContainerRepository.createContainerRoles(createContainerRolesDto, header);
  } 


  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  createCompositeRoles(compositeContainerRolesDto: CompositeContainerRolesDto, header: any){
    return this.userContainerRepository.createCompositeRoles(compositeContainerRolesDto, header);
  }

  @Span('User - create')
  @OtelMethodCounter()
  processCompositeRoles(processCompositeRolesDto: ProcessCompositeRolesDto, header: any){
    return this.userContainerRepository.processCompositeRoles(processCompositeRolesDto, header);
  }
  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  deleteRolesFromContainer(containerRolesDto: ContainerRolesDto, header: any) {
    return this.userContainerRepository.createContainerRoles(containerRolesDto, header);
  }

  /**
   * get Container Roles
   */
  @Span('User - create')
  @OtelMethodCounter()
  getContainerGroups(containerId, containerType, operationalType, neo4jQuery, header) {
    return this.userContainerRepository.getContainerGroups(
      containerId,
      containerType,
      operationalType,
      neo4jQuery,
      header,
    );
  }

  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  createContainerGroup(createContainerGroupDto: CreateContainerGroupDto, header) {
    return this.userContainerRepository.createContainerGroup(createContainerGroupDto, header);
  }

  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  usersToContainerGroup(createContainerRolesDto: UserToContainerGroupDto, header) {
    return this.userContainerRepository.usersToContainerGroup(createContainerRolesDto, header);
  }

  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  rolesToContainerAssignee(rolesForAssigneeDto: RolesForContainerAssigneeDto, header: any) {
    return this.userContainerRepository.rolesToContainerAssignee(rolesForAssigneeDto, header);
  }

  /**
   * create user
   */
  @Span('User - create')
  @OtelMethodCounter()
  getRolesOfAssignee(getContainerAssigneeRolesDto: GetContainerAssigneeRolesDto, header) {
    return this.userContainerRepository.getRolesOfAssignee(getContainerAssigneeRolesDto, header);
  }


  usersToContainerGroups(createContainerRolesDto: UserToContainerGroupsDto, header) {
    return this.userContainerRepository.usersToContainerGroups(createContainerRolesDto, header);
  }
}
