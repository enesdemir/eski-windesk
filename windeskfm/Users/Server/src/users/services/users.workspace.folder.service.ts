import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserWorkSpaceFolderFunctionInterface } from 'src/common/interface/user.func.interface';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { UserIdDto } from '../dto/create-user.dto';

/**
 * UserWorkSpaceFolder Service
 */
@Injectable()
export class UserWorkSpaceFolderService {

    /**
   * Get userRepository instance from BaseInterfaceRepository
   * @param {UserWorkSpaceFolderFunctionInterface} UserWorkSpaceFolderFunctionInterface
   */
  constructor(
    @Inject(RepositoryEnums.USER_WORKSPACE_FOLDER)
    private readonly userWorkSpaceFolderRepository: UserWorkSpaceFolderFunctionInterface,
  ) {}



  async findOneGroupdById(groupId: string, header) {
    return this.userWorkSpaceFolderRepository.findOneGroupById(groupId, header);
  }

   /**
   * find All UserGroup
   */

   getFolderGroups(workSpaceId:string,folderId:string,neo4jQuery: PaginationParams, header) {
     return this.userWorkSpaceFolderRepository.getFolderGroups(workSpaceId,folderId,neo4jQuery,header);
   }
 

   /**
   * find All Users
   */

   getUsersOfFolder(workSpaceId:string,folderId:string,neo4jQuery: PaginationParams, header) {
     return this.userWorkSpaceFolderRepository.getUsersOfFolder(workSpaceId,folderId,neo4jQuery,header);
   }


    /**
     * add UserGroup
     */

    createFolderGroup(createGroupDto: CreateGroupDto,workSpaceId:string,folderId:string, header: any){
        return this.userWorkSpaceFolderRepository.createFolderGroup(createGroupDto,workSpaceId,folderId,header);

   }


    /**
   * delete a userGroup
   */

    removeGroupById(groupId: any, workSpaceId:string, folderId:string, header: any) {
      return this.userWorkSpaceFolderRepository.removeGroupById(groupId,workSpaceId,folderId,header);
    }

    /**
     * update a userGroup
     */

    updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any){
        return this.userWorkSpaceFolderRepository.updateGroupById(groupId,groupDto,header);
    }

    /**
     * add user to userGroup
     */

    addUserToFolderGroup( groupId: string, folderId:string,workSpaceId:string, userArray:UserIdDto,header:any){
      return this.userWorkSpaceFolderRepository.addUserToFolderGroup(groupId, folderId,workSpaceId, userArray,header);
    }

      /**
     * add roles to Group
     */

     addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any) {
      return this.userWorkSpaceFolderRepository.addRolesToGroup(groupId, rolesForGroupDto, header);
    }

   /**
     * update roles a Group
     */

  //  async updateRolesAGroup(groupId: string, rolesForGroupDto: UpdateGroupDto, header: any){
  //   return this.updateRolesAGroup(groupId,rolesForGroupDto,header);
  //   }

    /**
     * delete users from folder
     */

   async removeUsersFromFolder(folderId:string,workSpaceId:string, userArray:UserIdDto,header:any){
    return this.userWorkSpaceFolderRepository.removeUsersFromFolder(folderId,workSpaceId,userArray,header);
    }

    /**
       * delete users from folder
       */

    async addUsersToFolder(folderId:string,workSpaceId:string,userArray:UserIdDto,header: any){
      return this.userWorkSpaceFolderRepository.addUsersToFolder(folderId,workSpaceId,userArray,header);
    }

    /**
    * remove users from folder group
    */

    async removeUsersFromFolderGroup(groupId:string,folderId: string, workSpaceId: string, userArray: UserIdDto, header: any){
        return this.userWorkSpaceFolderRepository.removeUsersFromFolderGroup(groupId,folderId,workSpaceId,userArray,header);
    }

    /**
    * get users from folder group
    */

    async getUsersOfFolderGroup(workSpaceId:string,folderId:string,groupId:string,header){
      return this.userWorkSpaceFolderRepository.getUsersOfFolderGroup(workSpaceId,folderId,groupId,header);
    }
}

