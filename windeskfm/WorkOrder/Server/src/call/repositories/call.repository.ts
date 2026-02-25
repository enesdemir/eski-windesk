import { Injectable, Inject, Logger, forwardRef, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { v4 as uuidv4 } from 'uuid';
import { OgmService } from 'src/ogm/ogm.service';
import { CallModelClass } from '../model/call.model';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { TaskOgm } from 'src/task/entities/task.entity';
import { getCurrentTimeForTimeZone, getCurrentTimeForTimeZoneDateTime, toUTCLocalDateTime } from 'src/common/func/common.func';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { BaseFormdataObjectOgm } from 'src/common/baseobject/base.formdata.object';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { I18nService } from 'nestjs-i18n';
import { there_is_no_call, there_is_no_call_object } from 'src/common/const/custom.call.error';
import { CustomCallError } from 'src/common/const/custom.call.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
const FormData = require('form-data');

function generateUuid() {
  return uuidv4();
}

@Injectable()
export class CallRepository extends CallModelClass {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
    public readonly httpService: HttpRequestHandler,
    public readonly i18n: I18nService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  private logger = new Logger('CallOGMRepository');

  // Create a new call
  async createCall(callData: any) {
    try {
      const taskEntity = new TaskOgm();
      const Call = this.ogm.model('Call');
      const result = await Call.create({
        input: [
          {
            ...callData,
            key: generateUuid(),
            createdAt: taskEntity?.createdAt,
            updatedAt: taskEntity?.updatedAt,
            isActive: true,
            isCanceled: false,
            isDeleted: false,
          },
        ],
      });
      return result;
    } catch (error) {
      this.logger.error('Error creating call:', error);
      throw error;
    }
  }

  // Generate next call sequence number
  async generateCallSequence(realm: string) {
    try {
      const CallSequence = this.ogm.model('CallSequence');
      const result = await CallSequence.update({
        selectionSet: `
        {
          callSequences {
            callSequence(realm: "${realm}", key:"callSequence")
          }
        }
        `,
      });
      return result?.callSequences[0]?.callSequence[0];
    } catch (error) {
      this.logger.error('Error generating call sequence:', error);
      throw error;
    }
  }

  // Create relationships for a call
  async createCallRelationships(callId: string, relationships: any) {
    try {
      const Call = this.ogm.model('Call');
      const result = await Call.update({
        where: { uid: callId },
        update: relationships,
      });
      return result;
    } catch (error) {
      this.logger.error('Error creating call relationships:', error);
      throw error;
    }
  }

  // Update an existing call
  async updateCall(callId: string, updateData: any) {
    try {
      const taskEntity = new TaskOgm();
      const Call = this.ogm.model('Call');
      const result = await Call.update({
        where: { uid: callId },
        update: {
          ...updateData,
          updatedAt: taskEntity?.updatedAt,
        },
      });
      return result;
    } catch (error) {
      this.logger.error('Error updating call:', error);
      throw error;
    }
  }

  // Atomic update with condition check for race condition prevention
  async atomicUpdateWithCondition(callId: string, updateData: any, condition: any) {
    try {
      const taskEntity = new TaskOgm();
      const Call = this.ogm.model('Call');

      // First, check current state and update atomically
      const result = await Call.update({
        where: {
          uid: callId,
          isDeleted: false,
          ...condition  // Include condition in where clause for atomic check
        },
        update: {
          ...updateData,
          updatedAt: taskEntity?.updatedAt,
        },
      });

      // If no records were updated, it means the condition wasn't met
      const updated = result.calls && result.calls.length > 0;

      return {
        updated,
        call: updated ? result.calls[0] : null
      };
    } catch (error) {
      this.logger.error('Error in atomic update with condition:', error);
      throw error;
    }
  }

  // Find calls by criteria
  async findCalls(criteria: any = {}, selectionSet?: string) {
    try {
      const Call = this.ogm.model('Call');
      const result = await Call.find({
        where: {
          isDeleted: false,
          ...criteria,
        },
        ...(selectionSet && { selectionSet }),
      });
      return result;
    } catch (error) {
      this.logger.error('Error finding calls:', error);
      throw error;
    }
  }

  // Find a single call by ID
  async findCallById(callId: string, selectionSet?: string) {
    try {
      const calls = await this.findCalls({ uid: callId }, selectionSet);
      return calls.length > 0 ? calls[0] : null;
    } catch (error) {
      this.logger.error('Error finding call by ID:', error);
      throw error;
    }
  }

  // Soft delete existing relationships by marking them as deleted
  async softDeleteCallRelationships(callId: string, relationshipTypes: string[]) {
    try {
      this.logger.log(`Soft deleting relationships for call ${callId}: [${relationshipTypes.join(', ')}]`);

      if (relationshipTypes.length === 0) {
        this.logger.log(`No relationship types specified, skipping soft delete`);
        return true;
      }

      // Map service relationship names to actual Neo4j relationship types
      const relationshipTypeMapping = {
        requestedBy: 'CALL_REQUESTED_BY',
        assignee: 'CALL_ASSIGNED_TO',
        requestedSpaceTo: 'CALL_REQUESTEDSPACE_TO',
        requestedSpaceFrom: 'CALL_REQUESTEDSPACE_FROM',
        requestedComponent: 'CALL_REQUESTEDCOMPONENT',
        issueRequestType: 'CALL_ISSUEREQUESTTYPE',
        task: 'HAS_TASK',
        createdBy: 'CALL_CREATED_BY',
      };

      const neo4jRelationshipTypes = relationshipTypes
        .map((type) => relationshipTypeMapping[type])
        .filter((type) => type !== undefined);

      if (neo4jRelationshipTypes.length === 0) {
        this.logger.log(`No valid relationship types found in mapping, skipping soft delete`);
        return true;
      }

      // Create WHERE clause for specific relationship types
      const whereClause = neo4jRelationshipTypes.map((type) => `type(r) = '${type}'`).join(' OR ');

      const query = `
        MATCH (c:Call {uid: "${callId}"})-[r]->(n)
        WHERE ${whereClause}
        SET r.isDeleted = true
        RETURN count(r) as updatedCount
      `;

      this.logger.log(`Executing soft delete query: ${query}`);
      const result = await this.neo4jService.write(query);

      this.logger.log(
        `✅ Soft delete completed for call ${callId}. Updated ${result.records[0]?.get('updatedCount') || 0
        } relationships`,
      );
      return true;
    } catch (error) {
      this.logger.error('Error in soft delete:', error);
      throw error;
    }
  } 

  async checkCallRelationships(callId: string) {
    try {
      const query = `
        MATCH (c:Call {uid: "${callId}"})-[r]->(n)
        RETURN type(r) as relationshipType, r.isDeleted as isDeleted, count(r) as count
        ORDER BY relationshipType
      `;

      this.logger.log(`📊 Checking relationships for call ${callId}`);
      await this.neo4jService.write(query);
      return null;
    } catch (error) {
      this.logger.error('Error checking relationships:', error);
      throw error;
    }
  }

  // Create new relationships with soft delete support
  async createCallRelationshipsWithSoftDelete(callId: string, relationships: any) {
    try {
      this.logger.log(`🚀 Updating call relationships for ${callId}`);

      // First, soft delete all existing relationships
      await this.softDeleteCallRelationships(callId, Object.keys(relationships));

      // Then create new relationships
      const connectOnlyRelationships = {};
      for (const [key, value] of Object.entries(relationships)) {
        if (
          value &&
          typeof value === 'object' &&
          'connect' in value &&
          Array.isArray(value.connect) &&
          value.connect.length > 0
        ) {
          connectOnlyRelationships[key] = { connect: value.connect };
        }
      }

      if (Object.keys(connectOnlyRelationships).length > 0) {
        this.logger.log(`➕ Creating new relationships for: [${Object.keys(connectOnlyRelationships).join(', ')}]`);
        const Call = this.ogm.model('Call');
        const result = await Call.update({
          where: { uid: callId },
          update: connectOnlyRelationships,
        });

        this.logger.log(`✅ Successfully updated call relationships`);
        return result;
      }

      return null;
    } catch (error) {
      this.logger.error('Error updating call relationships:', error);
      throw error;
    }
  }

  async uploadFiles(formData: any, authorization: any) {
    try {
      const res = await this.httpService.post(process.env.MINIO_URL, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async addFiles(callId: string, callKey: string, files: any, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
          getCurrentTimeForTimeZone('UTC'),
        ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
          getCurrentTimeForTimeZoneDateTime('UTC'),
        ));

      const { authorization, realm, language, user } = header;

      const isCallExists = await this.neo4jService.findByIdAndFiltersWithoutError(+callId, [Neo4jLabelEnum.CALL], {
        isDeleted: false,
        isCanceled: false,
      });

      if (isCallExists.length == 0) {
        throw new HttpException(there_is_no_call_object(), 404);
      }

      if (files && files.length > 0) {
        const documents = [];

        for (const file of files) {
          if (file.fieldname == 'document') {
            const documentsFormdata = new FormData();
            const utf8_file_name = Buffer.from(file.originalname, 'binary').toString('utf-8');
            documentsFormdata.append('documents', file.buffer, { filename: utf8_file_name } as any);

            documentsFormdata.append('realmName', realm.toLowerCase());
            documentsFormdata.append('folderName', callKey + '/documents');

            const resDocuments: any = await this.uploadFiles(documentsFormdata, authorization);

            for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
              const documentObject = new BaseFormdataObjectOgm();
              documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
              documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
              documentObject['callKey'] = callKey;
              const createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
              documents.push(createdDocumentNode);
            }

            for (const document of documents) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                +callId,
                [Neo4jLabelEnum.CALL],
                { isDeleted: false, isCanceled: false },
                document.identity.low,
                document.labels,
                { isDeleted: false, isCanceled: false },
                RelationName.ATTACHEDDOCUMENTS,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );

              const userUrl = (await this.configService.get('USER_URL')) + `/${user?.id}`;
              const userOriginal = await this.httpService.get(userUrl, { authorization });
              await this.imageModel.update({
                where: {
                  id: document.identity.low,
                  isDeleted: false,
                  isCanceled: false,
                },
                connectOrCreate: {
                  user: [
                    {
                      where: {
                        node: {
                          referenceId: user.id,
                        },
                      },
                      onCreate: {
                        node: {
                          referenceId: user.id,
                          canDelete: false,
                          createdAt: currentDateTimeAsUTC,
                          isCanceled: false,
                          isDeleted: false,

                          name: 'Virtual User',
                          referenceLabel: ['User'],
                          urlType: 'GET',

                          updatedAt: currentDateTimeAsUTC,
                          isSystemUser: userOriginal?.properties?.isSystemUser ? true : false,
                          url: userUrl,
                          key: generateUuid(),
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                },
              });
              await this.documentModel.update({
                where: {
                  id: document.identity.low,
                  isDeleted: false,
                  isCanceled: false,
                },
                connectOrCreate: {
                  user: [
                    {
                      where: {
                        node: {
                          referenceId: user.id,
                        },
                      },
                      onCreate: {
                        node: {
                          referenceId: user.id,
                          canDelete: false,
                          createdAt: currentDateTimeAsUTC,
                          isCanceled: false,
                          isDeleted: false,

                          name: 'Virtual User',
                          referenceLabel: ['User'],
                          urlType: 'GET',

                          updatedAt: currentDateTimeAsUTC,
                          isSystemUser: userOriginal?.properties?.isSystemUser ? true : false,
                          url: userUrl,
                          key: generateUuid(),
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                },
              });
            }
          }
        }
        //Call updatedAt update
        await this.neo4jService.updateByIdAndFilter(
          +callId,
          [Neo4jLabelEnum.CALL],
          { isDeleted: false, isCanceled: false },
          [],
          {
            updatedAt: currentDateTimeAsUTC,
          },
        );

        return {
          success: true,
        };
      } else {
        throw new HttpException(this.i18n.t('greet.ADD_FILES_ERROR', { lang: language }), 500);
      }
    } catch (error) {
      if (error?.response?.code) {
        switch (error?.response?.code) {
          case CustomCallError.CALL_NOT_FOUND:
            there_is_no_call();
            break;

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw error;
      }
    }
  }

  async createDisputeRelationship(taskId: number, callUid: string, createdAt: any) {
    try {
      const Call = this.ogm.model('Call');

      const result = await Call.update({
        where: { uid: callUid },
        update: {
          disputeTask: {
            connect: [{
              where: { node: { id: taskId } },
              edge: {
                createdAt: createdAt,
                isDeleted: false,
                isCanceled: false,
              },
            }],
          },
        },
      });

      return result;
    } catch (error) {
      this.logger.error(`Error creating HAS_DISPUTE relationship from task ${taskId} to call ${callUid}:`, error);
      throw error;
    }
  }

  async createAppointmentTaskAndRelationship(callUid: string, appointmentTaskData: any, createdAt: any) {
    try {
      const taskEntity = new TaskOgm();
      const AppointmentTask = this.ogm.model('AppointmentTask');

      // Create the AppointmentTask node
      const appointmentTaskResult = await AppointmentTask.create({
        input: [{
          taskCode: appointmentTaskData.taskCode,
          description: appointmentTaskData.description,
          issueRequestType: appointmentTaskData.issueRequestType,
          requestedSpaceFrom: appointmentTaskData.requestedSpaceFrom,
          requestedSpaceTo: appointmentTaskData.requestedSpaceTo,
          requestedComponent: appointmentTaskData.requestedComponent,
          requestedBy: appointmentTaskData.requestedBy,
          appointmentDate: appointmentTaskData.appointmentDate,
          slaTime: appointmentTaskData.slaTime,
          timeZone: appointmentTaskData.timeZone,
          jobId: appointmentTaskData.jobId,
          key: generateUuid(),
          trId: generateUuid(),
          createdAt: createdAt || taskEntity?.createdAt,
          updatedAt: taskEntity?.updatedAt,
          isActive: true,
          isCanceled: false,
          isDeleted: false,
        }]
      });

      if (appointmentTaskResult?.appointmentTasks?.[0]) {
        const createdAppointmentTask = appointmentTaskResult.appointmentTasks[0];

        // Create relationship between Call and AppointmentTask using the generated id
        const Call = this.ogm.model('Call');

        const relationshipResult = await Call.update({
          where: { uid: callUid },
          update: {
            appointmentTask: {
              connect: [{
                where: { node: { uid: createdAppointmentTask.uid } },
                edge: {
                  createdAt: createdAt || taskEntity?.createdAt,
                  isDeleted: false,
                  isCanceled: false,
                },
              }],
            },
          },
        });

    

        const topLevelIssueRequestType = await this.getTopLevelIssueRequestTypeFromIssueRequestTypeCode(
          createdAppointmentTask.issueRequestType,
        );

        if (topLevelIssueRequestType) {
          const relCreatedAt = createdAt || taskEntity?.createdAt;

            try {
              const query = `
                MATCH (i:IssueRequestType {code: $code, isDeleted: false})
                MATCH (a:AppointmentTask {uid: $appointmentTaskUid, isDeleted: false, isCanceled: false})
                MERGE (a)-[r:TOP_PARENT_OF]->(i)
                ON CREATE SET
                  r.createdAt = $createdAt,
                  r.isDeleted = false,
                  r.isCanceled = false
              `;

              await this.neo4jService.write(query, {
                code: topLevelIssueRequestType.properties?.code,
                appointmentTaskUid: createdAppointmentTask.uid,
                createdAt: relCreatedAt,
              });
            } catch (relError) {
              this.logger.error(
                `Error creating TOP_PARENT_OF relationship from AppointmentTask ${createdAppointmentTask.uid} to IssueRequestType ${topLevelIssueRequestType.properties?.code}:`,
              relError,
            );
          }
        }

        this.logger.log(`Created AppointmentTask ${createdAppointmentTask.id} and connected to Call ${callUid}`);
        return {
          appointmentTask: createdAppointmentTask,
          relationship: relationshipResult
        };
      } else {
        throw new Error('Failed to create AppointmentTask');
      }
    } catch (error) {
      this.logger.error(`Error creating AppointmentTask and relationship for call ${callUid}:`, error);
      throw error;
    }
  }
  async setJobIdToAppointmentTask(params: IdentifierLabelDto, header) {
    try {
      const { identifier: jobId,
        identifier_target: callId,
        identifier_target_target: taskCode,
        label,
        processType,
        date,
        processSource
      } = params;

      const { authorization, realm, language, user } = header;

      const taskEntity = new TaskOgm();
      const currentDateTime = taskEntity?.createdAt;

      let nodeUpdate: any = { jobId };

      if (processType === "DELETE") {
        nodeUpdate.isCanceled = true;
      } else if (processType === "CHANGE_DATE" || processType === "IMMEDIATELY") {
        nodeUpdate.appointmentDate = date ? toUTCLocalDateTime(date) : null;
      }

      await this.appointmentTaskModel.update({
        where: {
          taskCode: taskCode,
          isDeleted: false,
          isCanceled: false
        },
        update: nodeUpdate
      });

      // Set all existing AppointmentHistory nodes' lastProcess to false
      await this.appointmentHistoryModel.update({
        where: {
          isDeleted: false,
          isCanceled: false,
          appointmentTask_SOME: {
            taskCode: taskCode,
            isDeleted: false,
            isCanceled: false
          }
        },
        update: {
          lastProcess: false
        }
      });

      // Create new AppointmentHistory node and connect to AppointmentTask using AppointmentTask model
      const newHistoryUid = generateUuid();
      await this.appointmentTaskModel.update({
        where: {
          taskCode: taskCode,
          isDeleted: false,
          isCanceled: processType === "DELETE" ? true : false,
        },
        connectOrCreate: {
          appointmentHistory: [{
            where: {
              node: {
                uid: newHistoryUid,
              }
            },
            onCreate: {
              node: {
                jobId: jobId,
                processType: processType,
                processSource: processSource,
                appointmentDate: date ? toUTCLocalDateTime(date) : null,
                lastProcess: true,
                key: generateUuid(),
                createdAt: currentDateTime,
                updatedAt: currentDateTime,
                isDeleted: false,
                isCanceled: false,
                createdBy: user?.id
              },
              edge: {
                createdAt: currentDateTime,
                isDeleted: false,
                isCanceled: false
              }
            }
          }]
        }
      });

      // Connect the newly created AppointmentHistory to Call via TRIGGERED_HISTORY relationship
      // Only create this connection if processSource is CALL_CENTER
      if (processSource === "CALL_CENTER") {
        await this.callModel.update({
          where: {
            uid: callId,
            isDeleted: false,
            isCanceled: false
          },
          connect: {
            appointmentHistory: [{
              where: {
                node: {
                  uid: newHistoryUid,
                  isDeleted: false,
                  isCanceled: false
                }
              },
              edge: {
                createdAt: currentDateTime,
                isDeleted: false,
                isCanceled: false
              }
            }]
          }
        });
      }

      return true
    }
    catch (error) {
      throw error;
    }
  }

  async connectCallToExistingAppointmentTask(callUid: string, taskCode: string) {
    try {
      const taskEntity = new TaskOgm();
      const currentDateTime = taskEntity?.createdAt;

      // Find the existing AppointmentTask
      const AppointmentTask = this.ogm.model('AppointmentTask');
      const existingAppointmentTask = await AppointmentTask.find({
        where: {
          taskCode: taskCode,
          isDeleted: false,
          isCanceled: false
        }
      });

      if (!existingAppointmentTask || existingAppointmentTask.length === 0) {
        throw new Error(`AppointmentTask with taskCode ${taskCode} not found`);
      }

      // Connect Call to existing AppointmentTask using HAS_APPOINTMENT_ACTION relationship
      const Call = this.ogm.model('Call');
      const result = await Call.update({
        where: { uid: callUid },
        connect: {
          appointmentTaskAction: [{
            where: { node: { uid: existingAppointmentTask[0].uid } },
            edge: {
              createdAt: currentDateTime,
              isDeleted: false,
              isCanceled: false,
            }
          }]
        }
      });

      this.logger.log(`Successfully connected Call ${callUid} to AppointmentTask ${taskCode} with HAS_APPOINTMENT_ACTION relationship`);
      return result;
    } catch (error) {
      this.logger.error(`Error connecting Call ${callUid} to AppointmentTask ${taskCode}:`, error);
      throw error;
    }
  }

  // Returns all top level IssueRequestType nodes for the given code(s)
  private async getTopLevelIssueRequestTypesFromIssueRequestTypeCode(code: string | string[]) {
    const codes = Array.isArray(code) ? code : [code];

    const { records } = await this.neo4jService.read(
      `
      MATCH (child:IssueRequestType)
      WHERE child.code IN $codes AND child.isDeleted = false
      MATCH (child)<-[:PARENT_OF*0..]-(root:IssueRequestType)
      WHERE root.isDeleted = false AND NOT (root)<-[:PARENT_OF]-(:IssueRequestType {isDeleted: false})
      RETURN DISTINCT root
      `,
      { codes },
    );

    const topLevelIssueRequestTypes = records?.map((record) => record.get('root')) || [];
    return topLevelIssueRequestTypes;
  }

  // Convenience wrapper: returns the first top level IssueRequestType for the given code(s) or null
  private async getTopLevelIssueRequestTypeFromIssueRequestTypeCode(code: string | string[]) {
    const topLevels = await this.getTopLevelIssueRequestTypesFromIssueRequestTypeCode(code);
    return topLevels[0] || null;
  }
}
