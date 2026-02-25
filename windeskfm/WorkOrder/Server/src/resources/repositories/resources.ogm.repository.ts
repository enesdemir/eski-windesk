import { forwardRef, HttpException, Inject, Injectable } from '@nestjs/common';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';

import { Resource } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { OgmService } from 'src/ogm/ogm.service';
import { ResourcesOgmInterface } from 'src/common/interface/resources.ogm.interface';

import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { WorkSpaceEnvironmentModelClass } from '../model/resources.model';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { request } from 'http';
import { ClassificationService } from 'src/classification/classification.service';

@Injectable()
export class ResourcesOgmRepository extends WorkSpaceEnvironmentModelClass  implements ResourcesOgmInterface<Resource> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly workSpaceService: WorkSpaceService,
    private readonly classificationService: ClassificationService,

   @Inject('OGM_SERVICE')
      protected readonly ogmService: OgmService,
    ) {
      super(ogmService);
    }
  async addRequestTypeToWorkSpaceResources(idCodeArrayInput, header) {
    try {
      const {realm, user } = header;
      const {id:workSpaceId, codes} = idCodeArrayInput;
      const workSpace =  await this.workSpaceService.getWorkSpace(header, +workSpaceId);
      const availableRequestTypes = workSpace?.workSpaceEnvironmentsConnection?.edges?.[0]?.node?.requestTypeByConnection?.edges?.length > 0 ?
               workSpace?.workSpaceEnvironmentsConnection?.edges?.[0]?.node?.requestTypeByConnection?.edges  : undefined; 
  
      const newRequestTypes = [];
      await Promise.all(codes?.map(async (code) => {                                  
        const ids =await this.classificationService.getTrustedClassification(header, "issueRequestType", code);
        for (let id in ids) {
          newRequestTypes.push(ids[id])
        }

      }),)          
         

      const resourcesNodeId = +workSpace?.workSpaceEnvironmentsConnection.edges[0].node.id;

    
      



     const result = await this.WorkSpaceEnvironmentModel.update({
         where: {id: +resourcesNodeId },


         
            //  update: {
            //   ...(availableRequestTypes && {
            //     requestTypeBy:
  
            //         availableRequestTypes?.map((avaibleRequestType) => {
            //           let isExists = newRequestTypes?.length > 0 ? false: true;
            //           for (let newRequest in newRequestTypes) {
            //             avaibleRequestType?.node?.id === newRequestTypes[newRequest] ? isExists = true : isExists = false;
            //             if (isExists) {
            //               break
            //             }
            //           }
            //           if (!isExists) {
            //             return {
            //                 where: {
            //                   node: {
            //                     id: +avaibleRequestType?.node?.id
            //                   }
            //                 },
            //                 update: {
            //                   edge: {
            //                     isDeleted: true
            //                   }
            //                 }
            //               }
            //           }
            //         }).filter((item) => item != null)
                    
            //   })
            // },
            
            connect: {
            
              ...(availableRequestTypes && newRequestTypes?.length > 0 && {
                requestTypeBy: newRequestTypes?.map((id) => {
                  let isExists = false;
                  let newId; 
                  for (let oldRequestType in availableRequestTypes) {
                    availableRequestTypes[oldRequestType]?.node?.id === id ? isExists = true : isExists = false;
                    newId = id;
                    if (isExists) {
                      break
                    }
                  }
                  if (!isExists) {
                    return {
                      
                          where: {
                            node: {
                              id: +newId,
    
                            }
                          },
                          edge: {
                            isDeleted: false, isCanceled: false
                          },
                          overwrite: false
                        
                      }
                  }

                }).filter((item) => item != null)
              }) ,


      
              ...(!availableRequestTypes  && newRequestTypes?.length > 0 && {
                requestTypeBy:
                newRequestTypes?.map((id) => {
                  return {  
                    
                    where: {
                      node: {
                        id: +id
         
                      }
                    },
                    edge: {
                      isDeleted: false, isCanceled: false
                    },
                    overwrite: false
                 }
                })
              })
            }
          })
     return result;

    }
    catch (error) {
      throw error
    }


     
  }
   
  async deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput, header) {
    try {
      const {realm, user } = header;
      const {id:workSpaceId, codes} = idCodeArrayInput;
      const workSpace =  await this.workSpaceService.getWorkSpace(header, +workSpaceId);
      const availableRequestTypes = workSpace?.workSpaceEnvironmentsConnection?.edges?.[0]?.node?.requestTypeByConnection?.edges?.length > 0 ?
               workSpace?.workSpaceEnvironmentsConnection?.edges?.[0]?.node?.requestTypeByConnection?.edges  : undefined; 
  
      const willDeleteRequestTypes = [];
      await Promise.all(codes?.map(async (code) => {                                  
        const ids =await this.classificationService.getTrustedClassification(header, "issueRequestType", code);
        for (let id in ids) {
          willDeleteRequestTypes.push(ids[id])
        }

      }),)          
         

    const resourcesNodeId = +workSpace?.workSpaceEnvironmentsConnection.edges[0].node.id;
     const result = await this.WorkSpaceEnvironmentModel.update({
         where: {id: +resourcesNodeId },
             update: {
              ...(availableRequestTypes && {
                requestTypeBy:
  
                    availableRequestTypes?.map((avaibleRequestType) => {
                      let isExists = willDeleteRequestTypes?.length > 0 ? true: false;
                      for (let willDeleteRequest in willDeleteRequestTypes) {
                        avaibleRequestType?.node?.id === willDeleteRequestTypes[willDeleteRequest] ? isExists = true : isExists = false;
                        if (isExists) {
                          break
                        }
                      }
                      if (isExists) {
                        return {
                            where: {
                              node: {
                                id: +avaibleRequestType?.node?.id
                              }
                            },
                            update: {
                              edge: {
                                isDeleted: true
                              }
                            }
                          }
                      }
                    }).filter((item) => item != null)
                    
              })
            },
            
          })
     return result;

    }
    catch (error) {
      throw error
    }


     
  }
  
  
} 
