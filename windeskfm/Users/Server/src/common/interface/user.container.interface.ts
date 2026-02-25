import {
  ContainerType,
  CreateContainerGroupDto,
  GetContainerAssigneeRolesDto,
  OperationalType,
} from 'src/users/dto/create-group.dto';
import { UserToContainerGroupDto, UserToContainerGroupsDto } from 'src/users/dto/create-user.dto';
import { ContainerRolesDto, ProcessCompositeRolesDto, RolesForContainerAssigneeDto } from 'src/users/dto/roles-for-groups.dto';

export interface UserContainerInterface {
  getContainerRoles(
    containerId: string,
    containerType: ContainerType,
    neo4jQuery,
    header,
  );
  createContainerRoles(createContainerRolesDto: ContainerRolesDto, header);
  createCompositeRoles(compositeContainerRolesDto, header);
  processCompositeRoles(processCompositeRolesDto:ProcessCompositeRolesDto, header)
  deleteRolesFromContainer(containerRolesDto: ContainerRolesDto, header: any);

  getContainerGroups(
    containerId: string,
    containerType: ContainerType,
    operationalType: OperationalType,
    neo4jQuery,
    header,
  );
  createContainerGroup(createContainerGroupDto: CreateContainerGroupDto, header);
  usersToContainerGroup(addUserToGroupDto: UserToContainerGroupDto, header: any);

  rolesToContainerAssignee(rolesForAssigneeDto: RolesForContainerAssigneeDto, header);
  getRolesOfAssignee(getContainerAssigneeRolesDto: GetContainerAssigneeRolesDto, header);
  usersToContainerGroups(userToGroupDto: UserToContainerGroupsDto, header: any);
}
