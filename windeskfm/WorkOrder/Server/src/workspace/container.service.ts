import { ContainerInterface } from '../common/interface/workorder.interface';

/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { Document } from './entities/document.entity';
import {
  AddGroupToContainerDto,
  AddUserToContainerGroupDto,
  ContainerType,
  DeleteUserToContainerGroupDto,
  UpdateGroupToContainerDto,
} from './dto/all-workspace-user.dtos';
import { NOT_UPLOADED_SUCCESFULLY, WRONG_FILE_TYPE } from './exceptions/configService.exceptions';
import { assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { CreateDocumentToContainerDto } from './dto/container.dto';

/**
 * WorkSpace Service
 */
@Injectable()
export class ContainerService {
  /**
   * Get workSpaceRepository instance from BaseInterfaceRepository
   * @param {WorkOrderInterface} WorkOrderInterface
   */
  constructor(
    @Inject(RepositoryEnums.CONTAINER)
    private readonly containerRepository: ContainerInterface,
  ) {}

  async addGroupToContainer(data: AddGroupToContainerDto, header) {
    return await this.containerRepository.addGroupToContainer(data, header);
  }

  async updateWorkSpaceGroupName(data: UpdateGroupToContainerDto) {
    return await this.containerRepository.updateWorkSpaceGroupName(data);
  }

  async addUsersToContainerGroup(data: AddUserToContainerGroupDto, header) {
    return await this.containerRepository.addUsersToContainerGroup(data, header);
  }

  async addDocumentToContainer(
    createDocumenttoContainerDto: CreateDocumentToContainerDto,
    file: Express.Multer.File,
    headers,
  ) {
    try {
      const languageNode = await this.containerRepository.addDocumentToContainer(
        createDocumenttoContainerDto,
        file,
        headers,
      );

      return languageNode.languageFiles;
    } catch (error) {
      console.log(error);

      throw error;
    }
  }
  async deleteUsersFromGroup(data: DeleteUserToContainerGroupDto, header) {
    return this.containerRepository.deleteUsersFromGroup(data, header);
  }

  async deleteContainerGroup(containerType: ContainerType, groupId: string, containerId: string, header) {
    return this.containerRepository.deleteContainerGroup(containerType, groupId, containerId, header);
  }
}
