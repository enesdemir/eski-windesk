import { Injectable,Inject,forwardRef, HttpException, Logger } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import {
  assignDtoPropToEntity,
  Neo4jService,
} from 'sgnm-neo4j';
import { v4 as uuidv4 } from 'uuid';
import { I18nService } from 'nestjs-i18n';
import { OgmService } from 'src/ogm/ogm.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { EmployeeOperationsInterface } from 'src/common/interface/employeeOperations.interface';
import { Employee, VirtualUser } from '../entities/employee-operations.entity';
import { EmployeeOperationsModelClass } from '../model/employee-operations.model';
import { Entity } from 'src/infra/repositories/infra.repository';
import { SortDirection } from 'src/ogm/types/type-definition.ogm.GENERIC';

import { BufferedFile } from 'src/common/interface/file.model';
import { RelationName } from 'src/common/const/relation.name.enum';
import { user_has_picture, user_has_picture_object, user_node_not_found, user_node_not_found_object } from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { ImageEntity } from '../entities/document.entity';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { createConnection } from 'net';
import { UserInput } from 'src/graphql/gql-types';
import { override } from 'joi';
import { AuditLogService } from 'src/audit-log/audit-log.service';
const FormData = require('form-data');


@Injectable()
                                      
export class EmployeeOperationsRepository extends EmployeeOperationsModelClass  implements EmployeeOperationsInterface<Employee> {

  private readonly logger = new Logger(EmployeeOperationsRepository.name);

  constructor(
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    private readonly i18n: I18nService,
    private readonly configService: ConfigService,
    public readonly httpService: HttpRequestHandler,
    public readonly configservice: ConfigService,
    private readonly kafkaService: NestKafkaService,
    private readonly auditLogService: AuditLogService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }


  public createAuditLogFromHeader(
    header: { realm?: string; user?: { id?: string } },
    action: string,
    resource?: string,
    metadata?: Record<string, unknown>,
  ): void {
    const actorId = header?.user?.id;
    const realm = header?.realm ?? 'EMPLOYEE';
    if (!actorId) return;

    this.auditLogService
      .create({ action, actorId, realm, resource, metadata })
      .catch((err) => this.logger.warn('Audit log failed', err));
  }


/**
 * Create a new employee with optional company relationship
 * @param employeeInput - Employee data including company information
 * @param category - Employee category information  
 * @param header - Request headers containing realm and user info
 * 
 * Note: The 'company' field must be a Company UID to create proper relationship with Company node
 */
async create(employeeInput,category, header) {

  try {

  const {realm, user, authorization, language} = header;
  const {employeePropsInput, employeeStatu} = employeeInput;
  let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))
  let currentDateTimeAsUTCStr = await getCurrentTimeForTimeZone('UTC');

  const categories = category?.map((item) => {
    return item?.id;
  });

  const employeeEntity = new Employee()
  const  {workSpaces, company, gender, ...empProps} = employeePropsInput
  let combinedInput = assignDtoPropToEntity(employeeEntity, empProps);

  // Handle company connection - only accept UID
  let companyConnection = {};

  // Check if company UID is provided
  if (company && company.trim() !== '') {
    // Try to find company by UID and create relationship
    try {
      const existingCompany = await this.companyModel.find({
        where: { uid: company },
        selectionSet: `{ uid name }`
      });
      
      if (existingCompany && existingCompany.length > 0) {
        // Company exists, create connection
        companyConnection = {
          Company: {
            connect: {
              where: {
                node: { uid: company }
              },
              edge: { isDeleted: false }
            }
          }
        };
      } else {
        console.warn('Company not found with UID:', company);
      }
    } catch (error) {
      console.error('Error finding company by UID:', error);
    }
  }

  // Don't store company as a string property anymore
  combinedInput.company = '';
  
  // Add gender if provided
  if (gender) {
    combinedInput.gender = gender;
  }

  const virtualUser = new VirtualUser();
     let combinedVirtualUserInput = assignDtoPropToEntity(virtualUser, {pid:combinedInput?.pid});

  const {employees} = await this.employeeModel.create({
    input: [{
      ...combinedInput,
      ...companyConnection, // Add company connection if exists
      parentOfEmployee: {
       connect: {
        where: {
          node: {
            realm, isDeleted: false
          }
        },
        edge: {isDeleted:false}
       }
      },
      userOfEmployee: {
        create: {
          node: {
             ...combinedVirtualUserInput,
               parentOfUser: 
                 {connect:
                   {where:
                     {node:{realm, isDeleted:false}},
                     edge: {isDeleted:false}
                   }
                 }
                },
          edge: {isDeleted:false}      
        }
      },

      statuOfEmployee: {
        connect: [{
          where: {
            node: {
              code:employeeStatu, isDeleted: false, trParentOfEmployeeStatuConnection: {
                edge: {isDeleted:false},
                node: {
                  isDeleted:false,
                  realm
                }
              }
            }
          },
          edge: {isDeleted:false, createdAt: currentDateTimeAsUTCStr, createdAtStr: new Date().toISOString() }
         },
         {
          where: {
            node: {
              code:employeeStatu, isDeleted: false, enParentOfEmployeeStatuConnection: {
                edge: {isDeleted:false},
                node: {
                  isDeleted:false,
                  realm
                }
              }
            }
          },
          edge: {isDeleted:false, createdAt: currentDateTimeAsUTCStr, createdAtStr: new Date().toISOString()}
         },
         {
          where: {
            node: {
              code:employeeStatu, isDeleted: false, arParentOfEmployeeStatuConnection: {
                edge: {isDeleted:false},
                node: {
                  isDeleted:false,
                  realm
                }
              }
            }
          },
          edge: {isDeleted:false, createdAt: currentDateTimeAsUTCStr, createdAtStr: new Date().toISOString()}
         }
        ]
      },


      
    }]
  });

  const emp = await this.employeeModel.find({
    selectionSet: ` {
      uid
    }
    `,
    where: {
      key: employees?.[0]?.key,
    }
  })

  const foreignWorkSpaceUrl = await this.configService.get('WORKSPACE_URL')+'/get/WorkSpace/'//+ referenceId;????? 
  const foreignRequestTypeUrl = await this.configService.get('WORKORDER_CLASSIFICATION_URL')+'/get/classification/'//+ referenceId;????? 
  const foreignWorkSpaceGetAllUrl = await this.configService.get('WORKSPACE_URL')+'/all/workSpaces';



  let requestTypesDublicate = [];
  employeePropsInput?.workSpaces?.map((ws) => {
    ws?.requestTypes?.map((reqType) => {
       reqType?.id?.map((idUni) => {
        requestTypesDublicate.push({workSpaceId: ws?.workSpaceId, code: reqType?.code, id:idUni, language: reqType?.language})
      })
    })
  })
  const workSpaceRequestTypesUnique = requestTypesDublicate.filter(
    (obj, index, self) =>
      index === self.findIndex((o) => o.workSpaceId === obj.workSpaceId && o.id === obj.id && o.code === obj.code && o.language === obj.language),
)
  const requestTypesUnique = requestTypesDublicate.filter(
          (obj, index, self) =>
            index === self.findIndex((o) => o.id === obj.id && o.code === obj.code && o.language === obj.language),
      )
  
  const workSpacesUnique = workSpaces.filter(
    (obj, index, self) =>
      index === self.findIndex((o) => o.workSpaceId === obj.workSpaceId),
)     

  const avaiableAndConnectedWorkSpaces = await this.workSpaceMainModel.find({
    selectionSet: `{
      workSpacesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:false} }) {
        edges {
          node {
            referenceId
          }
        }
      }
    }`,
    where: {
      realm, isDeleted:false
    }
  });


  const avaiableButNotConnectedWorkSpaces = await this.workSpaceMainModel.find({
    selectionSet: `{
      workSpacesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:true} }) {
        edges {
          node {
            referenceId
          }
        }
      }
    }`,
    where: {
      realm, isDeleted:false
    }
  });

  const avaiableAndConnectedRequestTypes = await this.requestTypeMainModel.find({
    selectionSet: `{
      requestTypesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:false} }) {
        edges {
          node {
            referenceId
          }
        }
      }
    }`,
    where: {
      realm, isDeleted:false
    }
  });
  

  const avaiableButNotConnectedRequestTypes = await this.requestTypeMainModel.find({
    selectionSet: `{
      requestTypesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:true} }) {
        edges {
          node {
            referenceId
          }
        }
      }
    }`,
    where: {
      realm, isDeleted:false
    }
  })


  await this.workSpaceMainModel.update({
    where: {
      realm, isDeleted:false
    },
    
    update: {
      workSpaces: [{
        create:     workSpacesUnique?.map((ws) => {
          let isAvaiableAndConnected:boolean = false;

          for (let wsId in avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
            if (avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
              isAvaiableAndConnected=true;
              break;
            }
          }

          if (!isAvaiableAndConnected) {
            let isAvaiableButNotConnected:boolean = false;

            for (let wsId in  avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
              if (avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
                isAvaiableButNotConnected=true;
                break;
              }
            }

         if (!isAvaiableButNotConnected) {
          return {
           
            node: {
            canDelete: false,
            canDisplay: true,
            createdAt: currentDateTimeAsUTC,
            isActive: true,
            isDeleted: false,
            key: uuidv4(),
            referenceId: ws.workSpaceId.toString(),
            referenceLabel: ['WorkSpace'],
            updatedAt: currentDateTimeAsUTC,
            url: foreignWorkSpaceUrl,
            urlType: 'GET'
         },
         edge: {isDeleted:false}
         
       } 
         }

        }
      }).filter((item) => item !== undefined)
      }]
    },


    // connect: {                                                                       //******ogm5 deki problem giderilince aşağıdaki cypher içren blok iptal edilip burası açılacak
    //   workSpaces: workSpacesUnique?.map((ws) => {
    //     let isAvaiableAndConnected:boolean = false;

    //     for (let wsId in avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
    //       if (avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
    //         isAvaiableAndConnected=true;
    //         break;
    //       }
    //     }

    //     if (!isAvaiableAndConnected) {
    //       let isAvaiableButNotConnected:boolean = false;

    //       for (let wsId in avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges ) {
    //         if (avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
    //           isAvaiableButNotConnected=true;
    //           break;
    //         }
    //       }

    //    if (isAvaiableButNotConnected) {
    //     return {
    //       where: {
    //          node: {
    //           referenceId: ws.workSpaceId.toString(), isDeleted: false
    //          }
    //       },
    //       edge: {isDeleted:false},
    //       overwrite: false
          
    //       }
    //     }
             
    //  } 
    //    }).filter((item) => item !== undefined)
    //   }   
  });

  await Promise.all(workSpacesUnique?.map(async (ws) => {
    let isAvaiableAndConnected:boolean = false;
    for (let wsId in avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
      if (avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
        isAvaiableAndConnected=true;
        break;
      }
    }
    if (!isAvaiableAndConnected) {
      let isAvaiableButNotConnected:boolean = false;

      for (let wsId in avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges ) {
        if (avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws.workSpaceId.toString()) {
          isAvaiableButNotConnected=true;
          break;
        }
      }
      if (isAvaiableButNotConnected) {
        const cypher = `match(n:WorkSpaceMain {realm:"${realm}", isDeleted:false}) match(m:WorkSpace:Virtual {referenceId:"${ws.workSpaceId.toString()}"}) 
        create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
        await this.neo4jService.write(cypher);
        }
    } 
  }),)


await this.requestTypeMainModel.update({
where: {
realm, isDeleted:false
},

update: {
requestTypes: [{
  create:     requestTypesUnique?.map((rqt) => {
    let isAvaiableAndConnected:boolean = false;

    for (let rqtId in avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
      if (avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
        isAvaiableAndConnected=true;
        break;
      }
    }

    if (!isAvaiableAndConnected) {
      let isAvaiableButNotConnected:boolean = false;

      for (let rqtId in  avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
        if (avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
          isAvaiableButNotConnected=true;
          break;
        }
      }

    if (!isAvaiableButNotConnected) {
    return {
      
      node: {
        canDelete: false,
        canDisplay: true,
        createdAt: currentDateTimeAsUTC,
        isActive: true,
        isDeleted: false,
        key: uuidv4(),
        referenceCode: rqt.code ,
        referenceId: rqt.id.toString() ,
        referenceLabel: ['IssueRequestType'],
        language: rqt.language,
        updatedAt: currentDateTimeAsUTC,
        url: foreignRequestTypeUrl,
        urlType: 'GET'
    },
    edge: {isDeleted:false}
    
    } 
  }
  }
}).filter((item) => item !== undefined)
}]
}, 

 // connect: {  ....           //******ogm5 deki problem giderilince aşağıdaki cypher'ı içeren blok iptal edilip burası yazılacak

});

await Promise.all( requestTypesUnique?.map(async (rqt) => {
let isAvaiableAndConnected:boolean = false;

for (let rqtId in avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
if (avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
  isAvaiableAndConnected=true;
  break;
}
}

if (!isAvaiableAndConnected) {
let isAvaiableButNotConnected:boolean = false;

for (let rqtId in  avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
  if (avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
    isAvaiableButNotConnected=true;
    break;
  }
}

if (isAvaiableButNotConnected) {
const cypher = `match(n:RequestTypeMain {realm:"${realm}", isDeleted:false}) match(m:IssueRequestType:Virtual {referenceId:"${rqt?.id.toString()}"}) 
create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
await this.neo4jService.write(cypher);
}
}
}),)


await this.employeeModel.update({

  where: {
    key: employees?.[0]?.key
  },
  connect: {
    workSpaces: workSpacesUnique?.map((ws) => {
      return {
        where: {
            node: {
            referenceId: ws.workSpaceId.toString(), isDeleted: false
            }
        },
        edge: {isDeleted:false},
        }
      })
  } 
  });


  await Promise.all(workSpaceRequestTypesUnique?.map(async (ws) => {

          const cypher = `match(n:WorkSpace:Virtual {referenceId:"${ws.workSpaceId.toString()}", isDeleted:false}) 
          match(m:IssueRequestType:Virtual {referenceId:"${ws?.id}", isDeleted: false}) 
          create (n)-[r:REQUEST_TYPE_BY {isDeleted:false, employeeId: "${emp[0]?.uid}" }]->(m) return n,m`;
          await this.neo4jService.write(cypher);

  }),)
    
  return employees;
 }
  catch (error) {
    throw error;
  }
 } 

 async getMaxPidOrder (employeeCategory, header) {
  try {
  const {realm} = header;
  const employee = await this.employeeModel.find({
      selectionSet: `
        {
          pidOrder 
        }
      `,
      options: {
        sort: [
          {
            pidOrder: SortDirection.Desc
          }
        ]
      },
      where: {
          
        employeeCategoryStr: employeeCategory,
        parentOfEmployeeConnection: {
          edge: {
       
            isDeleted: false
          },
          node: {

            isDeleted: false,
            realm
          }
        }
      }
    
  });
  return employee;
  } catch (error) {
    throw error;
  }
 }
  async createUserVirtual(userInput: UserInput, header) {
   try {
     const {realm} = header;
     const virtualUser = new VirtualUser();
     let combinedInput = assignDtoPropToEntity(virtualUser, userInput);

    const userVirtualNode = await this.userModel.create({
      input: [{
       ...combinedInput,
        parentOfUser: {
          connect: {
          where: {
            node: {
              realm, isDeleted: false
            }
          },
          edge: {isDeleted:false}
          }
        },
        employeeOfUser: {
          connect: {
            where: {
              node: {
                id:1, isDeleted: false
              }
            },
            edge: {isDeleted:false}
          }
        }

      }]
    });

    return userVirtualNode;

   } 
   catch (error) {
    throw error;
   }
 }



 async updateUserVirtual(userInput: UserInput, header) {
  try {
    const {realm} = header;
    const {pid, ...data} = userInput;
    const employeeUrl = await this.configService.get('EMPLOYEE_URL')+'/employee/'+data?.referenceId;
    data.url = employeeUrl;
    data.urlType = 'GET'


    const value = await this.userModel.update({
      where: {
        pid,
        parentOfUserConnection: {
          edge: {
            isDeleted: false
          },
          node: {
            isDeleted: false,
            realm
          }
        }
      },
      update: {
        ...data
      }
    })


   return value;

  } 
  catch (error) {
   throw error;
  }
}


async addPictureToEmployee(id: string, file: BufferedFile, header) {
  try {
    const { realm, authorization } = header;

    const employeeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.EMPLOYEE], {
      uid: id,
      isDeleted: false,
    });

    if (employeeNode.length == 0) {
      throw new HttpException(user_node_not_found_object(''), 404);
    }

    const findImage = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.EMPLOYEE],
      { uid: id, isDeleted: false },
      [Neo4jLabelEnum.IMAGE],
      { isDeleted: false },
      RelationName.IMAGE_OF,
      { isDeleted: false },
      1,
    );

    if (findImage.length > 0) {
      throw new HttpException(user_has_picture_object(), 500);
    }

    const minioUrl = `${process.env.MINIO_URL}/file-upload/single`;

    const formData = new FormData();

    formData.append('realmName', realm.toLowerCase());
    formData.append('folderName', `employee/image/${id}`);
    formData.append(file.fieldname, file.buffer, { filename: file.originalname });

    const res = await this.httpService.post(minioUrl, formData, {
      authorization,
      'content-type': 'multipart/form-data;',
    });

     const imageObject = new ImageEntity();
     imageObject.url = res.image_url;
     imageObject.name = id;

    const value = await this.employeeModel.update({
      where: {
        uid: id,
        parentOfEmployeeConnection: {
          edge: {
            isDeleted: false
          },
          node: {
            isDeleted: false,
            realm
          }
        }
      },
      update: {
        imageOfEmployee: [{
          create: [{
            node: {
              ...imageObject
            },
            edge: {isDeleted: false}
          }]
            
        }]
      } 
    });
    const employeesData=  await this.employeeModel.find({where:{uid:id,isDeleted:false}})

    const kafkaObject={pid:employeesData[0].pid,properties:{name:imageObject.name,url:imageObject.url},action:"UPDATE"}

    await this.kafkaService.producerSendMessage('imageActions', JSON.stringify(kafkaObject));

    return value;

  } catch (error) {
    if (error.response?.code) {
      switch (error.response?.code) {
        case CustomUserError.USER_NODE_NOT_FOUND:
          user_node_not_found('');

        case CustomUserError.USER_HAS_IMAGE:
          user_has_picture();
        default:
          throw new HttpException(error, 500);
      }
    } else {
      throw new HttpException(error, 500);
    }
  }
}

async updatePictureOfEmployee(id: string, file: BufferedFile, header) {
  try {
    const { realm, authorization } = header;

    const employeeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.EMPLOYEE], {
      uid: id,
      isDeleted: false,
    });

    if (employeeNode.length == 0) {
      throw new HttpException(user_node_not_found_object(''), 404);
    }

    const findImage = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.EMPLOYEE],
      { uid: id, isDeleted: false },
      [Neo4jLabelEnum.IMAGE],
      { isDeleted: false },
      RelationName.IMAGE_OF,
      { isDeleted: false },
      1,
    );

    if (findImage.length > 0) {
      await this.neo4jService.updateNodeChildrensByIdAndFilter(
        findImage[0].get('parent').identity.low,
        findImage[0].get('parent').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.IMAGE],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
        [],
        { isDeleted: true },
      );


      const minioCreateUrl = `${process.env.MINIO_URL}/file-upload/single`;

      let urlData = findImage[0].get('children').properties.url.split('/');
      let urlPath = '';
      for (let i = 4; i < urlData.length; i++) {
        urlPath = urlPath + '/' + urlData[i];
      }


      const formData = new FormData();

      formData.append('realmName', realm.toLowerCase());
      formData.append('folderName', `employee/image/${id}`);
      formData.append(file.fieldname, file.buffer, { filename: file.originalname });

      const response = await this.httpService.post(minioCreateUrl, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });

      const imageObject = new ImageEntity();
      imageObject.url = response.image_url;
      imageObject.name = id;
 
     const value = await this.employeeModel.update({
       where: {
         uid: id,
         parentOfEmployeeConnection: {
           edge: {
             isDeleted: false
           },
           node: {
             isDeleted: false,
             realm
           }
         }
       },
       update: {
         imageOfEmployee: [{
           create: [{
             node: {
               ...imageObject
             },
             edge: {isDeleted: false}
           }]
             
         }]
       } 
     });

     const employeesData=  await this.employeeModel.find({where:{uid:id,isDeleted:false}})

     const kafkaObject={pid:employeesData[0].pid,properties:{name:imageObject.name,url:imageObject.url},action:"UPDATE"}
 
     await this.kafkaService.producerSendMessage('imageActions', JSON.stringify(kafkaObject));
     
     return value;
    }
  } catch (error) {
    if (error.response?.code) {
      switch (error.response?.code) {
        case CustomUserError.USER_NODE_NOT_FOUND:
          user_node_not_found('');

        default:
          throw new HttpException(error, 500);
      }
    } else {
      throw new HttpException(error, 500);
    }
  }
}

async deletePictureOfEmployee(id: string, header) {
  try {
    const { realm, authorization } = header;

    const employeeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.EMPLOYEE], {
      uid: id,
      isDeleted: false,
    });

    if (employeeNode.length == 0) {
      throw new HttpException(user_node_not_found_object(''), 404);
    }

    const findImage = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.EMPLOYEE],
      { uid: id, isDeleted: false },
      [Neo4jLabelEnum.IMAGE],
      { isDeleted: false },
      RelationName.IMAGE_OF,
      { isDeleted: false },
      1,
    );

    if (findImage.length > 0) {
      await this.neo4jService.updateNodeChildrensByIdAndFilter(
        findImage[0].get('parent').identity.low,
        findImage[0].get('parent').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.IMAGE],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
        [],
        { isDeleted: true },
      );


      const kafkaObject={pid:findImage[0]?.get('parent')?.properties?.pid,properties:{name:findImage[0]?.get('children')?.properties?.name},action:"DELETE"}
  
      await this.kafkaService.producerSendMessage('imageActions', JSON.stringify(kafkaObject));
      
      return 'Successfully deleted.';
    }
  } catch (error) {
    if (error.response?.code) {
      switch (error.response?.code) {
        case CustomUserError.USER_NODE_NOT_FOUND:
          user_node_not_found('');

        default:
          throw new HttpException(error, 500);
      }
    } else {
      throw new HttpException(error, 500);
    }
  }
}
}

