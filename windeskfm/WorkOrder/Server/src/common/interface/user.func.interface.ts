
import { PaginationParams, SearchParams } from '../dto/pagination.query';

export interface UserFunctionInterface {
  update(id: string, data: any, header): any;
  create(data: any, header): any;
  getUsersWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  getGroupsWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  getRolesWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  updateUserGroup(user_id: string, group_id, header);
  deleteUserGroup(user_id: string, group_id, header);
  getRolesByName(roleName: string, header);
  getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header);
  findUserGroups(user_id: string, header);
  findGroups(neo4jQuery: PaginationParams, header);
  findRoles(neo4jQuery: PaginationParams, header);
  findOneGroupdById(group_id: string, header);
  findOneRoleById(role_id: string, header);
  findOneById(id: string, header);
  findUsersByRealm(neo4jQuery: PaginationParams, header);
  findOneByRealmTotalCount(header): any;
  findWithSearchString(header, neo4jQuery, searchString: string): any;
}
