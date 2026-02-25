import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateCallInput, UpdateCallInput, RelOutInput, CallChannel } from 'src/graphql/gql-types';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { OrganizationService } from 'src/organization/create-subtree/organization.service';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ClassificationService } from 'src/classification/classification.service';
import { HttpException, HttpStatus, Inject, Injectable, NotFoundException, ConflictException, forwardRef, Logger } from '@nestjs/common';

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import {
  convertDateTimesInObjectToOtherTimeZone,
  convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted,
  getCurrentTimeForTimeZone,
  toUTCLocalDateTime,
} from 'src/common/func/common.func';

import { ConfigService } from '@nestjs/config';
const DOMParser = require('dom-parser');

import {
  sendCallNotification,
  sendTaskNotification,
  sendTaskNotificationEmail,
} from 'src/common/notification/notification.send.func';
import { NotificationChannel, NotificationTopic, NotificationUserType } from 'src/common/const/notification.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { DmnService } from 'src/dmn/dmn.service';
import { SlaService } from 'src/sla/sla.service';

import { InjectQueue } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { Queue } from 'bull';

import { v4 as uuidv4 } from 'uuid';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { CallRepository } from '../repositories/call.repository';
import { TaskOgm } from 'src/task/entities/task.entity';
import { TaskOGMRepository } from 'src/task/repositories/V1/task.ogm.repository';
import { FileUploadDto, FileUploadWithLinksDto } from '../dto/create-task.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

function generateUuid() {
  return uuidv4();
}

/**
 * Task ogm Service
 */
@Injectable()
export class CallService {
  private readonly logger = new Logger(CallService.name);
  /**
   * Constructor for CallService
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly organizationService: OrganizationService,
    private readonly workSpaceService: WorkSpaceService,
    private readonly classificationService: ClassificationService,
    @Inject(forwardRef(() => DmnService))
    private readonly dmnService: DmnService,
    private readonly slaService: SlaService,
    private readonly callRepository: CallRepository,
    private readonly taskOGMRepository: TaskOGMRepository,
    private readonly configService: ConfigService,
    private readonly kafkaService: NestKafkaService,
  ) { }

  /**
   * Helper method to prepare relationship data for virtual node creation
   * Only processes: requestedBy, requestedSpaceTo, requestedSpaceFrom, requestedComponent, createdBy, assignee
   */
  private prepareRelationshipDataForVirtualNodes(createCallInput: CreateCallInput) {
    const relationshipData = {};

    // Prepare data for virtual node creation if needed
    if (createCallInput.requestedBy?.length > 0) {
      relationshipData['requestedBy'] = createCallInput.requestedBy.map((user) => ({
        id: user.id,
        label: user.label || ['User'],
      }));
    }

    if (createCallInput.createdBy?.length > 0) {
      relationshipData['createdBy'] = createCallInput.createdBy.map((user) => ({
        id: user.id,
        label: user.label || ['User'],
      }));
    }

    if (createCallInput.assignee?.length > 0) {
      relationshipData['assignee'] = createCallInput.assignee.map((user) => ({
        id: user.id,
        label: user.label || ['User'],
      }));
    }

    if (createCallInput.requestedSpaceTo?.length > 0) {
      relationshipData['requestedSpaces'] = createCallInput.requestedSpaceTo.map((space) => ({
        id: space.id,
        label: ['Space'],
      }));
    }

    if (createCallInput.requestedSpaceFrom?.length > 0) {
      // Add requestedSpaceFrom to the same array or create a separate one if needed
      if (!relationshipData['requestedSpaces']) {
        relationshipData['requestedSpaces'] = [];
      }
      relationshipData['requestedSpaces'].push(
        ...createCallInput.requestedSpaceFrom.map((space) => ({
          id: space.id,
          label: ['Space'],
        })),
      );
    }

    if (createCallInput.requestedComponent?.length > 0) {
      relationshipData['requestedComponents'] = createCallInput.requestedComponent.map((component) => ({
        id: component.id,
        label: component.label || ['Component'],
      }));
    }

    return relationshipData;
  }

  /**
   * Helper method to get call type properties for virtual node creation
   * Only for: requestedBy, requestedSpaceTo, requestedSpaceFrom, requestedComponent, createdBy, assignee
   */
  private async getCallTypeProperties(header) {
    const basicCallTypeProperties = {
      requestedBy: {
        relNodeLabel: 'User',
        variableName: 'requestedBy',
        foreignUrl: 'USER_URL',
        urlType: 'GET',
      },
      createdBy: {
        relNodeLabel: 'User',
        variableName: 'createdBy',
        foreignUrl: 'USER_URL',
        urlType: 'GET',
      },
      assignee: {
        relNodeLabel: 'User',
        variableName: 'assignee',
        foreignUrl: 'USER_URL',
        urlType: 'GET',
      },
      requestedSpaces: {
        relNodeLabel: 'FacilityStructure',
        variableName: 'requestedSpaces',
        foreignUrl: 'GET_STRUCTURE_URL',
        urlType: 'POST',
      },
      requestedComponents: {
        relNodeLabel: 'Component',
        variableName: 'requestedComponents',
        foreignUrl: 'GET_COMPONENT_URL',
        urlType: 'GET',
      },
    };

    return basicCallTypeProperties;
  }

  /**
   * Create a new call using OGM
   */
  async createCall(createCallInput: CreateCallInput, header) {
    let createdCall = null;

    try {
      const taskEntity = new TaskOgm();

      // Generate call sequence number
      const { realm, user:sessionUser } = header;
      //realm='SIGNUMDEMO' //test için (realm gelmiyordu)
      const callSequenceNumber = await this.callRepository.generateCallSequence(realm);

      //  C0000001
      const code = `C${callSequenceNumber.toString().padStart(7, '0')}`;
      const no = callSequenceNumber;

      const channel = createCallInput.channel || CallChannel.PHONE;
      const isPhoneOrManual = channel === CallChannel.PHONE || channel === CallChannel.MANUAL;

      const callData = {
        description: createCallInput.description,
        appointmentDate: createCallInput.appointmentDate ? toUTCLocalDateTime(createCallInput.appointmentDate) : null,
        patientFullName: createCallInput.patientFullName,
        patientProtocolNumber: createCallInput.patientProtocolNumber,
        callCode: createCallInput.callCode,
        voiceRecordId: createCallInput.voiceRecordId,
        DNIS: createCallInput.DNIS,
        ANI: createCallInput.ANI,
        IVRDigits: createCallInput.IVRDigits,
        resultCode: createCallInput.resultCode,
        status: createCallInput.status || 'OPEN',
        direction: createCallInput.direction || 'INBOUND',
        channel: channel,
        hasAssignedToUser: isPhoneOrManual,
        contactNumber: createCallInput.contactNumber,
        key: generateUuid(),
        trId: generateUuid(),
        code: code,
        no: no,
      };

      const createdById = createCallInput?.createdBy?.[0]?.id;
      const defaultWorkspace = createdById
        ? await this.workSpaceService.getDefaultWorkSpaceOfUser(createdById, realm)
        : null;
      const defaultWorkspaceId = defaultWorkspace?.id;

      // Create the call using OGM
      createdCall = await this.callRepository.createCall(callData);

      // Prepare assignee data for later use in notifications
      let assigneeData = null;
      if (isPhoneOrManual && createCallInput.createdBy?.length > 0) {
        assigneeData = createCallInput.createdBy;
      } else if (createCallInput.assignee?.length > 0) {
        assigneeData = createCallInput.assignee;
      }

      // Handle relationships if provided
      // Virtual nodes will be created only for: requestedBy, requestedSpaceTo, requestedSpaceFrom, requestedComponent, createdBy, assignee
      if (
        createCallInput.requestedBy?.length > 0 ||
        createCallInput.requestedSpaceTo?.length > 0 ||
        createCallInput.requestedSpaceFrom?.length > 0 ||
        createCallInput.requestedComponent?.length > 0 ||
        createCallInput.issueRequestType?.length > 0 ||
        createCallInput.createdBy?.length > 0 ||
        createCallInput.assignee?.length > 0 ||
        createCallInput.taskId ||
        createCallInput.disputeTaskId
      ) {
        try {
          // First, prepare relationship data for virtual node creation (only for specific types)
          // Create a modified input for assignee logic
          const modifiedInput = { ...createCallInput };

          // If channel is PHONE or MANUAL, use createdBy as assignee
          if (isPhoneOrManual && createCallInput.createdBy?.length > 0) {
            modifiedInput.assignee = createCallInput.createdBy;
          }

          const relationshipData = this.prepareRelationshipDataForVirtualNodes(modifiedInput);

          // Get call type properties for virtual node creation
          const callTypeProperties = await this.getCallTypeProperties(header);

          // Use virtualNodeControlAndCreate to ensure nodes exist before creating relationships
          let processedRelationshipData = {};
          if (Object.keys(relationshipData).length > 0) {
            const relOutInput: RelOutInput = {
              createTaskRelationsOutInput: relationshipData,
              taskTypeRelationOuts: callTypeProperties,
            };

            try {
              processedRelationshipData = await this.taskOGMRepository.virtualNodeControlAndCreate(relOutInput, header);
              console.log('Virtual nodes created/verified for call relationships:', processedRelationshipData);
            } catch (virtualNodeError) {
              console.warn(
                'Warning: Virtual node creation failed, proceeding with direct relationships:',
                virtualNodeError,
              );
              // Continue with original relationship creation if virtual node creation fails
              processedRelationshipData = relationshipData;
            }
          }

          const relationships = {};

          // Add createdBy relationship - using processed data from virtualNodeControlAndCreate
          if (processedRelationshipData['createdBy']?.length > 0) {
            relationships['createdBy'] = {
              connect: processedRelationshipData['createdBy'].map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else if (createCallInput.createdBy?.length > 0) {
            // Fallback to original data if virtual node processing didn't return data
            relationships['createdBy'] = {
              connect: createCallInput.createdBy.map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add assignee relationship - using processed data from virtualNodeControlAndCreate
          // assigneeData is already defined above

          if (processedRelationshipData['assignee']?.length > 0) {
            relationships['assignee'] = {
              connect: processedRelationshipData['assignee'].map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else if (assigneeData?.length > 0) {
            // Fallback to original data if virtual node processing didn't return data
            relationships['assignee'] = {
              connect: assigneeData.map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add taskId relationship
          if (createCallInput.taskId) {
            relationships['task'] = {
              connect: [
                {
                  where: { node: { id: +createCallInput.taskId } },
                  edge: {
                    createdAt: taskEntity?.createdAt,
                    isDeleted: false,
                    isCanceled: false,
                    isRepeatedly: createCallInput.isRepeatCall === true ? true : false,
                  },
                },
              ],
            };
          }

          // Add disputeTaskId relationship with HAS_DISPUTE when channel is DISPUTE
          if (createCallInput.disputeTaskId && channel === CallChannel.DISPUTE) {
            try {
              await this.callRepository.createDisputeRelationship(
                +createCallInput.disputeTaskId,
                createdCall.calls[0].uid,
                taskEntity?.createdAt
              );
              console.log(`Created HAS_DISPUTE relationship from task ${createCallInput.disputeTaskId} to call ${createdCall.calls[0].uid}`);
            } catch (disputeError) {
              console.error('Error creating HAS_DISPUTE relationship:', disputeError);
            }
          }

          // Add requestedBy relationship (users) - using processed data from virtualNodeControlAndCreate
          if (processedRelationshipData['requestedBy']?.length > 0) {
            relationships['requestedBy'] = {
              connect: processedRelationshipData['requestedBy'].map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else if (createCallInput.requestedBy?.length > 0) {
            // Fallback to original data if virtual node processing didn't return data
            relationships['requestedBy'] = {
              connect: createCallInput.requestedBy.map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add requestedSpaceTo relationship using processed data
          // Add requestedSpaceTo relationship using processed data
          if (processedRelationshipData['requestedSpaces']?.length > 0) {
            // Filter for requestedSpaceTo specifically if needed
            const requestedSpacesToData = processedRelationshipData['requestedSpaces'].filter((space) =>
              createCallInput.requestedSpaceTo?.some((inputSpace) => inputSpace.id === space.id),
            );
            if (requestedSpacesToData.length > 0) {
              relationships['requestedSpaceTo'] = {
                connect: requestedSpacesToData.map((space) => ({
                  where: { node: { referenceId: space.id } },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                })),
              };
            }
          } else if (createCallInput.requestedSpaceTo?.length > 0) {
            // Fallback to original data
            relationships['requestedSpaceTo'] = {
              connect: createCallInput.requestedSpaceTo.map((space) => ({
                where: { node: { referenceId: space.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add requestedSpaceFrom relationship using processed data
          if (processedRelationshipData['requestedSpaces']?.length > 0) {
            // Filter for requestedSpaceFrom specifically if needed
            const requestedSpacesFromData = processedRelationshipData['requestedSpaces'].filter((space) =>
              createCallInput.requestedSpaceFrom?.some((inputSpace) => inputSpace.id === space.id),
            );
            if (requestedSpacesFromData.length > 0) {
              relationships['requestedSpaceFrom'] = {
                connect: requestedSpacesFromData.map((space) => ({
                  where: { node: { referenceId: space.id } },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                })),
              };
            }
          } else if (createCallInput.requestedSpaceFrom?.length > 0) {
            // Fallback to original data
            relationships['requestedSpaceFrom'] = {
              connect: createCallInput.requestedSpaceFrom.map((space) => ({
                where: { node: { referenceId: space.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add requestedComponent relationship using processed data
          if (processedRelationshipData['requestedComponents']?.length > 0) {
            relationships['requestedComponent'] = {
              connect: processedRelationshipData['requestedComponents'].map((component) => ({
                where: { node: { referenceId: component.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else if (createCallInput.requestedComponent?.length > 0) {
            // Fallback to original data
            relationships['requestedComponent'] = {
              connect: createCallInput.requestedComponent.map((component) => ({
                where: { node: { referenceId: component.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add issueRequestType relationship (this doesn't need virtual node creation)
          if (createCallInput.issueRequestType?.length > 0) {
            relationships['issueRequestType'] = {
              connect: createCallInput.issueRequestType.map((issueType) => ({
                where: { node: { code: issueType } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }

          // Add workspace relationship to default workspace
          if (defaultWorkspaceId) {
            relationships['workSpace'] = {
              connect: [
                {
                  where: { node: { id: +defaultWorkspaceId } },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                },
              ],
            };
          }

          // Create relationships - if this fails, we'll rollback by deleting the call
          if (Object.keys(relationships).length > 0) {
            await this.callRepository.createCallRelationships(createdCall.calls[0].uid, relationships);
          }
        } catch (relationshipError) {
          console.error('Error creating call relationships, rolling back call creation:', relationshipError);

          // Delete the created call since relationship creation failed
          try {
            await this.callRepository.updateCall(createdCall.calls[0].uid, { isDeleted: true });
          } catch (deleteError) {
            console.error('Error deleting call during rollback:', deleteError);
          }

          // Re-throw the original relationship error
          throw relationshipError;
        }
      }

      // Handle AppointmentTask creation if appointmentDate and appointmentTask data exist
      if (createCallInput.appointmentDate && createCallInput.appointmentTask) {
        try {
          // Prepare appointmentTask data with the appointmentDate from createCallInput
          const appointmentTaskData = {
            ...createCallInput.appointmentTask,
            appointmentDate: createCallInput.appointmentDate
              ? toUTCLocalDateTime(createCallInput.appointmentDate)
              : null,
          };

          // Create AppointmentTask node and relationship
          const appointmentTaskResult = await this.callRepository.createAppointmentTaskAndRelationship(
            createdCall.calls[0].uid,
            appointmentTaskData,
            taskEntity?.createdAt
          );

          this.logger.log(`Successfully created AppointmentTask for call ${createdCall.calls[0].uid}`);
        } catch (appointmentTaskError) {
          this.logger.error('Failed to create AppointmentTask:', appointmentTaskError);
          // Continue without throwing error to not block call creation
        }
      }

      // Fetch the created call with all fields including id
      const createdCallWithId = await this.callRepository.findCallById(createdCall.calls[0].uid);

      // Send notification for call creation
      try {
        const notificationPayload = {
          call: {
            id: createdCallWithId?.id,
            callCode: createdCall?.calls?.[0]?.code,
            uid: createdCall?.calls?.[0]?.uid,
            description: createCallInput?.description,
            channel: channel,
            status: callData.status,
            direction: callData.direction,
            createdAt: createdCall.calls[0].createdAt,
          },
        };

        await sendCallNotification(
          this.kafkaService,
          NotificationTopic.CALL_CREATED,
          [], // Empty user array - notification will be sent to all connected users or handled by notification service
          'call_created',
          notificationPayload,
        );

      } catch (notificationError) {
        this.logger.error('Failed to send call creation notification:', notificationError);
      }

      return [createdCallWithId];
    } catch (error) {
      console.error('Error creating call:', error);
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to create call',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Update an existing call using OGM
   */
  async updateCall(updateCallInput: UpdateCallInput, header) {
    try {
      const taskEntity = new TaskOgm();
      // Check if call exists
      const existingCall = await this.callRepository.findCallById(updateCallInput.uid);

      if (!existingCall) {
        throw new NotFoundException(`Call with ID ${updateCallInput.uid} not found`);
      }

      // Race condition check for assignee
      if (updateCallInput.assignee?.length > 0) {
        // Check if call is already assigned to someone else
        if (existingCall.hasAssignedToUser) {
          // Get current assignee if exists
          const currentAssigneeIds = existingCall.assigneeConnection?.edges?.map(edge => edge.node.referenceId) || [];
          const newAssigneeIds = updateCallInput.assignee.map(a => a.id);

          // Check if trying to assign to a different user
          const isDifferentUser = newAssigneeIds.some(newId => !currentAssigneeIds.includes(newId));

          if (isDifferentUser && currentAssigneeIds.length > 0) {
            this.logger.warn(`Attempt to reassign call ${updateCallInput.uid} from user ${currentAssigneeIds[0]} to ${newAssigneeIds[0]}`);
            throw new ConflictException('Call is already assigned to another user');
          }
        }
      }

      // Prepare update data
      const updateData = {};

      // Update basic properties
      if (updateCallInput.description !== undefined) {
        updateData['description'] = updateCallInput.description;
      }

      if (updateCallInput.appointmentDate !== undefined) {
        updateData['appointmentDate'] = updateCallInput.appointmentDate
          ? toUTCLocalDateTime(updateCallInput.appointmentDate)
          : null;
      }

      if (updateCallInput.patientFullName !== undefined) {
        updateData['patientFullName'] = updateCallInput.patientFullName;
      }

      if (updateCallInput.patientProtocolNumber !== undefined) {
        updateData['patientProtocolNumber'] = updateCallInput.patientProtocolNumber;
      }

      if (updateCallInput.callCode !== undefined) {
        updateData['callCode'] = updateCallInput.callCode;
      }

      if (updateCallInput.voiceRecordId !== undefined) {
        updateData['voiceRecordId'] = updateCallInput.voiceRecordId;
      }

      if (updateCallInput.DNIS !== undefined) {
        updateData['DNIS'] = updateCallInput.DNIS;
      }

      if (updateCallInput.ANI !== undefined) {
        updateData['ANI'] = updateCallInput.ANI;
      }

      if (updateCallInput.resultCode !== undefined) {
        updateData['resultCode'] = updateCallInput.resultCode;
      }

      if (updateCallInput.status !== undefined) {
        updateData['status'] = updateCallInput.status;
      }

      if (updateCallInput.direction !== undefined) {
        updateData['direction'] = updateCallInput.direction;
      }

      if (updateCallInput.channel !== undefined) {
        updateData['channel'] = updateCallInput.channel;
      }

      // Set hasAssignedToUser based on assignee presence
      if (updateCallInput.assignee !== undefined) {
        updateData['hasAssignedToUser'] = updateCallInput.assignee?.length > 0;
      }

      if (updateCallInput.contactNumber !== undefined) {
        updateData['contactNumber'] = updateCallInput.contactNumber;
      }

      // Use atomic update with condition to prevent race conditions
      let updatedCall;
      if (updateCallInput.assignee?.length > 0) {
        // For assignee updates, use atomic update with current hasAssignedToUser state as condition
        const condition = { hasAssignedToUser: existingCall.hasAssignedToUser };
        const atomicResult = await this.callRepository.atomicUpdateWithCondition(
          updateCallInput.uid,
          updateData,
          condition
        );

        if (!atomicResult.updated) {
          this.logger.warn(`Race condition detected: Call ${updateCallInput.uid} was modified by another user during assignment`);
          throw new ConflictException('Call was modified by another user. Please refresh and try again.');
        }

        updatedCall = { calls: [atomicResult.call] };
      } else {
        // For non-assignee updates, use regular update
        updatedCall = await this.callRepository.updateCall(updateCallInput.uid, updateData);
      }

      // Handle relationship updates
      const relationships = {};

      // Check if we need virtual node creation for any relationships (only if they have actual data)
      const needsVirtualNodeCreation =
        (updateCallInput.requestedBy !== undefined && updateCallInput.requestedBy?.length > 0) ||
        (updateCallInput.requestedSpaceTo !== undefined && updateCallInput.requestedSpaceTo?.length > 0) ||
        (updateCallInput.requestedSpaceFrom !== undefined && updateCallInput.requestedSpaceFrom?.length > 0) ||
        (updateCallInput.requestedComponent !== undefined && updateCallInput.requestedComponent?.length > 0) ||
        (updateCallInput.assignee !== undefined && updateCallInput.assignee?.length > 0);

      let processedRelationshipData = {};

      if (needsVirtualNodeCreation) {
        try {
          // Prepare relationship data for virtual node creation (similar to createCall)
          const relationshipData = {};

          // Prepare data for virtual node creation if needed (only for non-empty arrays)
          if (updateCallInput.requestedBy?.length > 0) {
            relationshipData['requestedBy'] = updateCallInput.requestedBy.map((user) => ({
              id: user.id,
              label: user.label || ['User'],
            }));
          }

          if (updateCallInput.assignee?.length > 0) {
            relationshipData['assignee'] = updateCallInput.assignee.map((user) => ({
              id: user.id,
              label: user.label || ['User'],
            }));
          }

          if (updateCallInput.requestedSpaceTo?.length > 0) {
            relationshipData['requestedSpaces'] = updateCallInput.requestedSpaceTo.map((space) => ({
              id: space.id,
              label: ['Space'],
            }));
          }

          if (updateCallInput.requestedSpaceFrom?.length > 0) {
            // Add requestedSpaceFrom to the same array or create a separate one if needed
            if (!relationshipData['requestedSpaces']) {
              relationshipData['requestedSpaces'] = [];
            }
            relationshipData['requestedSpaces'].push(
              ...updateCallInput.requestedSpaceFrom.map((space) => ({
                id: space.id,
                label: ['Space'],
              })),
            );
          }

          if (updateCallInput.requestedComponent?.length > 0) {
            relationshipData['requestedComponents'] = updateCallInput.requestedComponent.map((component) => ({
              id: component.id,
              label: component.label || ['Component'],
            }));
          }

          // Get call type properties for virtual node creation
          const callTypeProperties = await this.getCallTypeProperties(header);

          // Use virtualNodeControlAndCreate to ensure nodes exist before creating relationships
          if (Object.keys(relationshipData).length > 0) {
            const relOutInput: RelOutInput = {
              createTaskRelationsOutInput: relationshipData,
              taskTypeRelationOuts: callTypeProperties,
            };

            try {
              processedRelationshipData = await this.taskOGMRepository.virtualNodeControlAndCreate(relOutInput, header);
              console.log('Virtual nodes created/verified for call update relationships:', processedRelationshipData);
            } catch (virtualNodeError) {
              console.warn(
                'Warning: Virtual node creation failed during update, proceeding with direct relationships:',
                virtualNodeError,
              );
              // Continue with original relationship creation if virtual node creation fails
              processedRelationshipData = relationshipData;
            }
          }
        } catch (error) {
          console.warn(
            'Warning: Virtual node preparation failed during update, proceeding with direct relationships:',
            error,
          );
        }
      }

      // Update taskId relationship
      if (updateCallInput.taskId !== undefined) {
        if (updateCallInput.taskId) {
          relationships['task'] = {
            connect: [
              {
                where: { node: { id: +updateCallInput.taskId } },
                edge: {
                  createdAt: taskEntity?.createdAt,
                  isDeleted: false,
                  isCanceled: false,
                  isRepeatedly: updateCallInput.isRepeatCall === true ? true : false,
                },
              },
            ],
          };
        } else {
          // Empty value means remove all connections (soft delete)
          relationships['task'] = {};
        }
      }
      // If taskId is undefined, don't modify existing relationships

      // Update disputeTaskId relationship with HAS_DISPUTE when channel is DISPUTE
      if (updateCallInput.disputeTaskId !== undefined) {
        if (updateCallInput.disputeTaskId && updateCallInput.channel === CallChannel.DISPUTE) {
          // Task -> Call relationship with HAS_DISPUTE
          // This creates a relationship FROM task TO call (reverse direction)
          try {
            await this.callRepository.createDisputeRelationship(
              +updateCallInput.disputeTaskId,
              updateCallInput.uid,
              taskEntity?.createdAt
            );
            console.log(`Updated HAS_DISPUTE relationship from task ${updateCallInput.disputeTaskId} to call ${updateCallInput.uid}`);
          } catch (disputeError) {
            console.error('Error updating HAS_DISPUTE relationship:', disputeError);
            // Continue without throwing error to not block call update
          }
        }
        // Note: If disputeTaskId is empty or channel is not DISPUTE, we might want to remove existing dispute relationships
        // This can be implemented later if needed
      }

      // Update requestedBy relationship - using processed data from virtualNodeControlAndCreate
      if (updateCallInput.requestedBy !== undefined) {
        if (updateCallInput.requestedBy?.length > 0) {
          if (processedRelationshipData['requestedBy']?.length > 0) {
            relationships['requestedBy'] = {
              connect: processedRelationshipData['requestedBy'].map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else {
            // Fallback to original data if virtual node processing didn't return data
            relationships['requestedBy'] = {
              connect: updateCallInput.requestedBy.map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['requestedBy'] = {};
        }
      }
      // If requestedBy is undefined, don't modify existing relationships

      // Update assignee relationship - using processed data from virtualNodeControlAndCreate
      if (updateCallInput.assignee !== undefined) {
        if (updateCallInput.assignee?.length > 0) {
          if (processedRelationshipData['assignee']?.length > 0) {
            relationships['assignee'] = {
              connect: processedRelationshipData['assignee'].map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else {
            // Fallback to original data if virtual node processing didn't return data
            relationships['assignee'] = {
              connect: updateCallInput.assignee.map((user) => ({
                where: { node: { referenceId: user.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['assignee'] = {};
        }
      }
      // If assignee is undefined, don't modify existing relationships

      // Update requestedSpaceTo relationship - using processed data from virtualNodeControlAndCreate
      if (updateCallInput.requestedSpaceTo !== undefined) {
        if (updateCallInput.requestedSpaceTo?.length > 0) {
          if (processedRelationshipData['requestedSpaces']?.length > 0) {
            // Filter for requestedSpaceTo specifically if needed
            const requestedSpacesToData = processedRelationshipData['requestedSpaces'].filter((space) =>
              updateCallInput.requestedSpaceTo?.some((inputSpace) => inputSpace.id === space.id),
            );
            if (requestedSpacesToData.length > 0) {
              relationships['requestedSpaceTo'] = {
                connect: requestedSpacesToData.map((space) => ({
                  where: { node: { referenceId: space.id } },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                })),
              };
            }
          } else {
            // Fallback to original data
            relationships['requestedSpaceTo'] = {
              connect: updateCallInput.requestedSpaceTo.map((space) => ({
                where: { node: { referenceId: space.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['requestedSpaceTo'] = {};
        }
      }
      // If requestedSpaceTo is undefined, don't modify existing relationships

      // Update requestedSpaceFrom relationship - using processed data from virtualNodeControlAndCreate
      if (updateCallInput.requestedSpaceFrom !== undefined) {
        if (updateCallInput.requestedSpaceFrom?.length > 0) {
          if (processedRelationshipData['requestedSpaces']?.length > 0) {
            // Filter for requestedSpaceFrom specifically if needed
            const requestedSpacesFromData = processedRelationshipData['requestedSpaces'].filter((space) =>
              updateCallInput.requestedSpaceFrom?.some((inputSpace) => inputSpace.id === space.id),
            );
            if (requestedSpacesFromData.length > 0) {
              relationships['requestedSpaceFrom'] = {
                connect: requestedSpacesFromData.map((space) => ({
                  where: { node: { referenceId: space.id } },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                })),
              };
            }
          } else {
            // Fallback to original data
            relationships['requestedSpaceFrom'] = {
              connect: updateCallInput.requestedSpaceFrom.map((space) => ({
                where: { node: { referenceId: space.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['requestedSpaceFrom'] = {};
        }
      }
      // If requestedSpaceFrom is undefined, don't modify existing relationships

      // Update requestedComponent relationship - using processed data from virtualNodeControlAndCreate
      if (updateCallInput.requestedComponent !== undefined) {
        if (updateCallInput.requestedComponent?.length > 0) {
          if (processedRelationshipData['requestedComponents']?.length > 0) {
            relationships['requestedComponent'] = {
              connect: processedRelationshipData['requestedComponents'].map((component) => ({
                where: { node: { referenceId: component.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          } else {
            // Fallback to original data
            relationships['requestedComponent'] = {
              connect: updateCallInput.requestedComponent.map((component) => ({
                where: { node: { referenceId: component.id } },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              })),
            };
          }
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['requestedComponent'] = {};
        }
      }
      // If requestedComponent is undefined, don't modify existing relationships

      // Update issueRequestType relationship
      if (updateCallInput.issueRequestType !== undefined) {
        if (updateCallInput.issueRequestType?.length > 0) {
          relationships['issueRequestType'] = {
            connect: updateCallInput.issueRequestType.map((issueType) => ({
              where: { node: { code: issueType } },
              edge: {
                isDeleted: false,
                isCanceled: false,
              },
            })),
          };
        } else {
          // Empty array means remove all connections (soft delete)
          relationships['issueRequestType'] = {};
        }
      }
      // If issueRequestType is undefined, don't modify existing relationships

      // Apply relationship updates if any (with soft delete support)
      // Only send relationships that actually need to be updated
      if (Object.keys(relationships).length > 0) {
        this.logger.log(`Updating relationships for call ${updateCallInput.uid}:`, Object.keys(relationships));
        await this.callRepository.createCallRelationshipsWithSoftDelete(updateCallInput.uid, relationships);
      } else {
        this.logger.log(`No relationship updates needed for call ${updateCallInput.uid}`);
      }

      // Handle AppointmentTask creation if appointmentDate and appointmentTask data exist
      if (updateCallInput.appointmentTask?.appointmentDate) {
        try {
          // Prepare appointmentTask data with the appointmentDate from updateCallInput
          const appointmentTaskData = {
            ...updateCallInput.appointmentTask,
            appointmentDate: updateCallInput.appointmentTask.appointmentDate
              ? toUTCLocalDateTime(updateCallInput.appointmentTask.appointmentDate)
              : null,
          };

          // Create AppointmentTask node and relationship
          const appointmentTaskResult = await this.callRepository.createAppointmentTaskAndRelationship(
            updateCallInput.uid,
            appointmentTaskData,
            taskEntity?.createdAt
          );

          this.logger.log(`Successfully created AppointmentTask for call ${updateCallInput.uid}`);
        } catch (appointmentTaskError) {
          this.logger.error('Failed to create AppointmentTask:', appointmentTaskError);
          // Continue without throwing error to not block call update
        }
      }

      // Send notification for call assignment
      if (updateCallInput.assignee !== undefined && updateCallInput.assignee?.length > 0) {
        try {
          const notificationPayload = {
            call: {
              id: existingCall?.id,
              callCode: existingCall?.code,
              uid: updateCallInput.uid,
              description: existingCall?.description,
              channel: existingCall?.channel,
              status: updateCallInput.status || existingCall?.status,
              direction: existingCall?.direction,
              assignee: updateCallInput.assignee,
              updatedAt: taskEntity?.createdAt,
            },
          };

          await sendCallNotification(
            this.kafkaService,
            NotificationTopic.CALL_ASSIGNED,
            [], // Empty user array - notification will be sent to all connected users or handled by notification service
            'call_assigned',
            notificationPayload,
          );

        } catch (notificationError) {
          this.logger.error('Failed to send call assignment notification:', notificationError);
        }
      }

      // Send notification for call status update
      if (updateCallInput.status !== undefined && updateCallInput.status !== existingCall.status) {
        try {
          const notificationPayload = {
            call: {
              id: existingCall?.id,
              callCode: existingCall?.code,
              uid: updateCallInput.uid,
              description: existingCall?.description,
              channel: existingCall?.channel,
              status: updateCallInput.status,
              previousStatus: existingCall?.status,
              direction: existingCall?.direction,
              updatedAt: taskEntity?.createdAt,
            },
          };

          await sendCallNotification(
            this.kafkaService,
            NotificationTopic.CALL_STATUS_UPDATED,
            [], // Empty user array - notification will be sent to all connected users or handled by notification service
            'call_status_updated',
            notificationPayload,
          );

        } catch (notificationError) {
          this.logger.error('Failed to send call status update notification:', notificationError);
        }
      }

      return [updatedCall.calls?.[0] || existingCall];
    } catch (error) {
      console.error('Error updating call:', error);

      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update call',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async addFiles(callId: string, callKey: string, files: FileUploadDto, header) {
    return await this.callRepository.addFiles(callId, callKey, files, header);
  }

  async setJobIdToAppointmentTask(params: IdentifierLabelDto, header) {
    return await this.callRepository.setJobIdToAppointmentTask(params, header)
  }

  async connectCallToExistingAppointmentTask(callUid: string, taskCode: string) {
    return await this.callRepository.connectCallToExistingAppointmentTask(callUid, taskCode);
  }
}
