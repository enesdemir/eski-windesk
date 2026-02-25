import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OrganizationRepository } from './organization.repository';
import { WorkOrderOrganizationInterface } from 'src/common/interface/workorder.organization.interface';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class OrganizationService {
  constructor(
    @Inject(RepositoryEnums.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    private readonly httpService: HttpService,
  ) {}

  createFacility(realm: string, key: string) {
    return this.organizationRepository.createFacility(realm, key);
  }

  createDefaultTaskTypeAndClassifications(header) {
    return this.organizationRepository.createDefaultTaskTypeAndClassifications(header);
  }
  createFaultTaskType(header) {
    return this.organizationRepository.createFaultTaskType(header);
  }
  createFaultWorkflow(header) {
    return this.organizationRepository.createFaultWorkflow(header);
  }
  createIssueTaskType(header) {
    return this.organizationRepository.createIssueTaskType(header);
  }
  createIssueWorkflow(header) {
    return this.organizationRepository.createIssueWorkflow(header);
  }

  createMaterialRequestTaskType(header) {
    return this.organizationRepository.createMaterialRequestTaskType(header);
  }
  createMaterialRequestWorkflow(header) {
    return this.organizationRepository.createMaterialRequestWorkflow(header);
  }

  createMaintenanceTaskType(header) {
    return this.organizationRepository.createMaintenanceTaskType(header);
  }
  createMaintenanceWorkflow(header) {
    return this.organizationRepository.createMaintenanceWorkflow(header);
  }

  createSupportTaskType(header) {
    return this.organizationRepository.createSupportTaskType(header);
  }
  createSupportWorkflow(header) {
    return this.organizationRepository.createSupportWorkflow(header);
  }

  createMaintenancePriority(header) {
    return this.organizationRepository.createMaintenancePriority(header);
  }

  createChecklistValueStatuses(header) {
    return this.organizationRepository.createChecklistValueStatuses(header);
  }

  createMaintenanceStatuses(header) {
    return this.organizationRepository.createMaintenanceStatuses(header);
  }

  createAdditionalNodes(header) {
    return this.organizationRepository.createAdditionalNodes(header);
  }

  createSupportStatuses(header) {
    return this.organizationRepository.createSupportStatuses(header);
  }

  createAllNodes(header) {
    return this.organizationRepository.createAllNodes(header);
  }
  createAllNodesForIssueAndMaterialAR(header) {
    return this.organizationRepository.createAllNodesForIssueAndMaterialAR(header);
  }
  createAllNodesForOtherTaskTypeAR(header) {
    return this.organizationRepository.createAllNodesForOtherTaskTypeAR(header);
  }
  createCheckListType(header) {
    return this.organizationRepository.createCheckListType(header);
  }

  createSchedulerStatusNodes(header) {
    return this.organizationRepository.createSchedulerStatusNodes(header);
  }
  createCalendar(header) {
    return this.organizationRepository.createCalendar(header);
  }

  createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(header) {
    return this.organizationRepository.createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(header);
  }
  sequence(header) {
    return this.organizationRepository.sequence(header);
  }

  workFlowUniqnessUpgrade(header) {
    return this.organizationRepository.workFlowUniqnessUpgrade(header);
  }

  stateUniqnessUpgrade(header) {
    return this.organizationRepository.stateUniqnessUpgrade(header);
  }

  /////////////////////// OGM , GRAPHQL ////////////////////////////////////////
  async getUserAssigneeTaskStates(header, taskType?, userId?) {
    let { realm, user } = header;
    userId = userId  ?? user.id;

    const taskIds = [];
    const taskLabels = [];
    const stateIds = [];
    let uniqueStateIds = [];
    let uniqueTaskIds = [];

    let taskStateIds = [];

    // let taskQuery = 'currentStateConnection';
    // if (taskType) {
    //   if (taskType.includes('Fault')) {
    //     taskQuery = 'faultCurrentStateConnection';
    //   } else if (taskType.includes('Maintenance')) {
    //     taskQuery = 'maintenanceTaskCurrentStateConnection';
    //   } else if (taskType == 'Support') {
    //     taskQuery = 'supportTaskCurrentStateConnection';
    //   } else if (taskType.includes('MaterialRequest')) {
    //     taskQuery = 'materialRequestCurrentStateConnection';
    //   } else if (taskType.includes('Issue')) {
    //     taskQuery = 'issueCurrentStateConnection';
    //   } else if (taskType.includes('AdditionalSupport')) {
    //     taskQuery = 'additionalSupportCurrentStateConnection';
    //   }
    // }

    // let taskCurrentStates = await this.organizationRepository.userMainModel.find({
    //   selectionSet: `
    //   {
    //     parentOfUsersConnection(where: {
    //       edge: {
    //         isDeleted:false, isCanceled:false
    //       },
    //       node: {
    //         isDeleted:false, isCanceled:false,
    //         referenceId: "${user.id}"
    //       }
    //     }) {
    //       edges {
    //         node {
        
    //           referenceId
              
    //           statesAssignedtoConnection(where: {
    //             edge: {
    //               isDeleted:false, isCanceled:false,
    //               hasDone: false,
    //             }
    //             node: {
    //               isDeleted:false, isCanceled:false
    //             }
    //           }, sort: [
    //             {
    //               node: {
    //                 id: ASC
                    
    //               }
    //             }
    //           ]) {
    //             edges {
    //               taskId
    //               node {
    //                 id
    //                 ${taskQuery}(where : {
    //                   edge: {
    //                     isDeleted: false,
    //                     isCanceled: false,
    //                     hasDone: false,
    //                     hasAssignedToUser: true
    //                   }
    //                 }) {
    //                   edges {
    //                     node {
    //                       name
    //                       id
    //                     }
    //                   }
    //                 }
                  
    //               }
    //             }
    //           }
    //         }
    //       }
    //     }
      
    //    }
     
    //   `,
    //   where: {
    //     isDeleted: false,
    //     isCanceled: false,
    //     realm: realm,
    //   },
    // });
    // if (taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.statesAssignedtoConnection?.edges?.length > 0) {
    //   for (
    //     let i = 0;
    //     i < taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.statesAssignedtoConnection?.edges.length;
    //     i++
    //   ) {
    //     let state = taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.statesAssignedtoConnection?.edges[i];
    //     if (state?.node?.[taskQuery]?.edges?.length > 0) {
    //       for (let r = 0; r < state?.node?.[taskQuery]?.edges?.length; r++) {
    //         console.log(i + ':i---r:',r,'sq loop')
    //         let current = state?.node?.[taskQuery]?.edges[r];

    //         if (current?.node?.id == state?.taskId) {
    //           taskIds.push(+current?.node?.id);
    //           stateIds.push(+state?.node?.id);
    //           taskStateIds.push({ id1: +current?.node?.id, id2: +state?.node?.id });
    //         }
    //       }
    //     }
    //   }
    //   taskStateIds.sort((a, b) => b.id1 - a.id1);

    //   uniqueTaskIds = [...new Set(taskIds)];
    //   uniqueStateIds = [...new Set(stateIds)];
    // }





     let cypher = `match(n:Task)-[:CURRENT_STATE {hasAssignedToUser:true,hasDone:false}]->(m:State)-[:ASSIGNEDTO {taskId:id(n), hasDone:false} ]->(u:User {referenceId:"${user.id}"}) return n,m,u`;
    let list = await this.organizationRepository.neo4jService.read(cypher, {});
    let payload = list?.records?.map((item) => {
      stateIds.push(item.get('m')?.identity?.low);
      taskIds.push(item.get('n')?.identity?.low);
      taskStateIds.push({ id1: item.get('n')?.identity?.low, id2: item.get('m')?.identity?.low });
    })
  
   
     uniqueTaskIds = [...new Set(taskIds)];
      uniqueStateIds = [...new Set(stateIds)];
    taskStateIds.sort((a, b) => b.id1 - a.id1);


    return {
      totalCount: uniqueTaskIds.length,
      name1: 'tasks',
      id1: uniqueTaskIds,
      name2: 'states',
      id2: uniqueStateIds,
      taskState: taskStateIds,
    };
  }

  async getUserGroupTaskStates(header, taskType?) {
    const { realm, user } = header;

    const taskStateGroupIds = [];
    const taskStateIds = [];
    let taskQuery = 'currentStateConnection';
    if (taskType) {
      if (taskType.includes('Fault')) {
        taskQuery = 'faultCurrentStateConnection';
      } else if (taskType.includes('Maintenance')) {
        taskQuery = 'maintenanceTaskCurrentStateConnection';
      } else if (taskType == 'Support') {
        taskQuery = 'supportTaskCurrentStateConnection';
      } else if (taskType.includes('MaterialRequest')) {
        taskQuery = 'materialRequestCurrentStateConnection';
      } else if (taskType.includes('Issue')) {
        taskQuery = 'issueCurrentStateConnection';
      } else if (taskType.includes('AdditionalSupport')) {
        taskQuery = 'additionalSupportCurrentStateConnection';
      }
    }

    let taskCurrentStates = await this.organizationRepository.userMainModel.find({
      selectionSet: `
      {
        parentOfUsersConnection(where:{
          edge: {
            isDeleted:false, isCanceled:false
          },
          node: {
            isDeleted:false, isCanceled:false,
            referenceId: "${user.id}"
          }
        }) {
          edges {
            node {
              userGroupsHasMemberConnection(where: {
                edge: {
                  isDeleted:false, isCanceled:false
                },
                node: {
                  isDeleted:false, isCanceled:false
                }
              }) {
                edges {
                  node {
                    id
                    name



                    statesWillAssignToConnection(where: {
                      edge: {
                        isDeleted:false, isCanceled:false
                      },
                      node: {
                        isDeleted:false, isCanceled:false
                      }
                    }) {
                      edges {
                        node {
                          name
                          id
                          
                          


                          ${taskQuery}(where: {
                            edge: {
                            
                                isDeleted:false, isCanceled:false,
                                hasDone: false
                  
                              
                            },
                            node: {
                              isDeleted:false, isCanceled:false
                            }
                          }
                           ) {
                            edges {
                              node {
                                id
                                name
                                
                              }
                              selectedUserGroupId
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
      where: {
        isDeleted: false,
        isCanceled: false,
        realm: realm,
      },
    });
    let totalCount = 0;

    if (
      taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.userGroupsHasMemberConnection?.edges?.length > 0
    ) {
      for (
        let i = 0;
        i < taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.userGroupsHasMemberConnection?.edges?.length;
        i++
      ) {

        let taskStates =
          taskCurrentStates[0]?.parentOfUsersConnection?.edges[0]?.node?.userGroupsHasMemberConnection?.edges[i]?.node;

        if (taskStates?.statesWillAssignToConnection.edges?.length > 0) {
          for (let j = 0; j < taskStates?.statesWillAssignToConnection.edges?.length; j++) {
            for (
              let k = 0;
              k < taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges?.length;
              k++
            ) {
              if (
                !taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.selectedUserGroupId
              ) {
                                    console.log(i + ':i---j:',j,'k',k,'','sq loop 2')

                taskStateGroupIds.push({
                  taskId: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.node?.id,
                  stateId: taskStates?.statesWillAssignToConnection.edges[j]?.node?.id,
                });

                taskStateIds.push({
                  id1: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.node?.id,
                  id2: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.id,
                });
              }
              if (
                +taskStates?.id ==
                +taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.selectedUserGroupId
              ) {
                taskStateGroupIds.push({
                  taskId: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.node?.id,
                  stateId: taskStates?.statesWillAssignToConnection.edges[j]?.node?.id,
                  groupId: +taskStates?.id,
                });

                taskStateIds.push({
                  id1: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.[taskQuery]?.edges[k]?.node?.id,
                  id2: +taskStates?.statesWillAssignToConnection.edges[j]?.node?.id,
                });
              }
            }
          }
        }
      }
    }


    let stateIds = [];
    let stateIdsUnique = [];
    let taskIds = [];
    let taskIdsUnique = [];

    taskStateGroupIds.forEach((item) => {
      stateIds.push(item.stateId);
      taskIds.push(item.taskId);
    });
    taskStateIds.sort((a, b) => b.id1 - a.id1);

    taskIdsUnique = [...new Set(taskIds)];
    stateIdsUnique = [...new Set(stateIds)];





    // let cypher = "match(n:Task)-[:CURRENT_STATE {hasAssignedToUser:false,hasDone:false}]->(m:State) return n,m";
    // let list = await this.organizationRepository.neo4jService.read(cypher, {});
    // let payload = list?.records?.map((item) => {
    //   stateIds.push(item.get('m')?.identity?.low);
    //   taskIds.push(item.get('n')?.identity?.low);
    // })
  
   
    // taskIdsUnique = [...new Set(taskIds)];
    // stateIdsUnique = [...new Set(stateIds)];

    return {
      totalCount: taskIdsUnique.length,
      name1: 'tasks',
      id1: taskIdsUnique,
      name2: 'states',
      id2: stateIdsUnique,
      taskState: taskStateIds,
      //taskState: [],
    };
  }

  async getTaskTypeIds(header, taskTypeCode?) {
    try {
      const { realm } = header;
      //   const taskType = await this.organizationRepository.taskTypeMainModel.find({
      //     selectionSet: `
      //     {
      //     childsTrConnection(where: {
      //      edge: {
      //        isCanceled: false,
      //        isDeleted: false
      //      },
      //      node: {
      //        isCanceled: false,
      //        isDeleted: false
      //      }
      //     }
      //    ) {
      //      edges {
      //        node {
      //          childsConnection(where:   {
      //            edge: {
      //              isCanceled: false,
      //              isDeleted: false
      //            },
      //            node: {
      //              isCanceled: false,
      //              isDeleted: false,
      //              code: "${taskTypeCode}"
      //            }
      //          }
      //         ) {
      //            edges {
      //              node {
      //                id
      //                name
      //              }
      //            }
      //          }
      //        }
      //      }
      //    }

      //    childsEnConnection(where:{
      //      edge: {
      //        isCanceled: false,
      //        isDeleted: false
      //      },
      //      node: {
      //        isCanceled: false,
      //        isDeleted: false
      //      }
      //    }
      //     ) {
      //      edges {
      //        node {
      //          childsConnection(where:   {
      //    edge: {
      //      isCanceled: false,
      //      isDeleted: false
      //    },
      //    node: {
      //      isCanceled: false,
      //      isDeleted: false,
      //      code: "${taskTypeCode}"
      //    }
      //  }) {
      //            edges {
      //              node {
      //                id
      //                name
      //              }
      //            }
      //          }
      //        }
      //      }
      //    }
      //   }
      //     `,
      //     where : {realm}
      //    });

      return this.organizationRepository.getTaskTypeIds(header, taskTypeCode);
      //  console.log(taskType[0].childsEnConnection.edges[0].node.childsConnection.edges[0].node.name)
      //  return taskType[0].childsEnConnection.edges[0].node.childsConnection.edges[0].node.name;
    } catch (error) {
      console.log(error);
    }
  }

  async rootCausesTr(header) {
    return this.organizationRepository.rootCausesTr(header);
  }
  async rootCausesEn(header) {
    return this.organizationRepository.rootCausesEn(header);
  }

  async arabicClassifications(header) {
    return this.organizationRepository.arabicClassifications(header);
  }

  async createEntegrationMainNodes(header) {
    return await this.organizationRepository.createEntegrationMainNodes(header);
  }

  async getRealmLanguages(header) {
    try {
      const { realm } = header;
      const languages = await this.organizationRepository.languageMainModel.find({
        selectionSet: `
    {
    languagesConnection(where: {
    edge: {
        isDeleted: false,
        isCanceled: false
      },
      node: {
        isDeleted: false,
        isCanceled: false
      }
  }) {
      edges {
        node {
          id
          name
        }
      }
    }
  }  
    `,
        where: { realm },
      });
      return languages[0]?.languagesConnection?.edges;
    } catch (error) {
      console.log(error);
    }
  }

  async issueRequestTypeIndexing(header) {
    return this.organizationRepository.issueRequestTypeIndexing(header);
  }

  async getAppInfo(): Promise<any[]> {
    const baseURL = process.env.RANCHER_URL;
    const token = process.env.RANCHER_TOKEN;
    const clusterId = process.env.RANCHER_CLUSTER_ID;
    const namespaceFilter = 'application';

    if (!baseURL || !token || !clusterId) {
      throw new HttpException(
        'RANCHER_URL, RANCHER_TOKEN and RANCHER_CLUSTER_ID must be defined',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    try {
      // 1) get namespaces
      const { data: nsData } = await this.httpService.axiosRef.get(
        `${baseURL}/k8s/clusters/${clusterId}/api/v1/namespaces`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      // 2) pick one matching your filter
      const match = nsData.items.find((ns) => ns.metadata?.name?.includes(namespaceFilter));
      if (!match) return [];

      // 3) fetch pods in that namespace
      const { data: podsData } = await this.httpService.axiosRef.get(
        `${baseURL}/k8s/clusters/${clusterId}/api/v1/namespaces/${match.metadata.name}/pods`,
      );
      return podsData.items;
    } catch (err: any) {
      throw new HttpException(
        err.response?.data || err.message,
        err.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
