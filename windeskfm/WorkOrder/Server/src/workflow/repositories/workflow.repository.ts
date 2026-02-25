import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  FacilityStructureNotFountException,
  WorkspaceNotFoundOrHasNoRelationWithWorkFlowException,
} from '../../common/notFoundExceptions/not.found.exception';
import { WorkFlow } from '../entities/workflow.entity';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { TaskTypeEnum } from '../dto/create.workflow.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  node_not_found,
  node_not_foundV2,
  workspace_not_found_or_has_no_relation_with_workflow,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';

import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { WorkFlowInterface } from 'src/common/interface/workflow.interface';
import { CustomTreeError, CustomWorkOrderError } from 'src/common/const/custom.error.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { ApproverDto, ApproveTypeEnum, CreateStateDto, LabelTypeEnum } from '../dto/create.state.dto';
import { State } from '../entities/state.entity';
import { Node_Not_Found, Node_Not_FoundV2 } from 'src/common/const/custom.classification.error';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { UpdateStateDto } from '../dto/updatestate.dto';
import { UsersOfWorkspaceRelationName } from 'src/common/const/user.and.usergroup.enum';
import { CreateWorkFlowInput } from 'src/graphql/gql-types';
import { WorkFlowModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';
import { WorkFlowModelClass } from '../model/workflow.model';
import { isCancel } from 'axios';
import { convertDbUTCLocalDateTimeToDatetimeForATimeZone, getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { h, s } from '@breejs/later';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { isNullOrUndefined } from 'util';

// Add interface to define state type
interface StateGroup {
  id: number;
  stateGroups: Map<number, any>;
}

@Injectable()
export class WorkFlowRepository extends WorkFlowModelClass implements WorkFlowInterface<WorkFlow> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    private readonly searchStringRepository: SearchStringRepository,
    private readonly configService: ConfigService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async findWorkFlowsNodeByWsId(workSpaceId: String, realm) {
    try {
      const rootWorkSpacesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORK_SPACES], {
        isDeleted: false,
        isCanceled: false,
        realm,
      });

      if (!rootWorkSpacesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const workSpaceNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        rootWorkSpacesNode[0].get('n').identity.low,
        rootWorkSpacesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false, realm },
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!workSpaceNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      console.log('workspaceNode', workSpaceNode[0].get('children'));

      const workFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        workSpaceNode[0].get('children').identity.low,
        workSpaceNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!workFlowsNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      return workFlowsNode;
    } catch (error) {
      throw error;
    }
  }
  async findRealmWorkFlowsNode(realm) {
    const realmRootWorkFlowsNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
      realm,
      isDeleted: false,
      isCanceled: false,
    });

    if (!realmRootWorkFlowsNode.length) {
      throw new HttpException(wrong_parent_error({}), 400);
    }
    const realmWorkFlowNode = await this.neo4jService.findChildrensByIdAndFilters(
      realmRootWorkFlowsNode[0].get('n').identity.low,
      realmRootWorkFlowsNode[0].get('n').labels,
      { isDeleted: false, isCanceled: false },
      [Neo4jLabelEnum.WORKFLOW],
      { isDeleted: false, isCanceled: false },
      RelationName.PARENT_OF,
      { isDeleted: false, isCanceled: false },
      1,
    );
    if (!realmWorkFlowNode.length) {
      throw new HttpException(wrong_parent_error({}), 400);
    }
    return realmWorkFlowNode;
  }
  async findStateNextApprovers(id: any, nextStateId: any, header: any) {
    try {
      let { language, realm } = header;

      const stateNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (!stateNode.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      const nextStateNode = await this.neo4jService.getParentByIdAndFilters(
        +nextStateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      console.log('nextStateNode.......', nextStateNode.get('children').identity.low);

      if (!nextStateNode.length) {
        throw new HttpException(node_not_found({}), 400);
      }
      console.log(stateNode.get('children'));
      stateNode.get('children').properties['id'] = stateNode.get('children').identity.low;

      let approverFirstNode = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode.get('children').identity.low,
        stateNode.get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_APPROVE_BY,
        {
          isDeleted: false,
          isCanceled: false,
          nextStateId: nextStateNode.get('children').identity.low,
          stateId: stateNode.get('children').identity.low,
        },
        1,
      );
      console.log('approverFirstNode', approverFirstNode);

      let approverNodes = [];
      console.log(approverFirstNode?.length);
      console.log('relation', approverFirstNode[0]?.get('relation')[0].properties.approveType);

      if (
        approverFirstNode?.length &&
        approverFirstNode[0]?.get('relation')[0]?.properties?.approveType === ApproveTypeEnum.SERIAL
      ) {
        console.log('here');

        let approverOtherNodes = await this.neo4jService.findChildrensByIdAndFilters(
          approverFirstNode[0].get('children').identity.low,
          approverFirstNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_NEXT_APPROVER,
          {
            isDeleted: false,
            isCanceled: false,
            stateId: stateNode.get('children').identity.low,
            nextStateId: nextStateNode.get('children').identity.low,
          },
          '',
        );

        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = approverFirstNode?.get('relation')[0]?.properties?.approveType;
            console.log('type', approverFirstNode?.get('relation')[0].properties.approveType);
            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              approveType: approverFirstNode?.get('relation')[0]?.properties?.approveType,
              name: approverFirstNode.get('children').properties.name,
              type,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        console.log('approverFirstNode', approverNodesArr);

        approverOtherNodes.forEach(async (approverOtherNode) => {
          let type = stateNode.get('children').properties.approveType;
          console.log('approverOtherNode', approverOtherNode);

          const node = {
            signIsRequired: approverOtherNode.get('relation')[0].properties.signIsRequired,
            id: approverOtherNode.get('children').identity.low,
            name: approverOtherNode.get('children').properties.name,
            firstApprover: false,
            approveType: approverFirstNode[0]?.get('relation')[0]?.properties?.approveType,
            type,
            referenceId: approverOtherNode.get('children').properties.referenceId,
          };
          approverNodesArr.push(node);
        });
        console.log('approverNodesArr', approverNodesArr);

        approverNodes = approverNodesArr;
      } else {
        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = approverFirstNode?.get('relation')[0]?.properties?.approveType;
            console.log('relation', approverFirstNode.get('relation')[0].properties.signIsRequired);

            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              approveType: approverFirstNode?.get('relation')[0]?.properties?.approveType,
              type,
              name: approverFirstNode.get('children').properties.name,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        approverNodes = approverNodesArr;
      }
      let allowedRejectStateArr = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode.get('children').identity.low,
        stateNode.get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_ALLOWED_REJECT_STATE,
        { isDeleted: false, isCanceled: false, nextStateId: nextStateNode.get('children').identity.low },
        1,
      );
      allowedRejectStateArr = await Promise.all(
        allowedRejectStateArr.map(async (allowrdRejectState) => {
          const getParent = await this.neo4jService.getParentByIdAndFilters(
            allowrdRejectState.get('children').identity.low,
            ['State'],
            {},
            [],
            { canDelete: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          allowrdRejectState.get('children').properties.id = allowrdRejectState.get('children').identity.low;
          allowrdRejectState.get('children').properties.mainStateId = getParent['_fields'][0].identity.low;

          return allowrdRejectState.get('children').properties;
        }),
      );
      const resut = { ...stateNode.get('children').properties, approverNodes, allowedRejectStateArr };
      return resut;
    } catch (error) {
      console.log(error);

      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //checked for localdatetime
  async addApproverForNextStates(addApproverDto: ApproverDto, header: any) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, language } = header;
      const { allowedRejectStatesArr, approveType, approveObjectArray, stateId, nextStateId, workFlowId, workSpaceId } =
        addApproverDto;
      // const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);

      let stateNode = await this.findOneNodeById(stateId, header);
      const currentAllowedRejectStateArr = stateNode.allowedRejectStateArr.map((allowedRejectState) => {
        return allowedRejectState.id.toString();
      });
      const nextStateNode = await this.findOneNodeById(nextStateId, header);

      const states = await this.findOneWorkspaceWorkFlowStates(workSpaceId, workFlowId, 'all', header);

      if (approveObjectArray?.length) {
        let aprroverGroupsDtoArr = [];
        approveObjectArray.forEach((approveObject) => {
          aprroverGroupsDtoArr.push(approveObject.groupId);
        });
        let workSpaceGroups = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER_GROUP,
          { isDeleted: false, isCanceled: false },
          1,
        );

        workSpaceGroups = workSpaceGroups.map((group) => {
          return {
            referenceId: group.get('children').properties.referenceId,
            realNodeId: group.get('children').identity.low.toString(),
          };
        });

        let approverGroupsDtoArrWithRealNodeId = [];
        for (let index = 0; index < aprroverGroupsDtoArr.length; index++) {
          let isGroupExist = workSpaceGroups.find((group) => {
            console.log('group', group);

            if (group.referenceId === aprroverGroupsDtoArr[index]) {
              return group.referenceId;
            }
          });

          if (!isGroupExist) {
            throw new HttpException(node_not_foundV2({ id: aprroverGroupsDtoArr[index] }), 400);
          }
          console.log('isGroupExist', isGroupExist);
          isGroupExist = { ...isGroupExist, signIsRequired: approveObjectArray[index].signIsRequired };
          approverGroupsDtoArrWithRealNodeId.push(isGroupExist);
        }
        let approverFirstNode = await this.neo4jService.findChildrensByIdAndFilters(
          stateNode.id,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_APPROVE_BY,
          { isDeleted: false, isCanceled: false, stateId: stateNode.id, nextStateId: nextStateNode.id },
          1,
        );
        let approverNodes = [];
        if (approverFirstNode?.length && stateNode?.approverNodes[0]?.approveType === ApproveTypeEnum.SERIAL) {
          console.log('seri ve first node');

          let approverOtherNodes = await this.neo4jService.findChildrensByIdAndFilters(
            approverFirstNode[0].get('children').identity.low,
            approverFirstNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_NEXT_APPROVER,
            { isDeleted: false, isCanceled: false, stateId: stateNode.id, nextStateId: nextStateNode.id },
            '',
          );

          for (let index = 0; index < approverOtherNodes.length; index++) {
            if (index === 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                approverFirstNode[0].get('children').identity.low,
                approverFirstNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                +approverOtherNodes[index].get('children').identity.low,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_NEXT_APPROVER,
                {
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.id,
                  nextStateId: nextStateNode.id,
                },
                { isDeleted: true, isCanceled: false },
                RelationDirection.RIGHT,
              );
            } else {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +approverOtherNodes[index - 1].get('children').identity.low,
                approverOtherNodes[index - 1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                +approverOtherNodes[index].get('children').identity.low,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_NEXT_APPROVER,
                {
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.identity.low,
                  nextStateId: nextStateNode.id,
                },
                { isDeleted: true, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          }
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +approverFirstNode[0].get('children').identity.low,
            [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_APPROVE_BY,
            {
              isDeleted: false,
              isCanceled: false,
              stateId: stateNode.id,
              nextStateId: nextStateNode.id,
            },
            { isDeleted: true, isCanceled: false },
            RelationDirection.RIGHT,
          );
        } else {
          for (let index = 0; index < approverFirstNode.length; index++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +approverFirstNode[index].get('children').identity.low,
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              {
                isDeleted: false,
                isCanceled: false,
                stateId: stateNode.id,
                nextStateId: nextStateNode.id,
              },
              { isDeleted: true, isCanceled: false },
              RelationDirection.RIGHT,
            );
          }
        }

        if (addApproverDto.approveType === ApproveTypeEnum.SERIAL) {
          for (let index = 0; index < approverGroupsDtoArrWithRealNodeId.length; index++) {
            if (index === 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                stateNode.id,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                +approverGroupsDtoArrWithRealNodeId[index].realNodeId,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                {
                  nextStateId: nextStateNode.id,
                  approveType,
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.id,
                  signIsRequired: approverGroupsDtoArrWithRealNodeId[index].signIsRequired,
                },
                RelationDirection.RIGHT,
              );
            } else {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                +approverGroupsDtoArrWithRealNodeId[index - 1].realNodeId,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                +approverGroupsDtoArrWithRealNodeId[index].realNodeId,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_NEXT_APPROVER,
                {
                  nextStateId: nextStateNode.id,
                  approveType,
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.id,
                  signIsRequired: approverGroupsDtoArrWithRealNodeId[index].signIsRequired,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        } else {
          for (let index = 0; index < approverGroupsDtoArrWithRealNodeId.length; index++) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +approverGroupsDtoArrWithRealNodeId[index].realNodeId,
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              {
                nextStateId: nextStateNode.id,
                approveType,
                isDeleted: false,
                isCanceled: false,
                stateId: stateNode.id,
                signIsRequired: approverGroupsDtoArrWithRealNodeId[index].signIsRequired,
              },
              RelationDirection.RIGHT,
            );
          }
        }
      } else {
        let approverFirstNode = await this.neo4jService.findChildrensByIdAndFilters(
          stateNode.id,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_APPROVE_BY,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (approverFirstNode?.length && stateNode?.approverNodes[0]?.approveType === ApproveTypeEnum.SERIAL) {
          let approverOtherNodes = await this.neo4jService.findChildrensByIdAndFilters(
            approverFirstNode[0].get('children').identity.low,
            approverFirstNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_NEXT_APPROVER,
            { isDeleted: false, isCanceled: false, stateId: stateNode.id, nextStateId: nextStateNode.id, approveType },
            '',
          );

          for (let index = 0; index < approverOtherNodes.length; index++) {
            if (index === 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                approverFirstNode[0].get('children').identity.low,
                approverFirstNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                +approverOtherNodes[index].get('children').identity.low,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_NEXT_APPROVER,
                {
                  nextStateId: nextStateNode.id,
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.id,
                },
                { isDeleted: true, isCanceled: false },
                RelationDirection.RIGHT,
              );
            } else {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +approverOtherNodes[index - 1].get('children').identity.low,
                approverOtherNodes[index - 1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                +approverOtherNodes[index].get('children').identity.low,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_NEXT_APPROVER,
                {
                  nextStateId: nextStateNode.id,
                  isDeleted: false,
                  isCanceled: false,
                  stateId: stateNode.id,
                },
                { isDeleted: true, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          }
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +approverFirstNode[0].get('children').identity.low,
            [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_APPROVE_BY,
            {
              nextStateId: nextStateNode.id,
              isDeleted: false,
              isCanceled: false,
              stateId: stateNode.id,
            },
            { isDeleted: true, isCanceled: false },
            RelationDirection.RIGHT,
          );
        } else {
          for (let index = 0; index < approverFirstNode.length; index++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +approverFirstNode[index].get('children').identity.low,
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              {
                nextStateId: nextStateNode.id,
                isDeleted: false,
                isCanceled: false,
                stateId: stateNode.id,
              },
              { isDeleted: true, isCanceled: false },
              RelationDirection.RIGHT,
            );
          }
        }
      }

      if (allowedRejectStatesArr?.length) {
        if (!approveObjectArray?.length) {
          throw new HttpException('approver must be added', 400);
        }
        let incomingRejectStatesFromRequest = addApproverDto.allowedRejectStatesArr.map((item) => {
          if (item.stateId) {
            return item.stateId;
          }
        });

        incomingRejectStatesFromRequest = [...new Set(incomingRejectStatesFromRequest)];

        for (let index = 0; index < incomingRejectStatesFromRequest.length; index++) {
          const isStateExist = states['states'].find((state) => {
            if (state.id == incomingRejectStatesFromRequest[index]) {
              return state;
            }
          });
          if (!isStateExist) {
            throw new HttpException(node_not_foundV2({ id: incomingRejectStatesFromRequest[index] }), 400);
          }
        }

        console.log(
          'incomingRejectStatesFromRequest---------------------------------',
          incomingRejectStatesFromRequest,
        );

        console.log('currentAllowedRejectStateArr---------------------------------', currentAllowedRejectStateArr);
        for (let index = 0; index < currentAllowedRejectStateArr.length; index++) {
          if (!incomingRejectStatesFromRequest.includes(currentAllowedRejectStateArr[index])) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +currentAllowedRejectStateArr[index],
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ALLOWED_REJECT_STATE,
              { isDeleted: false, isCanceled: false, nextStateId: nextStateNode.id },
              { isDeleted: true, isCanceled: false },
            );
          }
        }

        for (let index = 0; index < incomingRejectStatesFromRequest.length; index++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +incomingRejectStatesFromRequest[index],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_ALLOWED_REJECT_STATE,
            { isDeleted: false, isCanceled: false, nextStateId: nextStateNode.id },
          );
        }
      } else {
        for (let index = 0; index < currentAllowedRejectStateArr.length; index++) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +currentAllowedRejectStateArr[index],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_ALLOWED_REJECT_STATE,
            { isDeleted: false, isCanceled: false, nextStateId: nextStateNode.id },
            { isDeleted: true, isCanceled: false },
          );
        }
      }

      stateNode = await this.findOneNodeById(stateId, header);

      return stateNode;
    } catch (error) {
      console.log(error);

      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async deleteOneWorkspaceWorkFlowState(workSpaceId: any, workFlowId: any, stateId: any, header: any) {
    try {
      const stateNode = await this.findOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);

      const getChild = await this.neo4jService.findChildrensByIdAndFilters(
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        RelationName.WORKFLOW_IS,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (getChild.length && getChild.length > 0) {
        throw new HttpException('cannot delete processed node', 400);
      }

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        stateNode.id,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: true, isCanceled: false, isActive: false },
      );

      return updatedNode;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async deleteOneWorkspaceWorkFlow(workSpaceId: any, workFlowId: any, header: any) {
    try {
      const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);

      console.log(workFlowNode);

      const getChild = await this.neo4jService.findChildrensByIdAndFilters(
        workFlowNode.id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        RelationName.WORKFLOW_IS,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (getChild.length && getChild.length > 0) {
        throw new HttpException('cannot delete processed node', 400);
      }

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: true, isCanceled: false, isActive: false },
      );

      return updatedNode;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async updateOneWorkspaceWorkFlowState(
    workSpaceId: any,
    workFlowId: any,
    stateId: any,
    updateStateDto: UpdateStateDto,
    header: any,
  ) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      const { assigneeObjectArray, allowedNextStatesArr, isDMN, isSubSlaTimeExtentionState, isAutoAssign, hasAutoNote, isRequestTypeEditable, canceledState,
         code:defaultRootCauseCode, isAllowRelatedIssueCreation, isExcluded, stateColor, isRelatedIssueTargetState, isIdentityCardState, isAnnex22State } = updateStateDto;
      const getChild = await this.neo4jService.findChildrensByIdAndFilters(
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        RelationName.WORKFLOW_IS,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (getChild.length && getChild.length > 0) {
        throw new HttpException('cannot update processed node', 400);
      }

      const stateNode = await this.findOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);
      const currentNextStateArr = stateNode.nextStateArr.map((nextState) => {
        return nextState.id.toString();
      });

      const states = await this.findOneWorkspaceWorkFlowStates(workSpaceId, workFlowId, 'all', header);
      console.log('stateNode', stateNode);

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDMN },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isSubSlaTimeExtentionState },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isAutoAssign },
      );

       await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isExcluded },
      );
      
       await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { stateColor },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isRelatedIssueTargetState },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { hasAutoNote },
      );
      

       await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isRequestTypeEditable },
      );

       await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isIdentityCardState },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isAnnex22State },
      );

      await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isAllowRelatedIssueCreation },
      );

        await this.neo4jService.updateByIdAndFilter(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { canceledState },
      );

      if (allowedNextStatesArr?.length) {
        if (updateStateDto.isFinalState) {
          for (let index = 0; index < currentNextStateArr.length; index++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +currentNextStateArr[index],
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.NEXT_STATE,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          }
          throw new HttpException('Son statelere next state eklenemez', 400);
        }
        let incomingStatesFromRequest = updateStateDto.allowedNextStatesArr.map((item) => {
          if (item.stateId) {
            return item.stateId;
          }
        });

        incomingStatesFromRequest = [...new Set(incomingStatesFromRequest)];

        for (let index = 0; index < incomingStatesFromRequest.length; index++) {
          const isStateExist = states['states'].find((state) => {
            if (state.id == incomingStatesFromRequest[index]) {
              return state;
            }
          });
          if (!isStateExist) {
            throw new HttpException(node_not_foundV2({ id: incomingStatesFromRequest[index] }), 400);
          }
        }

        for (let index = 0; index < currentNextStateArr.length; index++) {
          if (!incomingStatesFromRequest.includes(currentNextStateArr[index])) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +currentNextStateArr[index],
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.NEXT_STATE,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          }
        }

        for (let index = 0; index < incomingStatesFromRequest.length; index++) {
          if (!currentNextStateArr.includes(incomingStatesFromRequest[index])) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +incomingStatesFromRequest[index],
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.NEXT_STATE,
              { isDeleted: false, isCanceled: false },
            );
          }
        }
      } else {
        for (let index = 0; index < currentNextStateArr.length; index++) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +currentNextStateArr[index],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.NEXT_STATE,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false },
          );
        }
      }

      if (assigneeObjectArray?.length) {
        let assigneeUserDtoArr = [];
        let assigneeGroupsDtoArr = [];
        assigneeObjectArray.forEach((assigneObject) => {
          if (assigneObject.label === LabelTypeEnum.GROUP) {
            assigneeGroupsDtoArr.push(assigneObject.id);
          } else {
            assigneeUserDtoArr.push(assigneObject.id);
          }
        });
        assigneeUserDtoArr = [...new Set(assigneeUserDtoArr)];
        assigneeGroupsDtoArr = [...new Set(assigneeGroupsDtoArr)];

        let workSpaceUsers = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          1,
        );
        workSpaceUsers = workSpaceUsers.map((user) => {
          return {
            referenceId: user.get('children').properties.referenceId,
            realNodeId: user.get('children').identity.low.toString(),
          };
        });
        let assigneeUserDtoArrWithRealNodeId = [];
        for (let index = 0; index < assigneeUserDtoArr.length; index++) {
          const isUserExist = workSpaceUsers.find((user) => {
            if (user.referenceId == assigneeUserDtoArr[index]) {
              return user;
            }
          });

          if (!isUserExist) {
            throw new HttpException(node_not_foundV2({ id: assigneeUserDtoArr[index] }), 400);
          }

          assigneeUserDtoArrWithRealNodeId.push(isUserExist);
        }

        let workSpaceGroups = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER_GROUP,
          { isDeleted: false, isCanceled: false },
          1,
        );

        workSpaceGroups = workSpaceGroups.map((group) => {
          return {
            referenceId: group.get('children').properties.referenceId,
            realNodeId: group.get('children').identity.low.toString(),
          };
        });
        console.log('assigneeGroupsDtoArr', assigneeGroupsDtoArr);

        let assigneeGroupsDtoArrWithRealNodeId = [];
        for (let index = 0; index < assigneeGroupsDtoArr.length; index++) {
          const isGroupExist = workSpaceGroups.find((group) => {
            if (group.referenceId == assigneeGroupsDtoArr[index]) {
              return group.referenceId;
            }
          });

          if (!isGroupExist) {
            throw new HttpException(node_not_foundV2({ id: assigneeGroupsDtoArr[index] }), 400);
          }
          assigneeGroupsDtoArrWithRealNodeId.push(isGroupExist);
        }

        let currentAssigneeUsers = stateNode.assigneNodeArr?.filter((assignedNode) => {
          return (assignedNode.type = LabelTypeEnum.USER);
        });
        let currentAssignedUsersWithId = currentAssigneeUsers.map((currentUser) => {
          return currentUser.referenceId;
        });
        for (let index = 0; index < currentAssigneeUsers.length; index++) {
          if (!assigneeUserDtoArr.includes(currentAssigneeUsers[index].referenceId)) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +currentAssigneeUsers[index].id,
              [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          }
        }

        for (let index = 0; index < assigneeUserDtoArrWithRealNodeId.length; index++) {
          if (!currentAssignedUsersWithId.includes(assigneeUserDtoArrWithRealNodeId[index].referenceId)) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +assigneeUserDtoArrWithRealNodeId[index].realNodeId,
              [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
            );
          }
        }
        let currentAssigneeGroups = stateNode.assigneNodeArr?.filter((assignedNode) => {
          return (assignedNode.type = LabelTypeEnum.GROUP);
        });
        let currentAssignedGroupsWithId = currentAssigneeGroups.map((currentGroup) => {
          return currentGroup.referenceId;
        });

        for (let index = 0; index < currentAssigneeGroups.length; index++) {
          if (!assigneeGroupsDtoArr.includes(currentAssigneeGroups[index].referenceId)) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +currentAssigneeGroups[index].id,
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          }
        }
        console.log('assigneeGroupsDtoArrWithRealNodeId', assigneeGroupsDtoArrWithRealNodeId);
        console.log('currentAssignedGroupsWithId', currentAssignedGroupsWithId);

        for (let index = 0; index < assigneeGroupsDtoArrWithRealNodeId.length; index++) {
          if (!currentAssignedGroupsWithId.includes(assigneeGroupsDtoArrWithRealNodeId[index].referenceId)) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              stateNode.id,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              +assigneeGroupsDtoArrWithRealNodeId[index].realNodeId,
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
            );
          }
        }
      } else {
        let currentAssigneeGroups = stateNode.assigneNodeArr?.filter((assignedNode) => {
          return (assignedNode.type = LabelTypeEnum.GROUP);
        });

        for (let index = 0; index < currentAssigneeGroups.length; index++) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            stateNode.id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +currentAssigneeGroups[index].id,
            [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false },
          );
        }
      }

      delete updateStateDto.allowedNextStatesArr;
      delete updateStateDto.assigneeObjectArray;
     
      const inputStateDefaultValue =  updateStateDto?.isDefault; 
       const inputStateCanceledValue =  updateStateDto?.canceledState;

      delete updateStateDto?.isDefault
      delete updateStateDto?.canceledState;
      
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        stateNode.id,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        updateStateDto,
      );

      /////////////////// default state ile bağlama //////////////////////////////////////////////////////////////////////////////////////////////

     const defaultState =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfMainStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false},
            }) {
                edges {
                  node {


                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        isDefault: true
                      }
                    })
                      
                    
                    {


                      edges {
                        node {
                          id
                          isDefault
                          name
                          referenceId
                        }
                      }



                    }
                  }
                 }  
                }
        }
        
          `
        });


        let currentDefaultState;
        defaultState?.[0]?.parentOfMainStatesConnection?.edges?.map((mainState) => {
            mainState?.node?.parentOfStatesConnection?.edges?.map((state) => {
              currentDefaultState = state?.node?.id;
            })
        }); 
        if (currentDefaultState) {  //Hali hazırda bir default state var
            if (currentDefaultState == stateNode?.id) { //güncellenen hali hazırdaki default state 
              if (!inputStateDefaultValue) { // güncellenen state'in gelen default bilgisi false
                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                      isDeleted: false,
                      isCanceled: false,
                      //isDefault: false
                  },
                  update: {
             
                    nextStateStates: [{
                      where: {
                        node: {
                           id: stateNode?.id,
                           isCanceled: false,
                           isDeleted: false
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false
                        }
                      },
                      update: {
                        edge: {
                          isDeleted: true
                        },
                        node: {isDefault: false}
                      } 
                    }] 
                  }
                });
              }
         else { // güncellenen state'in gelen default bilgisi true
               
            //default state e tüm statelerin next state ilişkisi kontrol edilir yoksa bağlanır
              
          const nextStates =  await this.workSpaceWorkflowModel.find({
              where: {
                id: +workFlowId,
                isCanceled: false,
                isDeleted: false

              },
              selectionSet:`
                            {
                  parentOfMainStatesConnection(
                    where: {
                      edge: { isDeleted: false, isCanceled: false }
                      node: { isDeleted: false, isCanceled: false }
                    }
                  ) {
                    edges {
                      node {
                        parentOfStatesConnection(
                          where: {
                            edge: { isDeleted: false, isCanceled: false }
                            node: { isDeleted: false, isCanceled: false, isFinalState: false, isSubSlaTimeExtentionState: false  }
                          }
                        ) {
                          edges {
                            node {
                              id
                              isDefault
                              name
                              referenceId

                              nextStateStatesConnection(
                                where: {
                                  edge: { isDeleted: false, isCanceled: false }
                                  node: {
                                    isDeleted: false
                                    isCanceled: false
                                    isDefault: true
                                  }
                                }
                              ) {
                                edges {
                                  node {id}
                       
                                }
                              }
                              
                            }
                          }
                        }
                      }
                    }
                  }
                }
          
            `
          });
          for (let i in nextStates?.[0]?.parentOfMainStatesConnection?.edges) {
            const nextState = nextStates?.[0]?.parentOfMainStatesConnection?.edges[i]?.node?.parentOfStatesConnection?.edges;
            for (let j in nextState) {
              if (nextState[j]?.node?.nextStateStatesConnection?.edges?.length == 0) {
              
                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    id: nextState[j]?.node?.id,
                    isCanceled: false,
                    isDeleted: false,
                  },
                 
                  connect: {
                    nextStateStates: [{
                      where: {
                        node: {
                          id:  stateNode?.id,
                          isCanceled: false,
                          isDeleted: false,
                        },
              
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      overwrite:false
                    }]
    
                  }
                });

              }
            }
          }
         }
        }
        else  { //güncellenen, hali-hazırdaki default state değil
             
              if (inputStateDefaultValue) { //güncellenen state'in gelen default bilgisi true
                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    isDeleted: false,
                    isCanceled: false,
                    //isDefault: false,
                    mainStatesParentOfConnection_SOME: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        workFlowsParentOfConnection_SOME:{
                          edge: {
                            isDeleted: false,
                            isCanceled: false
                          },
                          node: {
                            isDeleted: false,
                            isCanceled: false,
                            id: +workFlowId
                          }
                        }
                      }
                    }
                  },
                  update: {
                    nextStateStates: [{
                      where: {
                        node: {
                          id: currentDefaultState,
                          isCanceled: false,
                          isDeleted: false
                          
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false
                        }
                      },
                      update: {
                        edge: {
                          isDeleted: true
                        },
                        node: {isDefault: false}
                      } 
                    }] 
                  }
                });
                
              await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    isDeleted: false,
                    isCanceled: false,
                    isFinalState: false,
                    isSubSlaTimeExtentionState: false ,
                    //isDefault: false,
                    //NOT: {id: stateNode?.id},
                    mainStatesParentOfConnection_SOME: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        workFlowsParentOfConnection_SOME:{
                          edge: {
                            isDeleted: false,
                            isCanceled: false
                          },
                          node: {
                            isDeleted: false,
                            isCanceled: false,
                            id: +workFlowId
                          }
                        }
                      }
                    }
                  },
                connect: {
                    nextStateStates: [{
                      where: {
                        node: {
                          id:  stateNode?.id,
                          isCanceled: false,
                          isDeleted: false,
                        },
              
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      overwrite:false
                    }]
                  },

                });

                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    id:stateNode?.id,
                    isCanceled: false,
                    isDeleted: false,
                    isDefault: false
                  },
                  update: {
                    isDefault: true
                  }
                });

              }
              else { //güncellenen state'in gelen default bilgisi false
                
                //işlem yok


              
              }
            }
            
    
        }
        else {  //Hali hazırda bir default state yok
             if (inputStateDefaultValue) { //güncellenen state'in gelen default bilgisi true
                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    isDeleted: false,
                    isCanceled: false,
                    isFinalState: false,
                    isSubSlaTimeExtentionState: false ,
                    // isDefault: false,
                    // NOT: {id: stateNode.id},
                    mainStatesParentOfConnection_SOME: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        workFlowsParentOfConnection_SOME:{
                          edge: {
                            isDeleted: false,
                            isCanceled: false
                          },
                          node: {
                            isDeleted: false,
                            isCanceled: false,
                            id: +workFlowId
                          }
                        }
                      }
                    }
                  },
                  
                  connect: {
                    nextStateStates: [{
                      where: {
                        node: {
                          id:  stateNode.id,
                          isCanceled: false,
                          isDeleted: false,
                        },
              
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      overwrite:false
                    }]
                  },

                });

                await this.workSpaceWorkFlowStateModel.update({
                  where: {
                    id:stateNode.id,
                    isCanceled: false,
                    isDeleted: false,
                    isDefault: false
                  },
                  update: {
                    isDefault: true
                  }
                });

              }
              else { //güncellenen state'in gelen default bilgisi false
                  //işlem yok
                }
        }

     /////////////////// default state ile bağlama sonu//////////////////////////////////////////////////////////////////////////////////////////



     /////////////////// canceled state ile bağlama //////////////////////////////////////////////////////////////////////////////////////////////
 
     const canceledState1 =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfCancelledStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false},
            }) {
                edges {
                  node {
                    id
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        canceledState: true
                      }
                    }) {
                      edges {
                        node {
                          id
                          canceledState
                          name
                          referenceId
                        }
                      }
                    }
                  }
                 }  
                }
            }
           
          `
        });
        let currentCanceledState;
        
        canceledState1?.[0]?.parentOfCancelledStatesConnection?.edges?.map((mainState) => {
            mainState?.node?.parentOfStatesConnection?.edges?.map((state) => {
              if ( state?.node?.id) {
                currentCanceledState = state?.node?.id;
              }
              
            })
        }); 
        if (currentCanceledState) {  //Hali hazırda bir canceled state var
     
            if (!inputStateCanceledValue) { // yeni state canceled değil
            
            }
            else {   //Hali hazırda bir canceled state var ama yeni yaratılan da canceled  (bu durumda eski iptal, yeni canceled yapılacak)

              // await this.workSpaceWorkFlowStateModel.update({
              //   where: {
              //     isDeleted: false,
              //     isCanceled: false,
              //     canceledState: true,
              //     id: +currentCanceledState
              //   },
              //   update: {
              //     canceledState: false
              //   }
              // });

              await this.workSpaceWorkFlowCancelledStatesModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  id: +canceledState1?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.id
                },
                update: {
                  parentOfStates: [{
                    where: {
                      edge: {isDeleted: false, isCanceled: false},
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        canceledState: true
                      }
                    },
                    update: {
                      node: {canceledState: false},
                    }

                  }]
                }  
                
              
              })

               await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  canceledState: false,
                  id: stateNode?.id
                },
                update: {
                  canceledState: true
                }
              });

          }
        }
        else  {  //Hali hazırda bir canceled state yok
            if (inputStateCanceledValue) { //Hali hazırda bir canceled state yok, yeni yaratılan canceled state
               
               await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  canceledState: false,
                  id: stateNode?.id
                },
                update: {
                  canceledState: true
                }
              });
            }
          else {   //Hali hazırda bir canceled state yok ama yeni yaratılan da canceled değil  (bu durumda işlem yok)
              //işlem yok (bir uyarı verilebilir, hiç canceled state yok diye
        }
      }
     /////////////////// canceled state ile bağlama sonu//////////////////////////////////////////////////////////////////////////////////






     //////////////////////////////////  default root cause update /////////////////////////
      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
          
      // const stateInfo =  await this.workSpaceWorkflowModel.find({
      //     where: {
      //       id: +workFlowId,
      //       isCanceled: false,
      //       isDeleted: false,
      //     },
      //     selectionSet:`
      //     {
      //       parentOfDoneStatesConnection(where: {
      //         edge: {
      //           isDeleted: false,
      //           isCanceled: false},
      //         node: {
      //           isDeleted: false,
      //           isCanceled: false, 
      //           },
      //       }) {
      //           edges {
      //             node {
      //               parentOfStatesConnection(where: {
      //                 edge: {
      //                   isDeleted: false,
      //                   isCanceled: false
      //                 },
      //                 node: {
      //                   isDeleted: false,
      //                   isCanceled: false,
      //                   isFinalState: true,
      //                   id: ${+stateId}
      //                 }
      //               })
      //               {
      //                 edges {
      //                   node {
      //                     id
      //                     isFinalState
      //                   }
      //                 }
      //               }
      //             }
      //            }  
      //           }


      //       parentOfCancelledStatesConnection(where: {
      //         edge: {
      //           isDeleted: false,
      //           isCanceled: false},
      //         node: {
      //           isDeleted: false,
      //           isCanceled: false, 
      //           },
      //       }) {
      //           edges {
      //             node {
      //               parentOfStatesConnection(where: {
      //                 edge: {
      //                   isDeleted: false,
      //                   isCanceled: false
      //                 },
      //                 node: {
      //                   isDeleted: false,
      //                   isCanceled: false,
      //                   isFinalState: true,
      //                   id: ${+stateId}
      //                 }
      //               })
      //               {
      //                 edges {
      //                   node {
      //                     id
      //                     isFinalState
      //                   }
      //                 }
      //               }
      //             }
      //            }  
      //           }

      //   }
      //     `
      //   });

      const stateInfo =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfMainStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false, 
                },
            }) {
                edges {
                  node {
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        id: ${+stateId}
                      }
                    })
                    {
                      edges {
                        node {
                          id
                          isFinalState
                        }
                      }
                    }
                  }
                 }  
                }

        }
          `
        });

        let state= stateInfo?.[0]?.parentOfMainStatesConnection?.edges?.map(e => e.node?.parentOfStatesConnection?.edges?.map(s => s.node));
        state = state.filter(s => s.length > 0);

        if (state?.[0]?.[0]?.id) { 
          const existingDefaultRootCause = await this.workSpaceWorkFlowStateModel.find({
            where: { isDeleted: false, isCanceled: false,id: +stateId},
            selectionSet:`{
                defaultRootCauseConnection (where: {node:{isDeleted: false, isCanceled: false}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                    name
                    key
                    code
                    }
                  }
                }
            }
            `
         })

         if ( existingDefaultRootCause?.[0]?.defaultRootCauseConnection?.edges?.length > 0)  {
           const existingDefaultRootCauses = existingDefaultRootCause?.[0]?.defaultRootCauseConnection?.edges?.map(e => e.node.code) || undefined;

            await this.workSpaceWorkFlowStateModel.update({
              where: { isDeleted: false, isCanceled: false,id: +stateId},

             ...(existingDefaultRootCauses?.length > 0 && {
                
                update: {
                  defaultRootCause: [{
                     where: { node: { code_IN: [existingDefaultRootCauses?.[0]].filter(x => defaultRootCauseCode != x), isDeleted: false, isCanceled: false} },
                     update: {

                      edge: {isDeleted: true,  updatedAt: currentDateTimeAsUTC}
                     }
                  }]
                }
             }), 

             connect: {
               defaultRootCause: [{
                  where: {node: {code_IN: [defaultRootCauseCode].filter(x => existingDefaultRootCauses?.[0] != x), isDeleted: false, isCanceled: false} },
                  edge: { isDeleted: false, isCanceled: false,  updatedAt: currentDateTimeAsUTC} ,
                  overwrite: false
               }]
             }  
             });
         }
         else {

          if (defaultRootCauseCode) {
            await this.workSpaceWorkFlowStateModel.update({
              where: { isDeleted: false, isCanceled: false,id: +stateId},
             connect: {
               defaultRootCause: [{
                  where: {node: {code_IN: [defaultRootCauseCode], isDeleted: false, isCanceled: false} },
                  edge: { isDeleted: false, isCanceled: false,  updatedAt: currentDateTimeAsUTC }
               }]
             }  
             });
          }
          
         }

        }
       if (stateInfo?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.[0]?.node?.id) {
          const existingDefaultRootCause = await this.workSpaceWorkFlowStateModel.find({
            where: { isDeleted: false, isCanceled: false,id: +stateId},
            selectionSet:`{
                defaultRootCauseConnection (where: {node:{isDeleted: false, isCanceled: false}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                    name
                    key
                    code
                    }
                  }
                }

            }
            `
         })

        //  if ( existingDefaultRootCause?.[0]?.defaultRootCauseConnection?.edges?.length > 0)  {
        //    const existingDefaultRootCauses = existingDefaultRootCause?.[0]?.defaultRootCauseConnection?.edges?.map(e => e.node.code) || undefined;

        //     await this.workSpaceWorkFlowStateModel.update({
        //       where: { isDeleted: false, isCanceled: false,id: +stateId},

        //      ...(existingDefaultRootCauses?.length > 0 && {
                
        //         update: {
        //           defaultRootCause: [{
        //              where: { node: { code_IN: [existingDefaultRootCauses?.[0]].filter(x => defaultRootCauseCode != x), isDeleted: false, isCanceled: false} },
        //              update: {

        //               edge: {isDeleted: true,  updatedAt: currentDateTimeAsUTC}
        //              }
        //           }]
        //         }
        //      }), 

        //      connect: {
        //        defaultRootCause: [{
        //           where: {node: {code_IN: [defaultRootCauseCode].filter(x => existingDefaultRootCauses?.[0] != x), isDeleted: false, isCanceled: false} },
        //           edge: { isDeleted: false, isCanceled: false,  updatedAt: currentDateTimeAsUTC} ,
        //           overwrite: false
        //        }]
        //      }  
        //      });
        //  }
        //  else {


        //   if (defaultRootCauseCode) {
        //        await this.workSpaceWorkFlowStateModel.update({
        //       where: { isDeleted: false, isCanceled: false,id: +stateId},
              
        //      connect: {
        //        defaultRootCause: [{
        //           where: {node: {code_IN: [defaultRootCauseCode], isDeleted: false, isCanceled: false} },
        //           edge: { isDeleted: false, isCanceled: false,  updatedAt: currentDateTimeAsUTC }
        //        }]
        //      }  
        //      });

        //   }
        //  }
        }

      return updatedNode;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async updateOneWorkspaceWorkFlow(
    workSpaceId: string,
    workFlowId: string,
    updateWorkFlowDto: UpdateWorkFlowDto,
    header: any,
  ) {
    try {
      const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);

      const getChild = await this.neo4jService.findChildrensByIdAndFilters(
        workFlowNode.id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        RelationName.WORKFLOW_IS,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (getChild.length && getChild.length > 0) {
        throw new HttpException('cannot update processed node', 400);
      }

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        updateWorkFlowDto,
      );
      console.log(updatedNode);
      return updatedNode;
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async createState(createStateDto: CreateStateDto, header: any) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, language } = header;
      const {
        isDefault,
        isFinalState,
        isDMN,
        isAutoAssign,
        hasAutoNote,
        isRequestTypeEditable,
        isIdentityCardState, 
        isAnnex22State,
        isSubSlaTimeExtentionState,
        isAllowRelatedIssueCreation,
        isNew,
        name,
        workFlowId,
        workSpaceId,
        mainStateId,
        allowedNextStatesArr,
        assigneeObjectArray,
        workSpaceWorkflowState,
        code:defaultRootCauseCode,
        stateColor,
        isExcluded,
        isRelatedIssueTargetState,
        canceledState
      } = createStateDto;


      const stateDto= new IdentifierLabelDto();
      let stateReferenceIdInRoot;
      if (isNew)  {  
        
        stateDto.identifier = workFlowId;
        stateDto.identifier_target = mainStateId;
        stateDto.description = name;
        stateReferenceIdInRoot = await this.createStateInRoot(stateDto, header)

      }



      const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);
      const mainStateNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        workFlowNode.id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        +mainStateId,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!mainStateNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const stateEntity = new State();

      const stateObject = assignDtoPropToEntity(stateEntity, createStateDto);
      delete stateObject['workSpaceId'];
      delete stateObject['workFlowId'];
      delete stateObject['allowedNextStatesArr'];
      delete stateObject['assigneeObjectArray'];
      delete stateObject['isNew'];
      stateObject['trId'] = trId;

      if (!isNew) {
        const stateRefId = await this.neo4jService.findByIdAndFilters(
              workSpaceWorkflowState,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false},
              [],
            );
        const stateName = await this.neo4jService.findByIdAndFilters(
          stateRefId?.properties?.referenceId,
           [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false},
              [],

        )    
        stateObject['name'] = stateName?.properties?.name;    
      }
      
      const inputStateDefaultValue = stateObject?.isDefault;
      const inputStateCanceledValue = stateObject?.canceledState;
      stateObject.isDefault = false;
      stateObject.canceledState = false;

      const states = await this.findOneWorkspaceWorkFlowStates(workSpaceId, workFlowId, 'all', header);
      let stateNode = await this.neo4jService.createNode(stateObject, [Neo4jLabelEnum.STATE]);


     ////////////////////  root daki karşılık state yoksa yarat ve bu statei bağla, varse  bu state i ona direkt bağla. ////////////////////////

       if (isNew)  {

       
        
        // const stateDto= new IdentifierLabelDto();
        // stateDto.identifier = workFlowId;
        // stateDto.identifier_target = mainStateId;
        // stateDto.description = name;
        // const stateReferenceIdInRoot = await this.createStateInRoot(stateDto, header)

        if (stateReferenceIdInRoot) {

          await this.neo4jService.updateByIdAndFilter(
            stateNode.identity.low,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            [],
            { referenceId: stateReferenceIdInRoot },
          )

         await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateReferenceIdInRoot,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
              stateNode.identity.low,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.EXTENTED_STATE,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT

         ) 
        }
       }
       else {

         
            const stateNodeInWorkFlow = await this.neo4jService.findByIdAndFilters(
              workSpaceWorkflowState,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false},
              [],
            );

             await this.neo4jService.updateByIdAndFilter(
            stateNode.identity.low,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            [],
            { referenceId: stateNodeInWorkFlow?.properties?.referenceId },
          )


            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateNodeInWorkFlow?.properties?.referenceId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
              stateNode.identity.low,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.EXTENTED_STATE,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT

         ) 
            
       }
     ////////////////////SONU root daki karşılık state yoksa yarat ve bu statei bağla, varse  bu state i ona direkt bağla.  SONU ///////////////  

     /////////////////// default state ile bağlama //////////////////////////////////////////////////////////////////////////////////////////////

     const defaultState =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfMainStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false},
            }) {
                edges {
                  node {
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        isDefault: true
                      }
                    }) {
                      edges {
                        node {
                          id
                          isDefault
                          name
                          referenceId
                        }
                      }
                    }
                  }
                 }  
                }
            }
           
          `
        });
        let currentDefaultState;
        defaultState?.[0]?.parentOfMainStatesConnection?.edges?.map((mainState) => {
            mainState?.node?.parentOfStatesConnection?.edges?.map((state) => {
              currentDefaultState = state?.node?.id;
            })
        }); 
        if (currentDefaultState) {  //Hali hazırda bir default state var
     
            if (!inputStateDefaultValue) { // yeni state default değil
              await this.workSpaceWorkFlowStateModel.update({
                where: {
                  id: stateNode?.identity?.low,
                  isCanceled: false,
                  isDeleted: false
                },
                connect: {
                  nextStateStates: [{
                    where: {
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        id: +currentDefaultState,
                        isDefault: true
                      }
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                    overwrite: false 
                  }]
                }
              })
            }

          
          else {   //Hali hazırda bir default state var ama yeni yaratılan da default  (bu durumda eski iptal, yeni default yapılacak)

              await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  isDefault: false
                },
                update: {
                  nextStateStates: [{
                    where: {
                      node: {
                        id: currentDefaultState,
                        isCanceled: false,
                        isDeleted: false
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      }
                    },
                    update: {
                      edge: {
                        isDeleted: true
                      },
                      node: {
                        isDefault: false
                      }
                    } 
                  }] 
                }
              });

              await this.workSpaceWorkFlowStateModel.update({
                where: {
                        isCanceled: false,
                        isDeleted: false, 
                        isDefault: false,
                        NOT: {id: stateNode?.identity?.low},
                        mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          id:+workFlowId,
                          isCanceled: false, isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              workSpacesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  id: +workSpaceId,
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                },
                connect: {
                  nextStateStates: [{
                    where: {
                      node: {
                        isCanceled: false,
                        isDeleted: false, 
                        id: stateNode?.identity?.low,
                       
                      }
                    },
                    edge: {
                      isCanceled: false, isDeleted:false
                    },
                    overwrite:false 
                  }],
                }
             });
             await this.workSpaceWorkFlowStateModel.update({
                where: {
                  id:  stateNode?.identity?.low,
                  isCanceled: false,
                  isDeleted: false,
                  isDefault: false
                },
                update: {
                  isDefault: true
                }
             }) 
          }
        }
        else {  //Hali hazırda bir default state yok
            if (inputStateDefaultValue) { //Hali hazırda bir default state yok, yeni yaratılan default
              await this.workSpaceWorkFlowStateModel.update({
                where: {
                        isCanceled: false,
                        isDeleted: false, 
                        isDefault: false,
                         NOT: {id: stateNode?.identity?.low},
                        mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          id:+workFlowId,
                          isCanceled: false, isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              workSpacesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  id: +workSpaceId,
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                },
                connect: {
                  nextStateStates: [{
                    where: {
                      node: {
                        isCanceled: false,
                        isDeleted: false, 
                        id: stateNode?.identity?.low,
                       
                      }
                    },
                    edge: {
                      isCanceled: false, isDeleted:false
                    } ,
                    overwrite:false
                  }],
                }
             }); 

            await this.workSpaceWorkFlowStateModel.update({
            where: {
              id:  stateNode?.identity?.low,
              isCanceled: false,
              isDeleted: false,
              isDefault: false
            },
            update: {
              isDefault: true
             }
            })

          }

          else {   //Hali hazırda bir default state yok ama yeni yaratılan da default değil  (bu durumda işlem yok)
              //işlem yok (bir uyarı verilebilir, hiç default state yok diye, çünkü task başlayamaz bu durumda)
          }
        }

     /////////////////// default state ile bağlama sonu////////////////////////////////////////////////////////////////////////////////////////////






   /////////////////// canceled state ile bağlama //////////////////////////////////////////////////////////////////////////////////////////////
 
     const canceledState1 =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfCancelledStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false},
            }) {
                edges {
                  node {
                    id
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        canceledState: true
                      }
                    }) {
                      edges {
                        node {
                          id
                          canceledState
                          name
                          referenceId
                        }
                      }
                    }
                  }
                 }  
                }
            }
           
          `
        });
        let currentCanceledState;
        
        canceledState1?.[0]?.parentOfCancelledStatesConnection?.edges?.map((mainState) => {
            mainState?.node?.parentOfStatesConnection?.edges?.map((state) => {
              if ( state?.node?.id) {
                currentCanceledState = state?.node?.id;
              }
              
            })
        }); 
        if (currentCanceledState) {  //Hali hazırda bir canceled state var
     
            if (!inputStateCanceledValue) { // yeni state canceled değil
            
            }
            else {   //Hali hazırda bir canceled state var ama yeni yaratılan da canceled  (bu durumda eski iptal, yeni canceled yapılacak)

              await this.workSpaceWorkFlowCancelledStatesModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  id: +canceledState1?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.id
                },
                update: {
                  parentOfStates: [{
                    where: {
                      edge: {isDeleted: false, isCanceled: false},
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        canceledState: true
                      }
                    },
                    update: {
                      node: {canceledState: false},
                    }

                  }]
                }  
                
              
              })

               await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  canceledState: false,
                  id: stateNode?.id
                },
                update: {
                  canceledState: true
                }
              });

          }
        }
        else  {  //Hali hazırda bir canceled state yok
            if (inputStateCanceledValue) { //Hali hazırda bir canceled state yok, yeni yaratılan canceled state
               
               await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isDeleted: false,
                  isCanceled: false,
                  canceledState: false,
                  id: stateNode?.id
                },
                update: {
                  canceledState: true
                }
              });
            }
          else {   //Hali hazırda bir canceled state yok ama yeni yaratılan da canceled değil  (bu durumda işlem yok)
              //işlem yok (bir uyarı verilebilir, hiç canceled state yok diye
        }
      }
     /////////////////// canceled state ile bağlama sonu//////////////////////////////////////////////////////////////////////////////////





      stateNode['properties']['id'] = stateNode['identity'].low;

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        mainStateNode[0].get('children').identity.low,
        mainStateNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        stateNode.identity.low,
        stateNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      console.log('isDefault before', createStateDto.isDefault);
      if (createStateDto.isDefault) {
        console.log('isDefault', createStateDto.isDefault);

        let getIsDefaultState = states['states'].filter((state) => state.isDefault === true);

        if (getIsDefaultState?.length) {
          await this.neo4jService.updateByIdAndFilter(
            getIsDefaultState[0].id,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false, isActive: true },
            [],
            { isDefault: false },
          );
        }
      }

      if (assigneeObjectArray?.length) {
        let assigneeUserDtoArr = [];
        let assigneeGroupsDtoArr = [];
        assigneeObjectArray.forEach((assigneObject) => {
          if (assigneObject.label === LabelTypeEnum.GROUP) {
            assigneeGroupsDtoArr.push(assigneObject.id);
          } else {
            assigneeUserDtoArr.push(assigneObject.id);
          }
        });
        console.log('assigneeObjectArray', assigneeObjectArray);

        let workSpaceUsers = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          1,
        );
        workSpaceUsers = workSpaceUsers.map((user) => {
          return {
            referenceId: user.get('children').properties.referenceId,
            realNodeId: user.get('children').identity.low.toString(),
          };
        });
        let assigneeUserDtoArrWithRealNodeId = [];
        for (let index = 0; index < assigneeUserDtoArr.length; index++) {
          const isUserExist = workSpaceUsers.find((user) => {
            if (user.referenceId == assigneeUserDtoArr[index]) {
              return user;
            }
          });

          if (!isUserExist) {
            throw new HttpException(node_not_foundV2({ id: assigneeUserDtoArr[index] }), 400);
          }

          assigneeUserDtoArrWithRealNodeId.push(isUserExist);
        }

        let workSpaceGroups = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER_GROUP, //note here
          { isDeleted: false, isCanceled: false },
          1,
        );

        workSpaceGroups = workSpaceGroups.map((group) => {
          return {
            referenceId: group.get('children').properties.referenceId,
            realNodeId: group.get('children').identity.low.toString(),
          };
        });
        console.log('workSpaceGroups', workSpaceGroups);

        let assigneeGroupsDtoArrWithRealNodeId = [];
        for (let index = 0; index < assigneeGroupsDtoArr.length; index++) {
          const isGroupExist = workSpaceGroups.find((group) => {
            if (group.referenceId == assigneeGroupsDtoArr[index]) {
              //note here
              return group.referenceId;
            }
          });

          if (!isGroupExist) {
            throw new HttpException(node_not_foundV2({ id: assigneeGroupsDtoArr[index] }), 400);
          }
          assigneeGroupsDtoArrWithRealNodeId.push(isGroupExist);
        }
        console.log('assigneeGroupsDtoArrWithRealNodeId', assigneeGroupsDtoArrWithRealNodeId);
        console.log('assigneeUserDtoArrWithRealNodeId', assigneeUserDtoArrWithRealNodeId);

        for (let index = 0; index < assigneeUserDtoArrWithRealNodeId.length; index++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateNode.identity.low,
            stateNode.labels,
            { isDeleted: false, isCanceled: false },
            +assigneeUserDtoArrWithRealNodeId[index].realNodeId,
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }

        for (let index = 0; index < assigneeGroupsDtoArrWithRealNodeId.length; index++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateNode.identity.low,
            stateNode.labels,
            { isDeleted: false, isCanceled: false },
            +assigneeGroupsDtoArrWithRealNodeId[index].realNodeId,
            [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      }

      if (allowedNextStatesArr?.length) {
        if (isFinalState) {
          throw new HttpException('Son statelere next state eklenemez', 400);
        }
        const incomingStatesFromRequest = allowedNextStatesArr.map((item) => {
          if (item.stateId) {
            return item;
          }
        });

        //check if incming states exist
        for (let index = 0; index < incomingStatesFromRequest.length; index++) {
          const isStateExist = states['states'].find((state) => {
            if (state.id == incomingStatesFromRequest[index].stateId) {
              return state;
            }
          });

          if (!isStateExist) {
            throw new HttpException(node_not_foundV2({ id: incomingStatesFromRequest[index].stateId }), 400);
          }
        }

        for (let index = 0; index < allowedNextStatesArr.length; index++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            stateNode.identity.low,
            stateNode.labels,
            { isDeleted: false, isCanceled: false },
            +allowedNextStatesArr[index].stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.NEXT_STATE,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      }


      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
            let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);
      const stateInfo =  await this.workSpaceWorkflowModel.find({
          where: {
            id: +workFlowId,
            isCanceled: false,
            isDeleted: false,
          },
          selectionSet:`
          {
            parentOfDoneStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false, 
                },
            }) {
                edges {
                  node {
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        isFinalState: true,
                        id: ${stateNode.identity.low}
                      }
                    })
                    {
                      edges {
                        node {
                          id
                          isFinalState
                        }
                      }
                    }
                  }
                 }  
                }


            parentOfCancelledStatesConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false},
              node: {
                isDeleted: false,
                isCanceled: false, 
                },
            }) {
                edges {
                  node {
                    parentOfStatesConnection(where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        isFinalState: true,
                        id: ${stateNode.identity.low}
                      }
                    })
                    {
                      edges {
                        node {
                          id
                          isFinalState
                        }
                      }
                    }
                  }
                 }  
                }
        }
          `
        });

        if (stateInfo?.[0]?.parentOfDoneStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.[0]?.node?.id ||
            stateInfo?.[0]?.parentOfCancelledStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.[0]?.node?.id
        ) {
          if (defaultRootCauseCode) {
             await this.workSpaceWorkFlowStateModel.update({
              where: { isDeleted: false, isCanceled: false,id: stateNode.identity.low},
              
             connect: {
               defaultRootCause: [{
                  where: {node: {code_IN: [defaultRootCauseCode], isDeleted: false, isCanceled: false} },
                  edge: { isDeleted: false, isCanceled: false,  updatedAt: currentDateTimeAsUTC }
               }]
             }  
             });  
          }
       }



      return stateNode;
    } catch (error) {
      const code = error.response?.code;


      if (code == 'statealreadyexists') {
          throw new HttpException(
              {
                message: "State already exists",
                code: "statealreadyexists",
              },
              HttpStatus.BAD_REQUEST,
            );
      }

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async createStateInRoot(stateDto: IdentifierLabelDto, header: any) {
    try {
      const {realm} = header;
      const {identifier:workFlowId, identifier_target:mainStateId, description:name} = stateDto;

        const workFlowNode = await this.neo4jService.findByIdAndFilters(
              +workFlowId,
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false},
              []
            );
            if (workFlowNode) {
               const mainStateNode = await this.neo4jService.findByIdAndFilters(
              +mainStateId,
              [Neo4jLabelEnum.MAIN_STATE],
              { isDeleted: false, isCanceled: false},
              []
            );
            if (mainStateNode) {
              const mainStateNodeInRoot = await this.neo4jService.findByIdAndFilters(
                mainStateNode?.properties?.referenceId,
                [Neo4jLabelEnum.MAIN_STATE],
                { isDeleted: false, isCanceled: false},
                [],
              );

              if (mainStateNodeInRoot) {

                const stateControl = await this.workOrderRootModel.find({
                  where: {
                    realm: realm,
                    isDeleted: false,
                    isCanceled: false,
                  },
                  selectionSet: `
                    {
                      parentOfWorkFlowsConnection(
                        where: {
                          edge: { isDeleted: false, isCanceled: false },
                          node: {
                            realm: "${realm}",
                            isDeleted: false,
                            isCanceled: false
                          }
                        }
                      ) {
                        edges {
                          node {
                            parentOfWorkFlowsConnection(
                              where: {
                                edge: { isDeleted: false, isCanceled: false },
                                node: {
                                  isDeleted: false,
                                  isCanceled: false,
                                  referenceId: ${workFlowNode?.properties?.referenceId }
                                }
                              }
                            ) {
                              edges {
                                node {
                                  parentOfMainStatesConnection(
                                    where: {
                                      edge: { isDeleted: false, isCanceled: false },
                                      node: {
                                        isDeleted: false,
                                        isCanceled: false,
                                        referenceId: ${mainStateNodeInRoot?.properties?.referenceId}
                                      }
                                    }
                                  ) {
                                    edges {
                                      node {
                                        parentOfStatesConnection(
                                          where: {
                                            edge: { isDeleted: false, isCanceled: false },
                                            node: {
                                              isDeleted: false,
                                              isCanceled: false,
                                              name: "${name}"
                                            }
                                          }
                                        ) {
                                          edges {
                                            node {
                                              name
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  `,
                });

                  if (stateControl?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.
        edges?.[0]?.node?.parentOfMainStatesConnection?.edges?.[0]?.node?.parentOfStatesConnection?.edges?.length > 0) {
            
            throw new HttpException(
              {
                message: "State already exists",
                code: "statealreadyexists",
              },
              HttpStatus.BAD_REQUEST,
            );

        }

      }




  
      

      const createdStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name,
          isActive: true,
          isDefault: false,
          key: generateUuid(),
          tanent: realm
        },
        ['State'],
        );
        if (createdStateNode) {
           await this.neo4jService.updateByIdAndFilter(
            createdStateNode.identity.low,
            createdStateNode.labels,
            { isDeleted: false, isCanceled: false},
            [],
            { referenceId: createdStateNode.identity.low},
           );
           createdStateNode['properties']['referenceId'] =createdStateNode.identity.low;


          
              if (mainStateNodeInRoot) {
                 await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  mainStateNodeInRoot.identity.low,
                  mainStateNodeInRoot.labels,
                  { isDeleted: false, isCanceled: false },
                  createdStateNode.identity.low,
                  createdStateNode.labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.PARENT_OF,
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT
                 )

                 return createdStateNode?.properties?.referenceId;
              }
            }  
          }
        }
        return undefined
       }   
     catch (error) {
      const code = error.response?.code;
      if (code == 'statealreadyexists') {
          throw new HttpException(
              {
                message: "State already exists",
                code: "statealreadyexists",
              },
              HttpStatus.BAD_REQUEST,
            );
      }

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //checked for localdatetime
  async createWorkFlow(createWorkFlowDto: CreateWorkFlowInput, header) {
    try {
      const { realm } = header;

      const workFlowsNode = await this.findWorkFlowsNodeByWsId(createWorkFlowDto.workSpaceId, realm);

      const taskTypesNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPES],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypes = await this.neo4jService.findChildrensByIdAndFilters(
        taskTypesNode[0].get('n').identity.low,
        taskTypesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, code: createWorkFlowDto.taskTypeCode },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        2,
      );

      const taskTypeLanguage = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TASK_TYPES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (taskTypes.length > 0 && taskTypes.length === taskTypeLanguage.length) {

                const realmWorkFlowNode =  await this.workOrderRootModel.find({
            where: {
              realm: realm,
              isDeleted: false,
              isCanceled: false,
            },
            selectionSet:`
            {
                parentOfTaskTypesConnection(where: {
    
                  node: {
                    isCanceled: false,
                    isDeleted: false,
                    realm: "${realm}"
                  }
                }) {
                                edges {
                                  node {
                                    childsEnConnection(where: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: {
                    isCanceled: false,
                    isDeleted: false,
                    realm: "${realm}"
                  }
                }) {
                        edges {
                          node {
                            childsConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isCanceled: false,
                                isDeleted: false,
                                code: "${createWorkFlowDto.taskTypeCode}"
                              }
                            }) {
                            edges {
                              node {
                                taskTypeDependedOnMainWorkFlowConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              }
                            }) {
                                edges {
                                  node {
                                    name
                                    key
                                    id
                                    referenceId
                                    code
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
          }}
            `

         })



        const workflowEntity = new WorkFlow();
        createWorkFlowDto.referenceId = realmWorkFlowNode?.[0]?.parentOfTaskTypesConnection?.edges?.[0]?.node?.childsEnConnection?.edges?.[0]?.node?.
              childsConnection?.edges?.[0]?.node?.taskTypeDependedOnMainWorkFlowConnection?.edges?.[0]?.node?.referenceId;

        createWorkFlowDto.code = realmWorkFlowNode?.[0]?.parentOfTaskTypesConnection?.edges?.[0]?.node?.childsEnConnection?.edges?.[0]?.node?.
              childsConnection?.edges?.[0]?.node?.taskTypeDependedOnMainWorkFlowConnection?.edges?.[0]?.node?.code;

        const workflowObject = assignDtoPropToEntity(workflowEntity, createWorkFlowDto);
        delete workflowObject['workSpaceId'];
        const workFlowNode = await this.neo4jService.createNode(workflowObject, [Neo4jLabelEnum.WORKFLOW]);
        workFlowNode['properties']['id'] = workFlowNode['identity'].low;

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workFlowsNode[0].get('children').identity.low,
          workFlowsNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          workFlowNode.identity.low,
          workFlowNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        for (let index = 0; index < taskTypes.length; index++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            workFlowNode.identity.low,
            workFlowNode.labels,
            { isDeleted: false, isCanceled: false },
            taskTypes[index].get('children').identity.low,
            taskTypes[index].get('children').labels,
            { isDeleted: false, isCanceled: false },
            RelationName.WORKFLOW_TASK_TYPE,
            { isDeleted: false, isCanceled: false, workSpaceId: +createWorkFlowDto.workSpaceId },
            RelationDirection.RIGHT,
          );
        }

        // const realmWorkFlowNode = await this.findRealmWorkFlowsNode(realm);


         const workFlowId =  realmWorkFlowNode?.[0]?.parentOfTaskTypesConnection?.edges?.[0]?.node?.childsEnConnection?.edges?.[0]?.node?.
         childsConnection?.edges?.[0]?.node?.taskTypeDependedOnMainWorkFlowConnection?.edges?.[0]?.node?.id



      //   const mainWorkFlowsNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      //   [Neo4jLabelEnum.ROOT],
      //   { isDeleted: false, isCanceled: false, realm },
      //   [Neo4jLabelEnum.WORKFLOWS],
      //   { isDeleted: false, isCanceled: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false, isCanceled: false },
      //   1,
      // );
      // if (!mainWorkFlowsNode || mainWorkFlowsNode?.length == 0) {
      //   throw new HttpException("Root Workflows node not found", HttpStatus.NOT_FOUND);
      // }

      // const realmWorkFlowNode = await this.neo4jService.findChildrensByIdAndFilters(
      //   mainWorkFlowsNode[0].get('children').identity.low,
      //   [Neo4jLabelEnum.WORKFLOWS],
      //   { isDeleted: false, isCanceled: false, realm },     
      //   [Neo4jLabelEnum.WORKFLOW],
      //   { isDeleted: false, isCanceled: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false, isCanceled: false },
      //   1,

      // );



        await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
          //realmWorkFlowNode[0].get('children').identity.low,
          workFlowId,
          workFlowNode.identity.low,
          RelationName.PARENT_OF,
        );
      
        await this.workSpaceWorkflowModel.update({
          where: {isCanceled: false, isDeleted: false, id: workFlowId , referenceId: createWorkFlowDto.referenceId},
          
          connect: {
            sourceWorkFlow: [{
              where: {
                node: {
                  isCanceled: false,
                  isDeleted: false,
                  referenceId: createWorkFlowDto.referenceId, id: workFlowNode?.identity?.low
                }
              },
              edge: {
                isCanceled: false, isDeleted: false}
            }]
            
          }
        });

        const mainStates = await this.workOrderRootModel.find({
          where: {
            isDeleted: false,
            isCanceled: false,
            realm
          },
          selectionSet: `
            {
                parentOfWorkFlowsConnection(where: {
                    edge: {
                      isDeleted: false,
                      isCanceled: false
                    },
                    node: {
                      isDeleted: false,
                      isCanceled: false,
                      realm: "${realm}"
                    }
                  }) {
                edges {
                  node {
                    parentOfWorkFlowsConnection(where: {
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false,
                        referenceId: ${createWorkFlowDto.referenceId}
                      }
                    }) {
                      edges {
                        node {



                          name
                          referenceId
                          key
                          id
                          parentOfMainStatesConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isDeleted: false,
                                isCanceled: false
                              }
                            }) {
                            edges {
                              node {
                                referenceId
                                key
                                name
                                parentOfStatesConnection(where: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false
                                    }
                                  }) {
                                  edges {
                                    node {
                                      id
                                      key
                                      referenceId
                                      name
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          `
        })

        await Promise.all(
        mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfMainStatesConnection?.edges?.map(async(mainState) =>{
         mainState?.node?.parentOfStatesConnection?.edges?.map(async(state) => {
            await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isCanceled: false,
                  isDeleted: false,
                  referenceId: state?.node?.referenceId,
                  mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          isCanceled: false, isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              rootParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  realm
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                },
                connect: {
                  sourceWorkState: [{
                    where: {
                      node: {
                        isCanceled: false,
                        isDeleted: false, 
                        referenceId: state?.node?.referenceId,
                        mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          isCanceled: false, isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              workSpacesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  id: +createWorkFlowDto.workSpaceId
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                      }
                    },
                    edge: {
                      isCanceled: false, isDeleted:false
                    } 
                  }]
                }

             })
              const workflowReferenceId = mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.referenceId;
             
            await this.workSpaceWorkFlowStateModel.update({
                where: {
                  isCanceled: false,
                  isDeleted: false,
                  isDefault: false,
                  referenceId: state?.node?.referenceId,
                  mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          referenceId: workflowReferenceId,
                          id: workFlowNode.identity.low,
                          isCanceled: false, isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              workSpacesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  id: +createWorkFlowDto.workSpaceId
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                },
                 connect: {
                  nextStateStates: [{
                    where: {
                      node: {
                        isCanceled: false,
                        isDeleted: false, 
                        isDefault: true,
                        //referenceId: state?.node?.referenceId,
                        mainStatesParentOfConnection_SOME: {
                    edge: {
                      isCanceled: false, isDeleted: false
                    },
                    node: {
                      isCanceled: false, isDeleted: false,
                      workFlowsParentOfConnection_SOME: {
                         edge: {
                          isCanceled: false, isDeleted: false
                         },
                         node: {
                          isCanceled: false, isDeleted: false, referenceId: workflowReferenceId, id: workFlowNode.identity.low,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false, isDeleted: false
                            },
                            node: {
                              isCanceled: false, isDeleted: false, 
                              workSpacesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false, isDeleted: false
                                },
                                node: {
                                  isCanceled: false, isDeleted: false, 
                                  id: +createWorkFlowDto.workSpaceId,
                                }
                               }
                              }

                          }
                         }
                      }
                    }
                  }
                      }
                    },
                    edge: {
                      isCanceled: false, isDeleted:false
                    },
                    overwrite: false 
                  }],


                }

             })

         })
        }),)
     
 
        workFlowNode['properties']['taskTypes'] = taskTypes.map((taskType) => {
          return {
            id: taskType.get('children').identity.low,
            name: taskType.get('children').properties.name,
            code: taskType.get('children').properties.code,
          };
        });


        return workFlowNode;
      } else {
        throw new HttpException(wrong_parent_error({}), 400);
      }
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findOneWorkspaceWorkFlowState(workSpaceId: string, workFlowId: string, stateId: string, header: any) {
    try {
      const {language} = header;
      const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);

      const stateNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        workFlowNode.id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (!stateNode?.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      console.log(stateNode[0]?.get('children'));

      stateNode[0].get('children').properties.id = stateNode[0].get('children').identity.low;
      let allowedRejectStateArr = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode[0].get('children').identity.low,
        stateNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_ALLOWED_REJECT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      allowedRejectStateArr = await Promise.all(
        allowedRejectStateArr.map(async (allowrdRejectState) => {
          const getParent = await this.neo4jService.getParentByIdAndFilters(
            allowrdRejectState.get('children').identity.low,
            ['State'],
            {},
            [],
            { canDelete: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          allowrdRejectState.get('children').properties.id = allowrdRejectState.get('children').identity.low;
          allowrdRejectState.get('children').properties.mainStateId = getParent['_fields'][0].identity.low;

          return allowrdRejectState.get('children').properties;
        }),
      );

      let nextStateNodes = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode[0].get('children').identity.low,
        stateNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.NEXT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      nextStateNodes = await Promise.all(
        nextStateNodes.map(async (nextState) => {
          const getParent = await this.neo4jService.getParentByIdAndFilters(
            nextState.get('children').identity.low,
            ['State'],
            {},
            [],
            { canDelete: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          nextState.get('children').properties.id = nextState.get('children').identity.low;
          nextState.get('children').properties.mainStateId = getParent['_fields'][0].identity.low;

          return nextState.get('children').properties;
        }),
      );

      let assigneNodes = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
        stateNode[0].get('children').identity.low,
        stateNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.USER],
        RelationName.WILL_ASSIGN_TO,
        { isDeleted: false, isCanceled: false },
        1,
      );

      let assigneNodeArr = await Promise.all(
        assigneNodes.map(async (assigneNode) => {
          let type = Neo4jLabelEnum.USER;
          if (assigneNode.get('children').labels.includes(Neo4jLabelEnum.USER_GROUP)) {
            type = Neo4jLabelEnum.USER_GROUP;
          }

          return {
            name: assigneNode.get('children').properties.name,
            id: assigneNode.get('children').identity.low,
            type,
            referenceId: assigneNode.get('children').properties.referenceId,
          };
        }),
      );

      let approverFirstNode = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode[0].get('children').identity.low,
        stateNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_APPROVE_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      console.log('approverFirstNode', approverFirstNode);

      let approverNodes = [];
      console.log(approverFirstNode?.length);
      console.log('approveType', stateNode[0].get('children').approveType);

      if (
        approverFirstNode?.length &&
        stateNode[0]?.get('children')?.properties?.approveType === ApproveTypeEnum.SERIAL
      ) {
        console.log('here');

        let approverOtherNodes = await this.neo4jService.findChildrensByIdAndFilters(
          approverFirstNode[0].get('children').identity.low,
          approverFirstNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_NEXT_APPROVER,
          { isDeleted: false, isCanceled: false, stateId: stateNode[0].get('children').identity.low },
          '',
        );

        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = stateNode[0].get('children').properties.approveType;

            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              name: approverFirstNode.get('children').properties.name,
              type,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        console.log('approverFirstNode', approverNodesArr);

        approverOtherNodes.forEach(async (approverOtherNode) => {
          let type = stateNode[0].get('children').properties.approveType;
          console.log('approverOtherNode', approverOtherNode);

          const node = {
            signIsRequired: approverOtherNode.get('relation')[0].properties.signIsRequired,
            id: approverOtherNode.get('children').identity.low,
            name: approverOtherNode.get('children').properties.name,
            firstApprover: false,
            type,
            referenceId: approverOtherNode.get('children').properties.referenceId,
          };
          approverNodesArr.push(node);
        });
        console.log('approverNodesArr', approverNodesArr);

        approverNodes = approverNodesArr;
      } else {
        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = stateNode[0].get('children').properties.approveType;
            console.log('relation', approverFirstNode.get('relation')[0].properties.signIsRequired);

            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              type,
              name: approverFirstNode.get('children').properties.name,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        approverNodes = approverNodesArr;
      }
      
       

      const stateOtherInfos = await this.workSpaceWorkflowModel.find({
         where: {id:+workFlowId, isDeleted:false, isCanceled:false},
         selectionSet: `{

            taskTypeConnection (where: {node:{isDeleted:false, isCanceled:false},edge:{isDeleted:false, isCanceled:false}}) {
               edges {
                 node {
                 code
                 }
               }
             }          
             parentOfMainStatesConnection (where: {node:{isDeleted:false, isCanceled:false},edge:{isDeleted:false, isCanceled:false}}) {
              edges { 
                node { 
                 parentOfStatesConnection (where: {node:{id:${+stateId}, isDeleted:false,
                  isCanceled:false},edge:{isDeleted:false, isCanceled:false}}) {
                   edges {
                     node {
                        defaultRootCauseConnection (where: {node:{isDeleted:false, isCanceled:false, 
                        language:"${language}"},edge:{isDeleted:false, isCanceled:false}}) {
                         edges { 
                          node {
                            key
                            code
                           }
                          }
                        }
                     }


                   }

                 }

               } 
              }   
             }
           
         }` 
      });

      if (stateOtherInfos?.[0]?.taskTypeConnection?.edges?.[0]?.node?.code == 'Issue001') {
        const defaultRootCauseFromMainStates = stateOtherInfos?.[0]?.parentOfMainStatesConnection?.edges
          ?.map((edge) => edge?.node?.parentOfStatesConnection?.edges?.[0]?.node?.defaultRootCauseConnection?.edges?.[0]?.node)
          ?.find((node) => node?.key || node?.code);

        if (defaultRootCauseFromMainStates?.key) {
          stateNode[0].get('children').properties["defaultRootCauseKey"] = defaultRootCauseFromMainStates.key;
          stateNode[0].get('children').properties["defaultRootCauseCode"] = defaultRootCauseFromMainStates.code;
        }
      }
   
       const result = {
        ...stateNode[0].get('children').properties,
        nextStateArr: nextStateNodes,
        allowedRejectStateArr,
        assigneNodeArr,
        approverNodes,
      };
     

      return result;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneWorkspaceWorkFlowStates(workSpaceId: any, workFlowId: any, type = 'divided', header: any) {
    try {
      const workFlowNode = await this.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);
      const mainStatesNodes = await this.neo4jService.findChildrensByIdAndFilters(
        workFlowNode.id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (type === 'all') {
        let resultArray = [];
        for (let index = 0; index < mainStatesNodes.length; index++) {
          const childStates = await this.neo4jService.findChildrensByIdAndFilters(
            mainStatesNodes[index].get('children').identity,
            mainStatesNodes[index].get('children').labels,
            { isDeleted: false, isCanceled: false },
            ['State'],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          childStates.forEach((child) => {
            if (child.length > 0) {
              child.get('children').properties.id = child.get('children').identity.low;
              child.get('children').properties.mainStateId = mainStatesNodes[index].get('children').identity.low;
              child.get('children').properties.mainStateLabel = mainStatesNodes[index].get('children').labels;
              resultArray.push(child.get('children').properties);
            }
          });
        }

        return { states: resultArray };
      } else {
        let resultArray = [];
        for (let index = 0; index < mainStatesNodes.length; index++) {
          const childStates = await this.neo4jService.findChildrensByIdAndFilters(
            mainStatesNodes[index].get('children').identity,
            mainStatesNodes[index].get('children').labels,
            { isDeleted: false, isCanceled: false },
            ['State'],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          const arr = childStates.map((child) => {
            child.get('children').properties.id = child.get('children').identity.low;
            return child.get('children').properties;
          });
          const obj = {
            ...mainStatesNodes[index].get('children'),mainStateLabel:mainStatesNodes[index].get('children').labels,
            children: arr,
          };

          resultArray.push(obj);
        }

        return resultArray;
      }
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneWorkspaceWorkFlow(workSpaceId: any, workFlowId: any, header: any) {
    try {
      const { realm } = header;
      const workFlowsNode = await this.findWorkFlowsNodeByWsId(workSpaceId, realm);
      console.log('workFlowsNode', workFlowsNode[0].get('children'));

      const workFlowNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!workFlowNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      workFlowNode[0].get('children').properties.id = workFlowNode[0].get('children').identity.low;

      return workFlowNode[0].get('children').properties;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneWorkspaceWorkFlows(workSpaceId: string, taskType: TaskTypeEnum, header, neo4jQuery: PaginationParams) {
    try {
      const { realm } = header;
      const workspaceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (workspaceNode?.length === 0) {
        throw new HttpException('Workspace' + realm + ' içersinde bulunamadı.', HttpStatus.NOT_FOUND);
      }
      const workFlowsNode = await this.findWorkFlowsNodeByWsId(workSpaceId, realm);

      console.log('workFlowsNode', workFlowsNode[0].get('children'));
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let workFlowNode;
      let workflowTotalCount;

      switch (taskType) {
        case TaskTypeEnum.ALL:
          workFlowNode = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            workFlowsNode[0].get('children').identity.low,
            workFlowsNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted: false, isCanceled: false },
            [],
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
            neo4jQuery,
          );

          workflowTotalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
            workFlowsNode[0].get('children').identity.low,
            workFlowsNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          break;

        default:
          const taskTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
            +workSpaceId,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false, type: taskType },
            RelationName.USE,
            { isDeleted: false, isCanceled: false },
            1,
          );

          workFlowNode = await this.neo4jService.findChildrensByIdAndFilters(
            taskTypeNode[0].get('children').identity.low,
            taskTypeNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted: false, isCanceled: false },
            RelationName.WORKFLOW_TASK_TYPE,
            { isDeleted: false, isCanceled: false, workSpaceId: +workSpaceId },
            1,
            true,
          );
          console.log('workFLowNode', workFlowNode);

          break;
      }

      const children = await Promise.all(
        workFlowNode.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;
          item.get('children').properties['labels'] = item.get('children').labels;
          return await item.get('children').properties;
        }),
      );

      let finalResponse;

      if (taskType === TaskTypeEnum.ALL) {
        finalResponse = {
          ...workFlowsNode[0].get('children').properties,
          children,
          totalCount: workflowTotalCount[0].get('count').low,
        };
      } else {
        finalResponse = { ...workFlowsNode[0].get('children').properties, children };
      }

      if (finalResponse?.children?.length > 0) {
        //for (let item in finalResponse?.children) {
        convertDbUTCLocalDateTimeToDatetimeForATimeZone(
          finalResponse?.children,
          workspaceNode[0].get('children').properties.timezone,
        );

        //}
      }
      return finalResponse;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneWorkspaceWorkFlowsTotalCount(workSpaceId, header) {
    try {
      const { realm, language } = header;
      const workFlowsNode = await this.findWorkFlowsNodeByWsId(workSpaceId, realm);

      console.log('workFlowsNode', workFlowsNode[0].get('children'));

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneNodeById(id: string, header) {
    try {
      let { language, realm } = header;

      const stateNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      console.log(stateNode.get('children'));
      stateNode.get('children').properties['id'] = stateNode.get('children').identity.low;

      if (!stateNode.length) {
        throw new HttpException(node_not_found({}), 400);
      }
      let approverFirstNode = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode.get('children').identity.low,
        stateNode.get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_APPROVE_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      console.log('approverFirstNode', approverFirstNode);

      let approverNodes = [];
      console.log(approverFirstNode?.length);
      console.log('relation', approverFirstNode[0]?.get('relation')[0].properties.approveType);

      if (
        approverFirstNode?.length &&
        approverFirstNode[0]?.get('relation')[0]?.properties?.approveType === ApproveTypeEnum.SERIAL
      ) {
        console.log('here');

        let approverOtherNodes = await this.neo4jService.findChildrensByIdAndFilters(
          approverFirstNode[0].get('children').identity.low,
          approverFirstNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_NEXT_APPROVER,
          { isDeleted: false, isCanceled: false, stateId: stateNode.get('children').identity.low },
          '',
        );

        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = approverFirstNode?.get('relation')[0]?.properties?.approveType;
            console.log('type', approverFirstNode?.get('relation')[0].properties.approveType);
            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              approveType: approverFirstNode?.get('relation')[0]?.properties?.approveType,
              name: approverFirstNode.get('children').properties.name,
              type,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        console.log('approverFirstNode', approverNodesArr);

        approverOtherNodes.forEach(async (approverOtherNode) => {
          let type = stateNode.get('children').properties.approveType;
          console.log('approverOtherNode', approverOtherNode);

          const node = {
            signIsRequired: approverOtherNode.get('relation')[0].properties.signIsRequired,
            id: approverOtherNode.get('children').identity.low,
            name: approverOtherNode.get('children').properties.name,
            firstApprover: false,
            approveType: approverFirstNode[0]?.get('relation')[0]?.properties?.approveType,
            type,
            referenceId: approverOtherNode.get('children').properties.referenceId,
          };
          approverNodesArr.push(node);
        });
        console.log('approverNodesArr', approverNodesArr);

        approverNodes = approverNodesArr;
      } else {
        let approverNodesArr = await Promise.all(
          approverFirstNode.map(async (approverFirstNode) => {
            let type = approverFirstNode?.get('relation')[0]?.properties?.approveType;
            console.log('relation', approverFirstNode.get('relation')[0].properties.signIsRequired);

            return {
              signIsRequired: approverFirstNode.get('relation')[0].properties.signIsRequired,
              id: approverFirstNode.get('children').identity.low,
              firstApprover: true,
              approveType: approverFirstNode?.get('relation')[0]?.properties?.approveType,
              type,
              name: approverFirstNode.get('children').properties.name,
              referenceId: approverFirstNode.get('children').properties.referenceId,
            };
          }),
        );
        approverNodes = approverNodesArr;
      }
      let allowedRejectStateArr = await this.neo4jService.findChildrensByIdAndFilters(
        stateNode.get('children').identity.low,
        stateNode.get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_ALLOWED_REJECT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      allowedRejectStateArr = await Promise.all(
        allowedRejectStateArr.map(async (allowrdRejectState) => {
          const getParent = await this.neo4jService.getParentByIdAndFilters(
            allowrdRejectState.get('children').identity.low,
            ['State'],
            {},
            [],
            { canDelete: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          allowrdRejectState.get('children').properties.id = allowrdRejectState.get('children').identity.low;
          allowrdRejectState.get('children').properties.mainStateId = getParent['_fields'][0].identity.low;

          return allowrdRejectState.get('children').properties;
        }),
      );
      const resut = { ...stateNode.get('children').properties, approverNodes, allowedRejectStateArr };
      return resut;
    } catch (error) {
      console.log(error);

      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findWithSearchString(header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {
      console.log(error);
    }
  }
  async findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        paginationParam,
        searchString,
      );

      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }
      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        paginationParam,
        searchColumn,
        searchString,
        searchType,
      );
      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithSearchStringAndWorkSpaceId(header, neo4jQuery: PaginationParams, searchString, id: string) {
    try {
      const { realm } = header;

      const workFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!workFlowsNode.length) {
        throw new HttpException(workspace_not_found_or_has_no_relation_with_workflow({}), 400);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...workFlowsNode[0].get('children').properties, children };

      return finalResponse;
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.WORKSPACE_NOT_FOUND_OR_HAS_NO_RELATION_WITH_WORKFLOW) {
        throw new WorkspaceNotFoundOrHasNoRelationWithWorkFlowException(id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findWithSearchStringAndWorkSpaceIdTotalCount(header, searchString: string, id: string) {
    try {
      const { realm } = header;
      const workFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!workFlowsNode.length) {
        throw new HttpException(workspace_not_found_or_has_no_relation_with_workflow({}), 400);
      }

      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.WORKSPACE_NOT_FOUND_OR_HAS_NO_RELATION_WITH_WORKFLOW) {
        throw new WorkspaceNotFoundOrHasNoRelationWithWorkFlowException(id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findWithSearchStringByColumnAndWorkSpaceId(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    id: string,
  ) {
    try {
      const { realm } = header;

      const workFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!workFlowsNode.length) {
        throw new HttpException(workspace_not_found_or_has_no_relation_with_workflow({}), 400);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...workFlowsNode[0].get('children').properties, children };

      return finalResponse;
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.WORKSPACE_NOT_FOUND_OR_HAS_NO_RELATION_WITH_WORKFLOW) {
        throw new WorkspaceNotFoundOrHasNoRelationWithWorkFlowException(id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    id: string,
  ) {
    try {
      const { realm } = header;
      const workFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!workFlowsNode.length) {
        throw new HttpException(workspace_not_found_or_has_no_relation_with_workflow({}), 400);
      }

      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        workFlowsNode[0].get('children').identity.low,
        workFlowsNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.WORKSPACE_NOT_FOUND_OR_HAS_NO_RELATION_WITH_WORKFLOW) {
        throw new WorkspaceNotFoundOrHasNoRelationWithWorkFlowException(id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findAllWorkFlows(neo4jQuery: PaginationParams, header) {
    try {
      const { realm, language } = header;

     
      const mainWorkFlowsNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!mainWorkFlowsNode || mainWorkFlowsNode?.length == 0) {
        throw new HttpException("Root Workflows node not found", HttpStatus.NOT_FOUND);
      }
       neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const workFlowNode = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        mainWorkFlowsNode[0].get('children').identity.low,
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      if (!workFlowNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      const workFlowNodes = workFlowNode.map((node) => {
        node.get('children').properties.id = node.get('children').identity.low;
        node.get('children').properties.labels = node.get('children').labels;
        return node.get('children').properties;
      });

      const filteredWorkFlowNodes = workFlowNodes.filter((node) => node.code !== 'Base1');

      return filteredWorkFlowNodes;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findAllGroupsOfWorkflows(id: number, groupRequired: boolean) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const { records } = await this.neo4jService.read(`
        MATCH (w:WorkSpaces {isDeleted:false})-[:PARENT_OF*0..]->(n:WorkFlow {isDeleted:false})-[:PARENT_OF*0..]->(r:State {isDeleted:false})-[:WILL_ASSIGN_TO {isDeleted:false}]->(x:UserGroup {isDeleted:false}) 
        WHERE id(n)=${id} and w.realm="${realm}" 
        RETURN n,r,x
      `);

      const stateGroups = records.reduce((acc, record) => {
        const state = record.get('r').properties;
        const group = record.get('x').properties;
        const stateId = record.get('r').identity.low;
        const groupId = record.get('x').identity.low;

        if (!acc[stateId]) {
          acc[stateId] = {
            id: stateId,
            name: state.isDefault ? `${state.name} (Default)` : state.name, // Append "(Default)" if isDefault is true
            stateGroups: new Map(),
          };
        }

        // Only add group if it hasn't been added yet
        if (groupRequired && !acc[stateId].stateGroups.has(groupId)) {
          acc[stateId].stateGroups.set(groupId, {
            id: groupId,
            ...group,
          });
        }

        return acc;
      }, {});

      // Convert Map to array and format final response
      const data = {
        workflowId: id,
        states: Object.entries(stateGroups).map(([stateId, state]: [string, any]) => ({
          id: parseInt(stateId),
          name: state.name,
          ...(groupRequired && { stateGroups: Array.from(state.stateGroups.values()) }),
        })),
      };

      return data;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findAllStatesOfWorkflows(id: number) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const { records } = await this.neo4jService.read(`
        MATCH (w:WorkSpaces {isDeleted:false})-[:PARENT_OF*0..]->(n:WorkFlow {isDeleted:false})-[:PARENT_OF*0..]->(r:State {isDeleted:false}) 
        WHERE id(n)=${id} and w.realm="${realm}" 
        RETURN n,r
      `);

      const states = records.reduce((acc, record) => {
        const state = record.get('r').properties;
        const stateId = record.get('r').identity.low;

        if (!acc[stateId]) {
          acc[stateId] = {
            id: stateId,
            name: state.isDefault ? `${state.name} (Default)` : state.name, // Append "(Default)" if isDefault is true
          };
        }

        return acc;
      }, {});

      const data = {
        workflowId: +id,
        states: Object.entries(states).map(([stateId, state]: [string, any]) => ({
          id: parseInt(stateId),
          name: state.name,
        })),
      };

      return data;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findAllStatesOfWorkSpace(id: number) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const { records } = await this.neo4jService.read(`
        MATCH (w:WorkSpaces {isDeleted:false})-[:PARENT_OF]->(w1:WorkSpace {isDeleted:false})-[:PARENT_OF*0..]->(n:WorkFlow {isDeleted:false})-[:PARENT_OF*0..]->(r:State {isDeleted:false}) 
        WHERE id(w1)=${id} and w.realm="${realm}" 
        RETURN w1,r
      `);

      const states = records.reduce((acc, record) => {
        const state = record.get('r').properties;
        const stateId = record.get('r').identity.low;

        if (!acc[stateId]) {
          acc[stateId] = {
            id: stateId,
            name: state.isDefault ? `${state.name} (Default)` : state.name, // Append "(Default)" if isDefault is true
          };
        }

        return acc;
      }, {});

      const data = {
        workSpaceId: +id,
        states: Object.entries(states).map(([stateId, state]: [string, any]) => ({
          id: parseInt(stateId),
          name: state.name,
        })),
      };

      return data;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
