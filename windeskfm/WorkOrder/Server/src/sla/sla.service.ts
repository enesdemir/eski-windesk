import { BadRequestException, HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { Neo4jService, assignDtoPropToEntity } from "@signumtte/sgnm-neo4j/dist"
import { RepositoryEnums } from "src/common/const/repository.enum";
import { getCurrentTimeForTimeZone, object1Object2Intersection } from "src/common/func/common.func";
import { CreateSlaInput, CreateSubSlaInput, SlaMain, UpdateSlaInput, UpdateSubSlaInput } from "src/graphql/gql-types";
import { WorkSpaceService } from "src/workspace/workSpace.service";
import { Sla } from "./entities/sla.entity";
import { SlaRepository } from "./sla.repository";
import { SlaConnectInput,  SlaUpdateInput, SubSla, SubSlaApproverProperties, SubSlaConnectInput, SubSlaUpdateInput,
  UserGroupVirtualWorkSpace,  UserGroupVirtualWorkSpaceUpdateInput } from "src/ogm/types/type-definition.ogm.GENERIC";
import * as moment from 'moment';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import {ComputeEngine} from '@cortex-js/compute-engine'
import { ClassificationService } from "src/classification/classification.service";

/**
 * Task Service
 */
@Injectable()
export class SlaService {
  /**
   * Get taskRepository instance from BaseInterfaceRepository
   * @param {SlaInterface} TaskInterface
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    @Inject(RepositoryEnums.SLA)
    private readonly slaRepository: SlaRepository,
    private readonly workSpaceService: WorkSpaceService,
    private readonly classificationService: ClassificationService


  ) {

  }

  async addExtendedTimeNodeToSubSlaNode(header, currentSla,newExtendedTimeNodeId) {

     return await this.slaRepository.addExtendedTimeNodeToSubSlaNode(header, currentSla,newExtendedTimeNodeId)

  }

  async createSla(createSlaInput: CreateSlaInput, header) {
    try {
      const { realm, user } = header;
      const slaEntity = new Sla();
      const slaFinalObject = assignDtoPropToEntity(slaEntity, createSlaInput);


      delete slaFinalObject["createdBy"];
      delete slaFinalObject["parentOfWorkFlow"];
      delete slaFinalObject["subSla"];

      delete slaFinalObject["parentOfSla"];
      delete slaFinalObject["workSpaceId"];
      delete slaFinalObject["slaCalendar"];
      delete slaFinalObject["slaBlockState"];

      let blockState = [];
       if (createSlaInput?.blockStates?.length > 0 ) {


        createSlaInput?.blockStates.map((stateId: string) => {
        const stateIdInt = +stateId;
        blockState.push({

          edge: {
            isDeleted:false, isCanceled:false,

          },
          where: {
            node: {
              id: stateIdInt,
              isDeleted:false, isCanceled:false
            },
          },
        })

      }) 

       } 


      let userNode = await this.workSpaceService.getUser(header);
      if (userNode) {
        const slaNode = await this.slaRepository.slaModel.create(
          {

            input: [
              {
                ...slaFinalObject,
                createdBy: {
                  connect: [
                    {
                      where: { node: { id: +userNode.id, isDeleted:false, isCanceled:false } },
                      edge: { isDeleted:false, isCanceled:false }

                    }
                  ],
                },

                ...(createSlaInput.parentOfWorkFlow && {parentOfWorkFlow: {
                  connect: [
                    {
                      where: { node: { id: +createSlaInput.parentOfWorkFlow, isDeleted:false, isCanceled:false } },
                      edge: { isDeleted:false, isCanceled:false, workSpaceId: createSlaInput.workSpaceId }
                    }
                  ],
                }})
                ,

                ...(blockState && blockState?.length > 0 && { blockStates: { connect: blockState } }),

                parentOfSla: {
                  connect: [
                    {
                      where: { node: { realm, isDeleted:false, isCanceled:false } }, edge: { isDeleted:false, isCanceled:false },
                    }
                  ],
                },

              },
            ],

          });

        return slaNode.slas[0];
      }

    } catch (e) {
      throw e;
    }
  }
  async createSubSla(createSubSla: [CreateSubSlaInput], header) {
    try {
      const { realm, user } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))

      if (createSubSla?.length > 0) {
        const response = await Promise.all(createSubSla.map(async (createSubSlaInput) => {

          const slaEntity = new Sla();
          const slaFinalObject = assignDtoPropToEntity(slaEntity, createSubSlaInput);

          delete slaFinalObject["parentOfSla"];
          delete slaFinalObject["subSlaApprover"]

          let approver;

      if (createSubSlaInput?.subSlaApprover?.length > 0) {
        approver = {
          edge: {
            isDeleted:false, isCanceled:false,
            createdDate: currentDateTimeAsUTC,
            deleteType: "temp"
          },
          where: {
            node: {
              id: +createSubSlaInput?.subSlaApprover[0],
              isDeleted:false, isCanceled:false
            },
          },
        };





      }
          let userNode = await this.workSpaceService.getUser(header);
          if (userNode) {
            const subSlaNode = await this.slaRepository.subSlaModel.create(
              {

                input: [
                  {
                    ...slaFinalObject,
                    createdBy: {
                      connect: [
                        {
                          where: { node: { id: +userNode.id, isDeleted:false, isCanceled:false } },
                          edge: { isDeleted:false, isCanceled:false }
                        }
                      ],
                    },

                    ...(createSubSlaInput.parentOfSla &&{parentOfSla: {
                      connect: [
                        {
                          where: { node: { id: +createSubSlaInput.parentOfSla, isDeleted:false, isCanceled:false } }, edge: { isDeleted:false, isCanceled:false }
                        }
                      ],
                    }})
                    ,
                    ...(createSubSlaInput.startState &&{ startState: {
                      connect: [
                        {
                          where: { node: { id: +createSubSlaInput.startState, isDeleted:false, isCanceled:false } }, edge: { isDeleted:false, isCanceled:false }
                        }
                      ],
                    }})
                   ,

                   ...(createSubSlaInput.endState &&{endState: {
                    connect: [
                      {
                        where: { node: { id: +createSubSlaInput.endState, isDeleted:false, isCanceled:false } }, edge: { isDeleted:false, isCanceled:false }
                      }
                    ],
                  }})
                    ,

                    ...(createSubSlaInput?.calendarOfSubSla && {
                      calendarOfSubSla: {
                        connect: [
                          {
                            where: { node: { id: +createSubSlaInput.calendarOfSubSla, isDeleted:false, isCanceled:false } },
                            edge: { isDeleted:false, isCanceled:false }
                          }
                        ],
                      },
                    }),

                    ...(approver && { subSlaApprover: { connect: [approver] } }),

                  },
                ],
              });


              if (createSubSlaInput?.subSlaApprover?.length > 1) {

                for (let i = 1; i < createSubSlaInput?.subSlaApprover?.length; i++) {
                  if (i == 1) {
                    approver["connect"] = [{

                      userGroupForSubSlaOut:
                      {

                        edge: {
                          isDeleted:false, isCanceled:false, subSlaId: subSlaNode.subSlas[0].id,  createdDate: currentDateTimeAsUTC , deleteType: "temp"
                        },
                        where: {
                          node: {
                            id: +createSubSlaInput?.subSlaApprover[i],
                            isDeleted:false, isCanceled:false

                          },

                        },
                        "overwrite":false
                      }

                    }];
                  }
                  else if (i == 2) {
                    approver["connect"][0].userGroupForSubSlaOut["connect"] = [{
                      userGroupForSubSlaOut: {
                        edge: {
                          isDeleted:false, isCanceled:false, subSlaId: subSlaNode.subSlas[0].id, createdDate: currentDateTimeAsUTC,deleteType: "temp"
                        },
                        where: {
                          node: {
                            id: +createSubSlaInput?.subSlaApprover[i],
                            isDeleted:false, isCanceled:false

                          },
                        },
                        "overwrite":false
                      }
                    }];
                  }
                  else if (i == 3) {
                    approver["connect"][0].userGroupForSubSlaOut["connect"][0].userGroupForSubSlaOut["connect"] = [{
                      userGroupForSubSlaOut: {
                        edge: {
                          isDeleted:false, isCanceled:false, subSlaId: subSlaNode.subSlas[0].id, createdDate: currentDateTimeAsUTC,deleteType: "temp"
                        },
                        where: {
                          node: {
                            id: +createSubSlaInput?.subSlaApprover[i],
                            isDeleted:false, isCanceled:false

                          },
                        },
                        "overwrite":false
                      }
                    }];
                  }
                  else if (i == 4) {
                    approver["connect"][0].userGroupForSubSlaOut["connect"][0].userGroupForSubSlaOut["connect"] = [{
                      userGroupForSubSlaOut: {
                        edge: {
                          isDeleted:false, isCanceled:false, subSlaId: subSlaNode.subSlas[0].id, createdDate: currentDateTimeAsUTC, deleteType: "temp"
                        },
                        where: {
                          node: {
                            id: +createSubSlaInput?.subSlaApprover[i],
                            isDeleted:false, isCanceled:false

                          },
                        },
                        "overwrite":false
                      }
                    }];
                  }
                }
                const updSubSlaNode = await this.slaRepository.subSlaModel.update(
                  {
                    where: {
                      id: subSlaNode.subSlas[0].id
                    },
                    connect: {
                      subSlaApprover: [approver]

                    },

                  }
                )
              }

            return subSlaNode.subSlas[0];
          }
          return { Error: `Sub Sla = ${slaFinalObject}} could not create` }

        }),
        )
      }
    } catch (e) {
      throw e;
    }
  }

  async updateSla(updateSlaInput: UpdateSlaInput, header) {
    try {
         let biza = {}
        if (updateSlaInput?.slaType == "usageDeficiency") {
           const penaltyParameterNode  = await this.slaRepository.penaltyParametersModel.find({
            where: {isDeleted: false, isCanceled: false},
            selectionSet: `{
              biza
            }`
       });
          let bizaJSONstr = penaltyParameterNode?.[0]?.biza
          let bizaJSON = JSON.parse(bizaJSONstr);
          
          biza = {"BIZA":  bizaJSON?.[0]?.BIZA, "m2":bizaJSON?.[0]?.m2}
        }
        else {
           biza = {"BIZA":  "", "m2": 0}
        }
        



      const { realm, user } = header;
      const { id } = updateSlaInput;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))
      let userNode = await this.workSpaceService.getUser(header);

      let willUpdatedSlaNode = await this.slaRepository.slaModel.find(
        {
          selectionSet: `
          {
            name
            parentOfWorkFlowConnection(where: {edge: {isDeleted:false, isCanceled:false},}) {
              edges {
                node {
                  id
                  name
                  workFlowsParentOf {
                    workSpacesParentOf {
                      id
                      parentOfWorkSpace(where: {realm: "${realm}"}) {
                        name
                      }
                    }
                  }
                }
              }
            }

            blockStatesConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                }
              }
            }


            penaltyEquationConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                }
              }
            }



            slaTypeConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            serviceConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            importanceLevelConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            hysClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            hdsClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            heClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            areaClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            keClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            kysClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            kdsClassConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                  isDeleted
                }
              }
            }

            penaltyConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                }
              }
            }

            penaltyIssueRequestTypeConnection(where: {edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                  code
                }
              }
            }

          } `,
          where: {
            id
          }
        }
      );

       let blockState = [];
       if (updateSlaInput?.blockStates?.length > 0 ) {


        updateSlaInput?.blockStates.map((stateId: string) => {
        const stateIdInt = +stateId;
        blockState.push({

          edge: {
            isDeleted:false, isCanceled:false,

          },
          where: {
            node: {
              id: stateIdInt,
              isDeleted:false, isCanceled:false
            },
          },
          overwrite:false,
        })

      }) 

       } 



      // DAHA SONRA IMPLEMENT EDİLECEK

      //  if (updateSlaInput.isDeleted != undefined && updateSlaInput.isDeleted == true) {
      //      // delete koşulları kontrol edilecek  eğer uygun değilse updateSlaInput dan
      //      //isDeleted  property si silinecek
      //  }
      //  else {
      //      //varsa updateSlaInput daki isDeleted properyt si yine silinecek
      //  }

      const existingSla = willUpdatedSlaNode[0];
      const newSlaType = updateSlaInput.slaType;

      const getCurrentCode = (connectionName: string) => {
        const connectionData = existingSla?.[`${connectionName}Connection`];
        const edges = connectionData?.edges;

        if (!Array.isArray(edges)) {
          return undefined;
        }

        const foundEdgeObject = edges.find(
          edgeObject => edgeObject?.node?.isDeleted === false
        );

        return foundEdgeObject?.node?.code;
      };


      if (willUpdatedSlaNode?.length > 0) {




        const penaltyParams = [];


        if (updateSlaInput.slaType) {
          penaltyParams.push(updateSlaInput.slaType)
        }

        if (updateSlaInput.service) {
          penaltyParams.push(updateSlaInput?.service)
        }
        if(updateSlaInput.importanceLevel) {
          penaltyParams.push(updateSlaInput?.importanceLevel)
        }
        if (updateSlaInput.hysClass ) {
          penaltyParams.push(updateSlaInput?.hysClass)
        }
        if (updateSlaInput.hdsClass ) {
          penaltyParams.push(updateSlaInput?.hdsClass)
        }
        if (updateSlaInput.heClass ) {
          penaltyParams.push(updateSlaInput?.heClass)


        }
        if(updateSlaInput.areaClass) {
          penaltyParams.push(updateSlaInput?.areaClass)
        }
        if (updateSlaInput.keClass ) {
          penaltyParams.push(updateSlaInput?.keClass)
        }
        if (updateSlaInput.kysClass) {
          penaltyParams.push(updateSlaInput?.kysClass)
        }
        if (updateSlaInput.kdsClass ) {
          penaltyParams.push(updateSlaInput?.kdsClass)
        }



                  const penaltyObject =    penaltyParams?.map((newNode) => {
                  let isOldNodeEqualToNewNode = false;
                  willUpdatedSlaNode[0]?.penaltyConnection?.edges?.forEach((oldNode) => {

                    if (oldNode?.node?.code == newNode) {
                      isOldNodeEqualToNewNode = true;
                    }
                  });
                  if (!isOldNodeEqualToNewNode) {

                    return {
                      overwrite: false,
                      where: { node: { code: newNode } },
                      edge: {
                        isDeleted:false, isCanceled:false
                      },
                    }


                }
              }).filter((item) => item != null);

              let penaltyObjectIssueRequestType;
                if (updateSlaInput?.service) {
                     if (!willUpdatedSlaNode[0]?.penaltyIssueRequestTypeConnection?.edges?.[0]?.node?.code ||
                      (willUpdatedSlaNode[0]?.penaltyIssueRequestTypeConnection?.edges?.[0]?.node?.code !== updateSlaInput?.service)) {


                penaltyObjectIssueRequestType =   [{
                      overwrite: false,
                      where: { node: { code: updateSlaInput?.service } },
                      edge: {
                        isDeleted:false, isCanceled:false
                      },
                    }]

            }
          }

      
      const slaNode = await this.slaRepository.slaModel.update(
        {

          where: {
            id
          },

          update: {
            updatedAt:  currentDateTimeAsUTC,
            ...biza,
            ...(updateSlaInput?.name && { name: updateSlaInput.name }),
            ...(updateSlaInput?.isActive != undefined && { isActive: updateSlaInput.isActive }),
            ...(updateSlaInput?.isDeleted != undefined && { isDeleted: updateSlaInput.isDeleted }),

            ...(updateSlaInput?.description && { description: updateSlaInput.description }),
            ...(updateSlaInput?.tag && { tag: updateSlaInput.tag }),

            ...(updateSlaInput?.categoryProtocolCode && { categoryProtocolCode: updateSlaInput.categoryProtocolCode }),
            ...(updateSlaInput?.performanceParameter && { performanceParameter: updateSlaInput.performanceParameter }),
            ...(updateSlaInput?.performanceParameterDescription && { performanceParameterDescription: updateSlaInput.performanceParameterDescription }),
            ...(updateSlaInput?.performanceParameterTitle && { performanceParameterTitle: updateSlaInput.performanceParameterTitle }),

            ...(updateSlaInput?.parentOfWorkFlow && {
              parentOfWorkFlow: willUpdatedSlaNode[0]?.parentOfWorkFlowConnection?.edges?.map((oldNode) => {
                let isOldNodeEqualToNewNode = true;
                if (oldNode.node.id && oldNode.node.id !== +updateSlaInput?.parentOfWorkFlow) {
                  isOldNodeEqualToNewNode = false;
                }

                if (!isOldNodeEqualToNewNode) {
                  return {
                    where: { node: { id: +oldNode.node.id } },
                    update: {
                      edge: {
                        isDeleted:true, isCanceled:false
                      },
                    },

                  }
                }

              }).filter((item) => item != null)

            }),


            ...(updateSlaInput?.formula && {
              penaltyEquation: willUpdatedSlaNode[0]?.penaltyEquationConnection?.edges?.map((oldNode) => {
                let isOldNodeEqualToNewNode = false;
                for (let formula in updateSlaInput?.formula) {
                  if (oldNode?.node?.id  == +updateSlaInput?.formula[formula]) {
                    isOldNodeEqualToNewNode = true;
                  }
                }

                if (!isOldNodeEqualToNewNode) {
                  return {
                    where: { node: { id: +oldNode.node.id } },
                    update: {
                      edge: {
                        isDeleted:true, isCanceled:false
                      },
                    },

                  }
                }

              }).filter((item) => item != null)

            }),




            // ...(updateSlaInput?.blockStates && {
            //   blockStates: willUpdatedSlaNode[0]?.blockStatesConnection?.edges?.map((oldNode) => {

            //     let isOldNodeEqualToNewNode = false;
            //     updateSlaInput?.blockStates?.forEach((newNode) => {
            //       if (oldNode.node.id && oldNode.node.id == +newNode) {
            //         isOldNodeEqualToNewNode = true;
            //       }
            //     });

            //     if (!isOldNodeEqualToNewNode) {
            //       return {
            //         where: { node: { id: +oldNode.node.id } },
            //         update: {
            //           edge: {
            //             isDeleted:true, isCanceled:false
            //           },
            //         },
            //       }
            //     }

            //   }).filter((item) => item != null)
            // }),


            blockStates:[{
             where: {node:{isDeleted:false}, edge:{isDeleted:false}},
             update: {
              edge: {isDeleted:true}
             }
            }],



            // slaType: existingSla.slaTypeConnection?.edges?.map(oldEdge => {
            //   if (newSlaType && newSlaType !== oldEdge.node.code) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   } else if (newSlaType && newSlaType === oldEdge.node.code) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),

            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.slaType && updateSlaInput?.slaType !== getCurrentCode('slaType') && { slaType:[{where: { node: { code: getCurrentCode('slaType') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.service && updateSlaInput?.service !== getCurrentCode('service') && { service:[{where: { node: { code: getCurrentCode('service') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.importanceLevel && updateSlaInput?.importanceLevel !== getCurrentCode('importanceLevel') && { importanceLevel:[{where: { node: { code: getCurrentCode('importanceLevel') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.hysClass && updateSlaInput?.hysClass !== getCurrentCode('hysClass') && { hysClass:[{where: { node: { code: getCurrentCode('hysClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.hdsClass && updateSlaInput?.hdsClass !== getCurrentCode('hdsClass') && { hdsClass:[{where: { node: { code: getCurrentCode('hdsClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.heClass && updateSlaInput?.heClass !== getCurrentCode('heClass') && { heClass:[{where: { node: { code: getCurrentCode('heClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.areaClass && updateSlaInput?.areaClass !== getCurrentCode('areaClass') && { areaClass:[{where: { node: { code: getCurrentCode('areaClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.keClass && updateSlaInput?.keClass !== getCurrentCode('keClass') && { keClass:[{where: { node: { code: getCurrentCode('keClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.kysClass && updateSlaInput?.kysClass !== getCurrentCode('kysClass') && { kysClass:[{where: { node: { code: getCurrentCode('kysClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),
            ...(existingSla?.penaltyConnection?.edges?.length > 0 && updateSlaInput?.kdsClass && updateSlaInput?.kdsClass !== getCurrentCode('kdsClass') && { kdsClass:[{where: { node: { code: getCurrentCode('kdsClass') } }, update: { edge: { isDeleted: true, isCanceled: false }} }] }),


            // service: existingSla.serviceConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.service;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'usageDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // importanceLevel: existingSla.importanceLevelConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.importanceLevel;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'usageDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // hysClass: existingSla.hysClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.hysClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'usageDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // hdsClass: existingSla.hdsClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.hdsClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'usageDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // heClass: existingSla.heClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.heClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'usageDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),


            // areaClass: existingSla.areaClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.areaClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'serviceDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // keClass: existingSla.keClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.keClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'serviceDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // kysClass: existingSla.kysClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.kysClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'serviceDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),
            // kdsClass: existingSla.kdsClassConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.kdsClass;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'serviceDeficiency') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true, isCanceled: false } } };
            //   }
            //   return null;
            // }).filter(Boolean),

            //  penalty: existingSla.penaltyConnection?.edges?.map(oldEdge => {
            //   const newSpecificCode = updateSlaInput.penalty;
            //   if (newSpecificCode && newSpecificCode === oldEdge.node.code) return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: false } } };
            //   if ((newSlaType === 'penalty') || (newSpecificCode && newSpecificCode !== oldEdge.node.code)) {
            //     return { where: { node: { code: oldEdge.node.code } }, update: { edge: { isDeleted: true } } };
            //   }
            //   return null;
            // }).filter(Boolean),

            penalty:
               willUpdatedSlaNode[0]?.penaltyConnection?.edges?.map((oldNode) => {
                let isOldNodeEqualToNewNode = false;
                penaltyParams?.forEach((newNode) => {

                   if (!oldNode?.node?.code || oldNode?.node?.code == newNode) {
                      isOldNodeEqualToNewNode = true;
                    }
                })

                  if (!isOldNodeEqualToNewNode) {
                    return {
                      where: { node: { code: oldNode.node.code } },
                      update : {
                        edge: {
                          isDeleted:true, isCanceled:false
                        },
                       }

                    }
                  }

                }).filter((item) => item != null),





              penaltyIssueRequestType:[willUpdatedSlaNode[0]?.penaltyIssueRequestTypeConnection?.edges?.[0]].map((oldNode) => {
                let isOldNodeEqualToNewNode = false;
                [updateSlaInput?.service].forEach((newNode) => {

                   if (!oldNode?.node?.code || oldNode?.node?.code == newNode) {
                      isOldNodeEqualToNewNode = true;
                    }
                })

                  if (!isOldNodeEqualToNewNode) {
                    return {
                      where: { node: { code: oldNode?.node?.code } },
                      update : {
                       edge: {
                         isDeleted:true, isCanceled:false
                       },
                      }
                     }
                   }
                 }).filter((item) => item != null)




              },
          connect: {
            penaltyEquation:
              !updateSlaInput?.formula ? [] :
                updateSlaInput?.formula?.map((newNode) => {
                  let isOldNodeEqualToNewNode = false;
                   willUpdatedSlaNode[0]?.penaltyEquationConnection?.edges?.map((oldNode) => {
                    if (oldNode.node.id == +newNode) {
                      isOldNodeEqualToNewNode = true;
                    }
                   })


                  if (!isOldNodeEqualToNewNode) {
                    return {
                      overwrite: false,
                      where: { node: { id: +newNode, } },
                      edge: {
                        isDeleted:false, isCanceled:false
                      },
                    }
                  }

                }).filter((item) => item != null),


            parentOfWorkFlow:
              !updateSlaInput?.parentOfWorkFlow ? [] :
                [updateSlaInput?.parentOfWorkFlow]?.map((newNode) => {
                  let isOldNodeEqualToNewNode = false;


                  if (willUpdatedSlaNode[0]?.parentOfWorkFlowConnection?.edges[0]?.node?.id == +newNode) {
                    isOldNodeEqualToNewNode = true;
                  }

                  if (!isOldNodeEqualToNewNode) {
                    return {
                      overwrite: false,
                      where: { node: { id: +newNode, } },
                      edge: {
                        isDeleted:false, isCanceled:false, workSpaceId: +willUpdatedSlaNode[0]?.parentOfWorkFlowConnection?.edges[0].node.workFlowsParentOf[0].workSpacesParentOf[0].id
                      },
                    }
                  }

                }).filter((item) => item != null),

    

              //    blockStates:
              // !updateSlaInput?.blockStates ? [] :
              //   [updateSlaInput?.blockStates]?.map((newNode) => {
              //     let isOldNodeEqualToNewNode = false;


              //     if (willUpdatedSlaNode[0]?.blockStatesConnection?.edges[0]?.node?.id == +newNode) {
              //       isOldNodeEqualToNewNode = true;
              //     }

              //     if (!isOldNodeEqualToNewNode) {
              //       return {
              //         overwrite: false,
              //         where: { node: { id: +newNode, } },
              //         edge: {
              //           isDeleted:false, isCanceled:false
              //         },
              //       }
              //     }

              //   }).filter((item) => item != null),

               ...(blockState && blockState?.length > 0 && { blockStates: blockState } ),





            penalty:    penaltyObject,

            ...(penaltyObjectIssueRequestType && {penaltyIssueRequestType: penaltyObjectIssueRequestType}),





            // slaType: !newSlaType || newSlaType === getCurrentCode('slaType') ? [] : [{
            //   overwrite: false, where: { node: { code: newSlaType } }, edge: { isDeleted: false, isCanceled: false }
            // }],

             // service: !updateSlaInput.service || newSlaType === 'usageDeficiency' || updateSlaInput.service === getCurrentCode('service') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.service } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            // importanceLevel: !updateSlaInput.importanceLevel || newSlaType === 'usageDeficiency' || updateSlaInput.importanceLevel === getCurrentCode('importanceLevel') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.importanceLevel } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            //  hysClass: !updateSlaInput.hysClass || newSlaType === 'usageDeficiency' || updateSlaInput.hysClass === getCurrentCode('hysClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.hysClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            // hdsClass: !updateSlaInput.hdsClass || newSlaType === 'usageDeficiency' || updateSlaInput.hdsClass === getCurrentCode('hdsClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.hdsClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            //   heClass: !updateSlaInput.heClass || newSlaType === 'usageDeficiency' || updateSlaInput.heClass === getCurrentCode('heClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.heClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],

          ...(updateSlaInput.slaType && (!getCurrentCode('slaType') || updateSlaInput.slaType !== getCurrentCode('slaType')) && {slaType:[{overwrite: false, where: { node: { code: updateSlaInput.slaType } },
             edge: { isDeleted: false, isCanceled: false }}]}) ,

          ...(updateSlaInput.service && (!getCurrentCode('service') ||updateSlaInput.service !== getCurrentCode('service')) && {service:[{overwrite: false, where: { node: { code: updateSlaInput.service } },
             edge: { isDeleted: false, isCanceled: false }}]}),
          ...(updateSlaInput.importanceLevel && (!getCurrentCode('importanceLevel') || updateSlaInput.importanceLevel !== getCurrentCode('importanceLevel')) && {importanceLevel:[{overwrite: false, where: { node: { code: updateSlaInput.importanceLevel } },
             edge: { isDeleted: false, isCanceled: false }}]}),
          ...(updateSlaInput.hysClass && (!getCurrentCode('hysClass') || updateSlaInput.hysClass !== getCurrentCode('hysClass')) && {hysClass:[{overwrite: false, where: { node: { code: updateSlaInput.hysClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
          ...(updateSlaInput.hdsClass && (!getCurrentCode('hdsClass') || updateSlaInput.hdsClass !== getCurrentCode('hdsClass')) && {hdsClass:[{overwrite: false, where: { node: { code: updateSlaInput.hdsClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
          ...(updateSlaInput.heClass && (!getCurrentCode('heClass') || updateSlaInput.heClass !== getCurrentCode('heClass')) && {heClass:[{overwrite: false, where: { node: { code: updateSlaInput.heClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),




            // areaClass: !updateSlaInput.areaClass || newSlaType === 'serviceDeficiency' || updateSlaInput.areaClass === getCurrentCode('areaClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.areaClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            // keClass: !updateSlaInput.keClass || newSlaType === 'serviceDeficiency' || updateSlaInput.keClass === getCurrentCode('keClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.keClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            // kysClass: !updateSlaInput.kysClass || newSlaType === 'serviceDeficiency' || updateSlaInput.kysClass === getCurrentCode('kysClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.kysClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],
            // kdsClass: !updateSlaInput.kdsClass || newSlaType === 'serviceDeficiency' || updateSlaInput.kdsClass === getCurrentCode('kdsClass') ? [] : [{
            //   overwrite: false, where: { node: { code: updateSlaInput.kdsClass } }, edge: { isDeleted: false, isCanceled: false }
            // }],

            ...(updateSlaInput.areaClass && (!getCurrentCode('areaClass') || updateSlaInput.areaClass !== getCurrentCode('areaClass')) && {areaClass:[{overwrite: false, where: { node: { code: updateSlaInput.areaClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
            ...(updateSlaInput.keClass && (!getCurrentCode('keClass') || updateSlaInput.keClass !== getCurrentCode('keClass')) && {keClass:[{overwrite: false, where: { node: { code: updateSlaInput.keClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
            ...(updateSlaInput.kysClass && (!getCurrentCode('kysClass') || updateSlaInput.kysClass !== getCurrentCode('kysClass')) && {kysClass:[{overwrite: false, where: { node: { code: updateSlaInput.kysClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
            ...(updateSlaInput.kdsClass && (!getCurrentCode('kdsClass') || updateSlaInput.kdsClass !== getCurrentCode('kdsClass')) && {kdsClass:[{overwrite: false, where: { node: { code: updateSlaInput.kdsClass } },
             edge: { isDeleted: false, isCanceled: false }}]}),
          },
        }
      );

      return slaNode.slas[0];
      }
      else {
        throw new HttpException('SLA bulunamadı.', HttpStatus.NOT_FOUND);
      }

    } catch (e) {
      throw e;
    }
  }



  async updateSubSla(updateSubSla: [UpdateSubSlaInput], header) {
    try {
      const { realm, user } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))
      if (updateSubSla?.length > 0) {
        const response = await Promise.all(updateSubSla.map(async (updateSubSlaInput) => {

          const { id } = updateSubSlaInput;

          let userNode = await this.workSpaceService.getUser(header);

          let willUpdatedSubSlaNode = await this.slaRepository.subSlaModel.find(
            {
              selectionSet: `
               {
                 id
                 name
                 parentOfSla {
                   id
                   name
                   parentOfSla(where: {realm:"${realm}"}) {
                     name
                     realm
                   }
                 }
                 time
                 startState {
                   id
                   name
                 }
                 endState {
                   id
                   name
                 }
                 calendarOfSubSla {
                  id
                  name
                }

               } `,
              where: {
                id
              }
            }
          );

          // DAHA SONRA IMPLEMENT EDİLECEK

          //  if (updateSubSlaInput.isDeleted != undefined && updateSubSlaInput.isDeleted == true) {
          //      // delete koşulları kontrol edilecek  eğer uygun değilse updateSubSlaInput dan
          //      //isDeleted  property si silinecek
          //  }
          //  else {
          //      //varsa updateSubSlaInput daki isDeleted properyt si yine silinecek
          //  }
          if (willUpdatedSubSlaNode?.length > 0) {
            const subSlaNode = await this.slaRepository.subSlaModel.update(
              {

                where: {
                  id
                },

                update: {
                  updatedAt : currentDateTimeAsUTC,
                  ...(updateSubSlaInput?.orderNo && { orderNo: updateSubSlaInput.orderNo }),
                  ...(updateSubSlaInput?.name && { name: updateSubSlaInput.name }),
                  ...(updateSubSlaInput?.description && { description: updateSubSlaInput.description }),
                  ...(updateSubSlaInput?.tag && { tag: updateSubSlaInput.tag }),
                  ...(updateSubSlaInput?.time && { time: updateSubSlaInput.time }),
                  ...(updateSubSlaInput?.isDeleted != undefined && { isDeleted: updateSubSlaInput.isDeleted }),
                  ...(updateSubSlaInput?.canExtendTime != undefined && { canExtendTime: updateSubSlaInput.canExtendTime}),
                   ...(updateSubSlaInput?.hasEscalation != undefined && { hasEscalation: updateSubSlaInput.hasEscalation}),
                   ...(updateSubSlaInput?.escalationTime && { escalationTime: updateSubSlaInput.escalationTime }),
                   ...(updateSubSlaInput?.subSlaType && { subSlaType: updateSubSlaInput.subSlaType }),

                  parentOfSla: willUpdatedSubSlaNode[0]?.parentOfSla?.map((oldNode) => {
                    let isOldNodeEqualToNewNode = true;
                    if (updateSubSlaInput?.parentOfSla) {
                      if (oldNode.id !== +updateSubSlaInput?.parentOfSla) {
                        isOldNodeEqualToNewNode = false;
                      }
                    }
                    if (!isOldNodeEqualToNewNode) {
                      return {
                        where: { node: { id: +oldNode.id } },
                        update: {
                          edge: {
                            isDeleted:true, isCanceled:false
                          },
                        },
                      }
                    }

                  }).filter((item) => item != null),


                  startState: willUpdatedSubSlaNode[0]?.startState.map((oldNode) => {
                    let isOldNodeEqualToNewNode = true;
                    if (updateSubSlaInput?.startState) {
                      if (oldNode.id !== +updateSubSlaInput?.startState) {
                        isOldNodeEqualToNewNode = false;
                      }
                    }
                    if (!isOldNodeEqualToNewNode) {
                      return {
                        where: { node: { id: +oldNode.id } },
                        update: {
                          edge: {
                            isDeleted:true, isCanceled:false
                          },
                        },
                      }
                    }

                  }).filter((item) => item != null),


                  endState: willUpdatedSubSlaNode[0]?.endState.map((oldNode) => {
                    let isOldNodeEqualToNewNode = true;
                    if (updateSubSlaInput?.endState) {
                      if (oldNode.id !== +updateSubSlaInput?.endState) {
                        isOldNodeEqualToNewNode = false;
                      }
                    }
                    if (!isOldNodeEqualToNewNode) {
                      return {
                        where: { node: { id: +oldNode.id } },
                        update: {
                          edge: {
                            isDeleted:true, isCanceled:false
                          },
                        },
                      }
                    }

                  }).filter((item) => item != null),

                  ...(updateSubSlaInput?.calendarOfSubSla &&
                  {
                    calendarOfSubSla: willUpdatedSubSlaNode[0]?.calendarOfSubSlaConnection?.edges?.map((oldNode) => {
                      let isOldNodeEqualToNewNode = true;

                      if (oldNode.node.id !== +updateSubSlaInput?.calendarOfSubSla) {
                        isOldNodeEqualToNewNode = false;
                      }

                      if (!isOldNodeEqualToNewNode) {
                        return {
                          where: { node: { id: +oldNode.node.id } },
                          update: {
                            edge: {
                              isDeleted:true, isCanceled:false
                            },
                          },
                        }
                      }

                    }).filter((item) => item != null),
                  }),

                },




                connect: {
                  parentOfSla:
                    !updateSubSlaInput?.parentOfSla ? [] :
                      [updateSubSlaInput?.parentOfSla]?.map((newNode) => {
                        let isOldNodeEqualToNewNode = false;


                        if (willUpdatedSubSlaNode[0]?.parentOfSla[0]?.id == +newNode) {
                          isOldNodeEqualToNewNode = true;
                        }

                        if (!isOldNodeEqualToNewNode) {
                          return {
                            overwrite: false,
                            where: { node: { id: +newNode, } },
                            edge: {
                              isDeleted:false, isCanceled:false
                            },
                          }
                        }

                      }).filter((item) => item != null),


                  startState:
                    !updateSubSlaInput?.startState ? [] :
                      [updateSubSlaInput?.startState]?.map((newNode) => {
                        let isOldNodeEqualToNewNode = false;


                        if (willUpdatedSubSlaNode[0]?.startState[0]?.id == +newNode) {
                          isOldNodeEqualToNewNode = true;
                        }

                        if (!isOldNodeEqualToNewNode) {
                          return {
                            overwrite: false,
                            where: { node: { id: +newNode, } },
                            edge: {
                              isDeleted:false, isCanceled:false
                            },
                          }
                        }

                      }).filter((item) => item != null),


                  endState:
                    !updateSubSlaInput?.endState ? [] :
                      [updateSubSlaInput?.endState]?.map((newNode) => {
                        let isOldNodeEqualToNewNode = false;


                        if (willUpdatedSubSlaNode[0]?.endState[0]?.id == +newNode) {
                          isOldNodeEqualToNewNode = true;
                        }

                        if (!isOldNodeEqualToNewNode) {
                          return {
                            overwrite: false,
                            where: { node: { id: +newNode, } },
                            edge: {
                              isDeleted:false, isCanceled:false
                            },
                          }
                        }

                      }).filter((item) => item != null),

                  calendarOfSubSla:
                    !updateSubSlaInput?.calendarOfSubSla ? [] :
                      [updateSubSlaInput?.calendarOfSubSla]?.map((newNode) => {
                        let isOldNodeEqualToNewNode = false;


                        if (willUpdatedSubSlaNode[0]?.calendarOfSubSla[0]?.id == +newNode) {
                          isOldNodeEqualToNewNode = true;
                        }

                        if (!isOldNodeEqualToNewNode) {
                          return {
                            overwrite: false,
                            where: { node: { id: +newNode, } },
                            edge: {
                              isDeleted:false, isCanceled:false
                            },
                          }
                        }

                      }).filter((item) => item != null)
                },

              });

            ////////////// SUB SLA APPROVERS UPDATE START  ///////////////////////////////////////////////////////////////////////////////
            if (updateSubSlaInput.subSlaApprover && updateSubSlaInput.subSlaApprover?.length > 0) {

              let oldApprover; //:SlaSlaApproverConnectFieldInput[];
              const currentSubSlaAndApprovers = await this.getSubSlaApprovers(id, header);

              if (currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover?.length > 0) {
                oldApprover = {
                  subSlaApprover: [{
                    where: {
                      node: {
                        id: +currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover[0]?.id,
                        isDeleted:false, isCanceled:false
                      }
                    },
                    update: {
                      edge: {
                        isDeleted:true, isCanceled:false
                      }
                    }
                  }
                  ]
                }




              for (let i = 1; i < currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover?.length; i++) {
                if (i == 1) {
                  oldApprover["subSlaApprover"][0]['update']["node"] = {
                    userGroupForSubSlaOut: [{

                      where: {
                        node: {
                          id: +currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover[i]?.id,
                          isDeleted:false, isCanceled:false
                        },
                        edge: {
                          subSlaId: +id
                        }
                      },
                      update: {
                        edge: {
                          isDeleted:true, isCanceled:false
                        }
                      }
                    }
                    ]
                  }
                }
                else if (i == 2) {


                  oldApprover["subSlaApprover"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"] = {
                    userGroupForSubSlaOut: [{

                      where: {
                        node: {
                          id: +currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover[i]?.id,
                          isDeleted:false, isCanceled:false
                        },
                        edge: {
                          subSlaId: +id
                        }
                      },
                      update: {
                        edge: {
                          isDeleted:true, isCanceled:false
                        }
                      }
                    }
                    ]
                  }
                }
                else if (i == 3) {

                  oldApprover["subSlaApprover"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"] = {
                    userGroupForSubSlaOut: [{

                      where: {
                        node: {
                          id: +currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover[i]?.id,
                          isDeleted:false, isCanceled:false
                        },
                        edge: {
                          subSlaId: +id
                        }
                      },
                      update: {
                        edge: {
                          isDeleted:true, isCanceled:false
                        }
                      }
                    }
                    ]
                  }
                }
                else if (i == 4) {
                  oldApprover["subSlaApprover"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"]["userGroupForSubSlaOut"][0]['update']["node"] = {
                    userGroupForSubSlaOut: [{

                      where: {
                        node: {
                          id: +currentSubSlaAndApprovers[0]?.parentOfSlas[0]?.subSla[0]?.subSlaApprover[i]?.id,
                          isDeleted:false, isCanceled:false
                        },
                        edge: {
                          subSlaId: +id
                        }
                      },
                      update: {
                        edge: {
                          isDeleted:true, isCanceled:false
                        }
                      }
                    }
                    ]
                  }
                }
              }


              await this.slaRepository.subSlaModel.update(
                {
                  where: {
                    id
                  },
                  update: { subSlaApprover: oldApprover?.subSlaApprover },
                });
              }

            //  //new approver
            // let newApprover:SlaConnectInput//:  SlaSlaApproverUpdateFieldInput

            //  newApprover = {
            //   slaApprover: [{

            //     overwrite: true,
            //     where: {
            //       node: {
            //         id: +updateSlaInput.slaApprover[0],
            //         isDeleted:false, isCanceled:false,
            //         approverForSlaConnection_SINGLE: {
            //         edge: {
            //           deleteType: "temp",
            //           isDeleted:true, isCanceled:false
            //          }
            //          } ,
            //          approverForSla_SINGLE: {
            //             id: +id
            //          },

            //       }
            //     },
            //     edge: {
            //             isDeleted:false, isCanceled:false,
            //             deleteType: "temp"
            //           },

            //   }
            //   ]

            // }


            //   for (let i = 1; i < updateSlaInput.slaApprover?.length; i++) {

            //     if (i==1){

            //         newApprover.slaApprover[0]["connect"] = [{
            //           userGroupForSlaOut:  [{

            //           overwrite :true,

            //           where: {
            //             node: {
            //               id: +updateSlaInput.slaApprover[i],
            //               isDeleted:false, isCanceled:false,
            //               userGroupForSlaInConnection_SINGLE:{
            //                 edge: {
            //                    slaId : +id,
            //                    deleteType: "temp",
            //                    isDeleted:true, isCanceled:false
            //                  }
            //                },
            //               userGroupForSlaIn_SINGLE: {
            //                 id: +updateSlaInput.slaApprover[i-1]
            //               }

            //               }
            //             },

            //             edge: {

            //               isDeleted:false, isCanceled:false,
            //               slaId: id,
            //               deleteType: "temp"
            //             }

            //          }]
            //        }]
            //       }

            //     else if (i==2){

            //       newApprover.slaApprover[0]["connect"][0].userGroupForSlaOut[0]["connect"] = [{
            //           userGroupForSlaOut:  [{

            //           overwrite :true,

            //           where: {
            //             node: {
            //               id: +updateSlaInput.slaApprover[i],
            //               isDeleted:false, isCanceled:false,
            //               userGroupForSlaInConnection_SINGLE:{
            //                 edge: {
            //                    slaId : +id,
            //                    deleteType: "temp",
            //                    isDeleted:true, isCanceled:false
            //                  }
            //                },
            //               userGroupForSlaIn_SINGLE: {
            //                 id: +updateSlaInput.slaApprover[i-1]
            //               }

            //               }
            //             },

            //             edge: {
            //               isDeleted:false, isCanceled:false,
            //               slaId: id,
            //               deleteType: "temp"
            //             }

            //          }]
            //        }]
            //       }
            //       else if (i==3){

            //         newApprover.slaApprover[0]["connect"][0].userGroupForSlaOut[0]["connect"][0].userGroupForSlaOut[0]["connect"] = [{
            //           userGroupForSlaOut:  [{

            //           overwrite :true,

            //           where: {
            //             node: {
            //               id: +updateSlaInput.slaApprover[i],
            //               isDeleted:false, isCanceled:false,
            //               userGroupForSlaInConnection_SINGLE:{
            //                 edge: {
            //                    slaId : +id,
            //                    deleteType: "temp",
            //                    isDeleted:true, isCanceled:false
            //                  }
            //                },
            //               userGroupForSlaIn_SINGLE: {
            //                 id: +updateSlaInput.slaApprover[i-1]
            //               }

            //               }
            //             },

            //             edge: {
            //               isDeleted:false, isCanceled:false,
            //               slaId: id,
            //               deleteType: "temp"
            //             }

            //          }]
            //        }]
            //       }
            //       // else if (i==4){

            //       //   newApprover.slaApprover[0]["connect"][0].userGroupForSlaOut[0]["connect"][0].userGroupForSlaOut[0]["connect"][0].userGroupForSlaOut[0]["connect"] = [{
            //       //     userGroupForSlaOut:  [{

            //       //     overwrite :true,

            //       //     where: {
            //       //       node: {
            //       //         id: +updateSlaInput.slaApprover[i],
            //       //         isDeleted:false, isCanceled:false,
            //       //         userGroupForSlaInConnection_SOME:{
            //       //           edge: {
            //       //              slaId : +id,
            //       //              deleteType: "temp",
            //       //              isDeleted:true, isCanceled:false
            //       //            }
            //       //          },
            //       //         userGroupForSlaIn_SOME: {
            //       //           id: +updateSlaInput.slaApprover[i-1]
            //       //         }

            //       //         }
            //       //       },

            //       //       edge: {
            //       //         isDeleted:false, isCanceled:false,
            //       //         slaId: id,
            //       //         deleteType: "temp"
            //       //       }

            //       //    }]
            //       //  }]
            //       // }
            //     }

            //   await this.slaRepository.slaModel.update(
            //       {
            //         where: {
            //           id
            //         },
            //         connect: { slaApprover: newApprover.slaApprover },
            //       });

               //////////////////////////////////////////////////////////////////////////////////////////////
               let newApprover:SubSlaConnectInput//:  SlaSlaApproverUpdateFieldInput
               newApprover =  {
                subSlaApprover: [{
                overwrite:  false,
                where: {
                  node: {
                    id: +updateSubSlaInput.subSlaApprover[0],
                    isDeleted:false, isCanceled:false,



                }
               },
               edge: {
                    createdDate: currentDateTimeAsUTC,
                    isDeleted:false, isCanceled:false,
                    deleteType: "temp"
                  }

              }]

            }

          for (let i = 1; i < updateSubSlaInput.subSlaApprover?.length; i++) {

            if (i==1){

                newApprover.subSlaApprover[0]["connect"] = [{
                  userGroupForSubSlaOut: [{
                    overwrite:false,

                    where: {
                      node: {
                        id: +updateSubSlaInput.subSlaApprover[i],
                        isDeleted:false, isCanceled:false,

                     }
                   },
                      edge: {
                        createdDate: currentDateTimeAsUTC,
                        isDeleted:false, isCanceled:false,
                        subSlaId: id,
                        deleteType: "temp"
                      }
                  }
                  ]
               }]
              }

            else if (i==2){

              newApprover.subSlaApprover[0]["connect"][0].userGroupForSubSlaOut[0]["connect"] = [{
                  userGroupForSubSlaOut: [{
                    overwrite:false,

                    where: {
                      node: {
                        id: +updateSubSlaInput.subSlaApprover[i],
                        isDeleted:false, isCanceled:false,

                     }
                   },
                      edge: {
                        createdDate: currentDateTimeAsUTC,
                        isDeleted:false, isCanceled:false,
                        subSlaId: id,
                        deleteType: "temp"
                      }
                  }
                  ]
               }]
              }
              else if (i==3){

                newApprover.subSlaApprover[0]["connect"][0].userGroupForSubSlaOut[0]["connect"][0].userGroupForSubSlaOut[0]["connect"] = [{
                  userGroupForSubSlaOut: [{
                    overwrite:false,

                    where: {
                      node: {
                        id: +updateSubSlaInput.subSlaApprover[i],
                        isDeleted:false, isCanceled:false,

                     }
                   },
                      edge: {
                        createdDate: currentDateTimeAsUTC,
                        isDeleted:false, isCanceled:false,
                        subSlaId: id,
                        deleteType: "temp"
                      }
                  }
                  ]
               }]
              }

            }

          await this.slaRepository.subSlaModel.update(
              {
                where: {
                  id
                },
                connect: { subSlaApprover: newApprover.subSlaApprover },
              });

              // sla - usergroup arası ilk approver ilişkisini siler (isDeleted:true, isCanceled:false deletedDate:..,  deleteType:'perm')
              await this.slaRepository.subSlaModel.update({
                where: {id: +id},
                update: {
                  subSlaApprover: [{
                    update: {
                      edge: {
                        deleteType: "perm",
                        deletedDate: currentDateTimeAsUTC,
                      },
                    },
                    where: {
                       edge: {
                        deleteType: "temp",
                        isDeleted:true, isCanceled:false
                       }
                    }
                  }]
                }

              });
              // user gruplar arası kullanılmayan slaapprover relaltion larını siler. (isDeleted:true, isCanceled:false, deletedDate:..,  deleteType:'perm')
              await this.workSpaceService.deleteSubSlaApproverRelations(id, header);

            }
            ////////////////////////////////////////SUB SLA APPROVERS UPDATE  END/////////////////////////////////////////////////////////
            return subSlaNode.subSlas[0];
          }
          else {
            //throw new HttpException('Sub SLA bulunamadı',HttpStatus.NOT_FOUND)
            console.log(`${id} nolu Sub SLA bulunamadı`);   // mesaj olarak fırlatılabilirmi cliente

          }


        }),
        )
      }


    } catch (e) {
      throw e;
    }
  }

  async getSubSlaApprovers(subSlaId, header) {
    try {
      let { realm, language } = header;
      let id = +subSlaId;
      let subSlaApprovers; //: SubSlaApproverProperties
      subSlaApprovers = await this.slaRepository.slaMainModel.find({
        selectionSet: `
        {
          parentOfSlas(where: {
            isDeleted:false, isCanceled:false,
             subSla_SINGLE: {
              id: ${id}
            }
          }) {
            name
            createdAt
            subSla(where: {id: ${id}}) {
              name
              subSlaApprover {
                id
                name
              }
            }
          }
         }

        `
        ,
        where: { realm, isDeleted:false, isCanceled:false }
      });

      if (subSlaApprovers[0]?.parentOfSlas[0]?.subSla[0].subSlaApprover.length > 0) {
        let approverArray = [{ id: +subSlaApprovers[0]?.parentOfSlas[0]?.subSla[0].subSlaApprover[0]?.id,
                               name:subSlaApprovers[0]?.parentOfSlas[0]?.subSla[0].subSlaApprover[0]?.name }];

        let apprvr = subSlaApprovers[0]?.parentOfSlas[0]?.subSla[0].subSlaApprover[0]?.id
        let i = 1;

        for (let j = 0; j < i; j = j + 0) {
          const nextApprover = await this.slaRepository.userGroupVirtualWorkSpaceModel.find({
            selectionSet: `
              {
                id
                name
                userGroupForSubSlaOutConnection(
                  where: {
                    edge: {
                      isDeleted:false, isCanceled:false,
                      subSlaId: ${id}
                    }
                  }
                ) {
                  edges {
                    node {
                      id
                      name
                    }
                  }
                }
          }
            `
            ,
            where: { id: +apprvr }
          });
          if (nextApprover[0]?.userGroupForSubSlaOutConnection?.edges.length > 0) {
            approverArray.push({ id: +nextApprover[0]?.userGroupForSubSlaOutConnection?.edges[0]?.node?.id,
              name: nextApprover[0]?.userGroupForSubSlaOutConnection?.edges[0]?.node?.name });
            apprvr = +nextApprover[0]?.userGroupForSubSlaOutConnection?.edges[0]?.node?.id;
          }
          else {
            j = 1;
          }
        }

        let subSlaAndApprovers = [
         {
            parentOfSlas: [{
            subSla: [{
            subSlaApprover: approverArray
          }]
        }]
      }
      ] as SlaMain[];

        return subSlaAndApprovers;
      }

        let subSlaAndApprovers = [
           {
            parentOfSlas: [{
             subSla: [{
              subSlaApprover: []
            }]
          }]}
        ] as SlaMain[];

        return subSlaAndApprovers;

    } catch (e) {
      throw e;
    }
  }

  async importSlaPenaltyParametersWithExcel(header, file: Express.Multer.File) {

  try {
   const { realm } = header;
    if (!file.buffer) {
    throw new BadRequestException('Dosya içeriği (buffer) bulunamadı.');
  }

  const workbook = XLSX.read(file.buffer, { type: 'buffer' });

  const allSheetDataParams = {};

  if (workbook.SheetNames.length === 0) {
    throw new BadRequestException('Yüklenen Excel dosyasında sayfa bulunamadı.');
  }

  const sheetNameMapping = ['usageService', 'serviceHDK', 'biza'];
  const columnNameMap: Record<string, string> = {
    'SLA Türü': 'slaType',
    'Sınıf Tipi': 'classType',
    'Değer': 'value',
    'Code': 'code',
    'Kesinti Oranı': 'penaltyRate',
    'Hata Puanı': 'errorScore',
    'Hizmet Kodu': 'serviceCode',
    'Hizmet': 'service',
    'HDK - Hizmet Düzeltme Katsayısı': 'serviceCorrectionCoefficient',
  };

  workbook.SheetNames.forEach((originalSheetName, index) => {
    const sheet = workbook.Sheets[originalSheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    // Kolon adlarını İngilizce isimlerle değiştir
    const mappedData = (jsonData as any[]).map((row) => {
      const newRow = {};
      for (const key in row) {
        const mappedKey = columnNameMap[key] || key; // eşleşme yoksa orijinal anahtar kalır
        newRow[mappedKey] = row[key];
      }
      return newRow;
    });

    const mappedSheetName = sheetNameMapping[index] || `data${index + 1}`;
    allSheetDataParams[mappedSheetName] = JSON.stringify(mappedData);
  });
  /*


    parent: PenaltyParametersMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  */

  const result = await this.neo4jService.write(
    `
    OPTIONAL MATCH (existingNode:PenaltyParameters)
    WITH existingNode.filePath AS previousFilePath, existingNode.createdAt AS originalCreatedAt
    MERGE (n:PenaltyParameters)

    ON CREATE SET
      n += $allSheetDataParams,
      n.filePath = $originalFilenameParam,
      n.createdAt = localdatetime(),
      n.updatedAt = localdatetime(),
      n.operation = 'CREATED',
      n.key = randomUUID(),
      n.isDeleted = false,
      n.isCanceled = false,
      n.isActive = true,
      n.canDelete = true,
      n.tanent = "${realm}"

    ON MATCH SET
      n += $allSheetDataParams,
      n.filePath = $originalFilenameParam,
      n.createdAt = originalCreatedAt,
      n.updatedAt = localdatetime(),
      n.operation = 'UPDATED',
      n.isDeleted = false,
      n.isCanceled = false,
      n.isActive = true

    RETURN
      n,
      n.operation AS operationPerformed,
      previousFilePath
    `,
    {
      allSheetDataParams,
      originalFilenameParam: file.originalname,
    }
  );

  if (result.records.length === 0) {
    return {
      message: 'Neo4j işlemi başarısız oldu veya node bulunamadı/oluşturulamadı.',
      node: null,
      operation: null,
      oldFilePath: null,
    };
  }

  const record = result.records[0];
  const rawNodeProperties = record.get('n').properties;
  const operation = record.get('operationPerformed');
  const oldFilePath = record.get('previousFilePath');

  const finalNodeProperties = { ...rawNodeProperties };
  for (const key in finalNodeProperties) {
    if (typeof finalNodeProperties[key] === 'string') {
      try {
        finalNodeProperties[key] = JSON.parse(finalNodeProperties[key]);
      } catch (e) {
        console.warn(`Could not parse JSON for property ${key} from Neo4j: ${finalNodeProperties[key]}`);
      }
    }
  }

  let message: string;
  if (operation === 'CREATED') {
    message = `Excel verisi başarıyla yüklendi ve Neo4j’ye yeni bir node olarak eklendi.`;
  } else if (operation === 'UPDATED') {
    message = `Excel verisi başarıyla yüklendi ve Neo4j’deki mevcut node güncellendi.`;
  } else {
    message = 'Excel verisi Neo4j’ye aktarıldı, ancak işlem türü belirlenemedi.';
  }

  //Ana node a bağlama ///////

    await this.slaRepository.penaltyParametersModel.update({

      where: {
        id: result.records[0].get('n').identity.toInt(),
        isDeleted: false,
        isCanceled: false
      },
      connect: {
        parent: {
          where: { node: { isDeleted: false, isCanceled: false } },
          edge: {
            isDeleted: false,
            isCanceled: false,
          }
        }
      }

    });
  ////////////////////////////
  //// penalty class nodeların update edilmesi (jsondan değerlerin alınıp node'lara yazılması) ////
   await this.setPenaltyParameterValuesToNodes(header);
  ///////////////////////////////////////////////////////////////////////////////////////////////////

  return {
    message,
    node: finalNodeProperties,
    operation,
    oldFilePath,
  };

  }
  catch (error) {
    console.log(error)
    throw error;
  }




}

  async  calculateSlaPenalty({
  equationId,
  variableValues
}: {
  equationId: number,
  variableValues: { [key: string]: number }
}): Promise<number> {
  // 1) fetch the equation record
  const [equation] = await this.slaRepository.equationModel.find({
    where: { id: equationId, isDeleted: false }
  });
  if (!equation) {
    throw new Error(`Equation with id ${equationId} not found`);
  }

  // 2) parse out the stored minMaxMap
  const minMaxMap: Record<string, { min?: number; max?: number }> =
    JSON.parse(equation?.minMaxMap || '{}');

  // 3) helper: escape + replace \mathit{VAR} → VAR_italic, build assignments
  function prepareEquation(
    rawEquation: string,
    providedValues: { [key: string]: number },
    minMaxConstraints: Record<string, { min?: number; max?: number }>
  ) {
    // escape single backslashes so the ComputeEngine parser sees them
    const escaped = rawEquation.replace(/\\/g, '\\\\');

    const varRegex = /\\\\mathit\{([A-Za-z0-9_]+)\}/g;
    let match: RegExpExecArray | null;
    const assignments: Record<string, number> = {};
    let modified = escaped;

    while ((match = varRegex.exec(escaped)) !== null) {
      const name = match[1];
      const italic = `${name}_italic`;

      // swap out the mathit call
      modified = modified.replace(
        new RegExp(`\\\\\\\\mathit\\{${name}\\}`, 'g'),
        italic
      );

      // Get the raw value from providedValues or use min as fallback
      const raw = providedValues[name];
      let num = typeof raw === 'number' && !isNaN(raw)
        ? raw
        : (minMaxConstraints[name]?.min ?? 0);

      // Apply min/max constraints if they exist
      const constraints = minMaxConstraints[name];
      if (constraints) {
        if (typeof constraints.min === 'number' && num < constraints.min) {
          num = constraints.min;
        }
        if (typeof constraints.max === 'number' && num > constraints.max) {
          num = constraints.max;
        }
      }

      assignments[italic] = num;
    }

    return { equation: modified, assignments };
  }

  // 4) prepare
  const { equation: eqStr, assignments } = prepareEquation(
    equation.equation,    // your raw LaTeX string column
    variableValues,
    minMaxMap
  );

  // 5) assign & eval
  const ce = new ComputeEngine();
  for (const [varName, val] of Object.entries(assignments)) {
    ce.assign(varName, val);
  }

  const expr = ce.parse(equation.equation);
  const boxed = expr.evaluate();
  const result = boxed.valueOf?.() ?? NaN;

  if (typeof result !== 'number' || isNaN(result)) {
    // fallback to symbolic if not fully numeric
    console.warn('Non‑numeric SLA penalty:', boxed.print());
    throw new Error('SLA penalty could not be fully evaluated to a number');
  }

  return result;
}


  async getSlaDetail(header, slaId:string) {
    try {
      if (!slaId) {
        return "No Sla"
      }
      const { realm, language } = header;
      const id = +slaId;

      const slaDetail = await this.slaRepository.slaModel.find({
        selectionSet: `
          {
            categoryProtocolCode
            performanceParameter 
            subSlaConnection(where: {node: { isDeleted:false, isCanceled:false }, edge: { isDeleted:false, isCanceled:false }}) {
              edges {

                 node {
                  
                  subSlaType
                  time
                 }
              }
            }

          }
          `,
          where: {
            id: +slaId,
            isCanceled: false,
            isDeleted: false
          }
    });

    let timeList = [];



    if (slaDetail?.[0]?.subSlaConnection?.edges?.length > 0) {

      for (let subSla in slaDetail[0].subSlaConnection.edges) {
        let result = "000-00-00";
        let totalTime = 0;

        let time = slaDetail[0].subSlaConnection.edges[subSla].node.time

        let tm = time?.split(':');
        totalTime = (+tm[0] * 24 * 60 + +tm[1] * 60 + +tm[2]);

        const minute = totalTime%60;
        const hourTemp = parseInt(((totalTime) / 60).toString()) ;
        const hour = hourTemp%24;
        const day =  parseInt(((hourTemp) / 24).toString()) ;
        result = String(day).padStart(3, '0')+':' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
        let key = slaDetail[0].subSlaConnection.edges[subSla].node.subSlaType;
        timeList.push({[key]: result});
      }
    }
    const result = {timeList, categoryProtocolCode: slaDetail?.[0]?.categoryProtocolCode, performanceParameter:slaDetail?.[0]?.performanceParameter   } 
    return result;

   }
    catch (error) {
      console.error('Error in getSlaDetail:', error);
      throw error;
    }

  }

  async getSLAsCalculationParameters(header, lang) {
    try {
      const { realm, language } = header;

      const currentSlaNode = await this.slaRepository.slaModel.find({
        selectionSet: `
          {
                    id
                    name
                    categoryProtocolCode
                    performanceParameter
                    performanceParameterDescription
                    performanceParameterTitle


                    penaltyConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false, language: "${lang}" }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                          name
                        }
                      }
                    }

                    penaltyIssueRequestTypeConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false, language: "${lang}" }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                          name
                        }
                      }
                    }


                    slaTypeConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false, language: "${lang}" }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                          name
                        }
                      }
                    }

          }
        `,
        where: {isDeleted:false, isCanceled:false}



      });



       const penaltyParameterNode  = await this.slaRepository.penaltyParametersModel.find({
        where: {isDeleted: false, isCanceled: false},
        selectionSet: `{
          serviceHDK
          usageService
        }`
       })



       let penaltyParametersJSONstr = penaltyParameterNode?.[0]?.usageService;
       let penaltyParametersServiceHDKJSONstr = penaltyParameterNode?.[0]?.serviceHDK;

       const penaltyParametersServiceHDKJSON = JSON.parse(penaltyParametersServiceHDKJSONstr)
       const penaltyParametersJSON = JSON.parse(penaltyParametersJSONstr);

      //  let resultPenaltyRate = {};
      //  let resultErrorScore = {};

       let result = [];

       for (let i in currentSlaNode) {
         const sla = currentSlaNode?.[i];
         for (let j in sla?.penaltyConnection?.edges) {
          const penalty = sla?.penaltyConnection?.edges?.[j]?.node;
           const value = penaltyParametersJSON.find(param => param.code === penalty.code);
          // const serviceValue = penaltyParametersServiceHDKJSON?.find(serviceParam => serviceParam.serviceCode === penalty.code);
          // if (value) {
          //   resultPenaltyRate["class"]= value?.classType,
          //   resultPenaltyRate["code"] = penalty?.code,
          //   resultPenaltyRate["name"] =  penalty?.name,
          //   resultPenaltyRate[value?.classType] = value?.penaltyRate;
          //   resultErrorScore["class"]= value?.classType,
          //   resultErrorScore["code"] = penalty?.code,
          //   resultErrorScore["name"] =  penalty?.name,
          //   resultErrorScore[value?.classType] = value?.errorScore;
          // }
          // if (serviceValue) {


          //   resultPenaltyRate["code"] = serviceValue?.serviceCode,
          //   resultPenaltyRate["name"] = serviceValue?.service,
          //   resultPenaltyRate["HDK"] = serviceValue?.serviceCorrectionCoefficient;
          //   resultErrorScore["code"] = serviceValue?.serviceCode,
          //   resultErrorScore["name"] =  serviceValue?.service,
          //   resultErrorScore["HDK"] = serviceValue?.serviceCorrectionCoefficient;
          // }
        //   result.push({
        //    slaId: sla.id,
        //    sla: sla.name,
        //    penaltyRates: resultPenaltyRate,
        //    errorScores: resultErrorScore
          result.push({
            slaId: sla.id,
            sla: sla.name,
            class: value?.classType,
            code: penalty?.code,
            name: penalty?.name,
          })
        }


          for (let k in sla?.penaltyIssueRequestTypeConnection?.edges) {
          const penalty = sla?.penaltyIssueRequestTypeConnection?.edges?.[k]?.node;
          // const value = penaltyParametersJSON.find(param => param.code === penalty.code);
          const serviceValue = penaltyParametersServiceHDKJSON?.find(serviceParam => serviceParam.serviceCode === penalty.code);
          // if (value) {
          //   resultPenaltyRate["class"]= value?.classType,
          //   resultPenaltyRate["code"] = penalty?.code,
          //   resultPenaltyRate["name"] =  penalty?.name,
          //   resultPenaltyRate[value?.classType] = value?.penaltyRate;
          //   resultErrorScore["class"]= value?.classType,
          //   resultErrorScore["code"] = penalty?.code,
          //   resultErrorScore["name"] =  penalty?.name,
          //   resultErrorScore[value?.classType] = value?.errorScore;
          // }
          // if (serviceValue) {


          //   resultPenaltyRate["code"] = serviceValue?.serviceCode,
          //   resultPenaltyRate["name"] = serviceValue?.service,
          //   resultPenaltyRate["HDK"] = serviceValue?.serviceCorrectionCoefficient;
          //   resultErrorScore["code"] = serviceValue?.serviceCode,
          //   resultErrorScore["name"] =  serviceValue?.service,
          //   resultErrorScore["HDK"] = serviceValue?.serviceCorrectionCoefficient;
          // }
        //   result.push({
        //    slaId: sla.id,
        //    sla: sla.name,
        //    penaltyRates: resultPenaltyRate,
        //    errorScores: resultErrorScore
          result.push({
            slaId: sla.id,
            sla: sla.name,
            class: 'IssueRequestType',
            code: serviceValue?.code,
            name: serviceValue?.service,
          })
        }
       }

      return result;
    } catch (error) {
      console.error('Error in getSLAsCalculationParameters:', error);
      throw error;
    }
  }


  async setPenaltyParameterValuesToNodes(header) {
    try {
      const { realm, language } = header;

      const penaltyParameterNode  = await this.slaRepository.penaltyParametersModel.find({
        where: {isDeleted: false, isCanceled: false},
        selectionSet: `{
          serviceHDK
          usageService

        }`
       })

  
       let penaltyParametersJSONstr = penaltyParameterNode?.[0]?.usageService;
       let penaltyParametersServiceHDKJSONstr = penaltyParameterNode?.[0]?.serviceHDK;

       const penaltyParametersServiceHDKJSON =  JSON.parse(penaltyParametersServiceHDKJSONstr);
       const penaltyParametersJSON = JSON.parse(penaltyParametersJSONstr);


       

       await this.classificationService.updatePenaltyClassifications(penaltyParametersJSON,header)
       
       await this.classificationService.updatePenaltyClassifications(penaltyParametersServiceHDKJSON,header)


    } catch (error) {
      console.error('Error in getSlaPenaltyParameters:', error);
      throw error;
    }
  }

}

