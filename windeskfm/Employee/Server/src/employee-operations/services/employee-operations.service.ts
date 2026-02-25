import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { assignDtoPropToEntity, Neo4jService } from 'sgnm-neo4j/dist';
import { ClassificationService } from 'src/classification/classification.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { BufferedFile } from 'src/common/interface/file.model';
import { CardInput, EmployeeInput, EmployeeUpdatingInput, UpdateCardInput, UserInput } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';
import { CardEmployee } from '../entities/employee-operations.entity';
import { EmployeeOperationsRepository } from '../repositories/employee-operations.repository';

@Injectable()
export class EmployeeOperationsService {
  constructor(
    @Inject(RepositoryEnums.EMPLOYEE_OPERATIONS)
    private readonly employeeOperationsRepository: EmployeeOperationsRepository,
    private readonly classificationService: ClassificationService,
    private readonly kafkaService: NestKafkaService,
    private readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
  ) {}

  private logger = new Logger(EmployeeOperationsService.name);

  /**
   * Create a new employee
   * @param employeeInput - Employee data including company information
   * @param header - Request headers containing realm and user info
   * 
   * Note: The 'company' field must be a Company UID to create proper relationship with Company node
   */
  async create(employeeInput: EmployeeInput, header) {
    try {
      //employeeInput.employeePropsInput.employeeCategoryStr = "1-01-01"       //test için
      const employeeCategory = employeeInput?.employeePropsInput?.employeeCategoryStr;

      const category = await this.classificationService.getEmployeeCategory(employeeCategory, header);
      if (!category || category?.['length'] == 0) {
        throw new HttpException(
          {
            key: 'Employee Category not found',
            code: 1,
          },
          HttpStatus.NOT_FOUND,
        );
      }
      let employeeCategoryStr = '';
      category[0]?.code?.split('-')?.map((item) => {
        employeeCategoryStr += item;
      });
      const maxPidEmployee = await this.employeeOperationsRepository.getMaxPidOrder(category[0]?.code, header);
      if (!maxPidEmployee) {
        throw new HttpException(
          {
            key: 'Max pidOrder not found',
            code: 2,
          },
          HttpStatus.NOT_FOUND,
        );
      }
      employeeInput.employeePropsInput.employeeCategoryStr = category[0]?.code;

      if (maxPidEmployee?.length == 0) {
        employeeInput.employeePropsInput.pidOrder = 1;
        employeeInput.employeePropsInput.pid = employeeCategoryStr + '0001';
      } else {
        employeeInput.employeePropsInput.pidOrder = maxPidEmployee[0]?.pidOrder + 1;
        employeeInput.employeePropsInput.pid =
          employeeCategoryStr + String(maxPidEmployee[0]?.pidOrder + 1).padStart(4, '0');
      }

      const employee = await this.employeeOperationsRepository.create(employeeInput, category, header);
      // const virtualUser = await this.createVirtual(employee employeeInput.employeePropsInput.pid, header);

      // Publish employee creation to Kafka
      await this.kafkaService.producerSendMessage(
        'employeeCreated',
        JSON.stringify({
          employeeId: employee[0]?.uid,
          employeeData: employee[0],
          employeeStatu: employeeInput.employeeStatu,
          realm: header.realm,
        })
      );

      this.employeeOperationsRepository.createAuditLogFromHeader(
        header,
        'employee_create',
        'employee',
        { employeeId: employee[0]?.uid },
      );

      return employee;
    } catch (error) {
      if (error?.response?.code == 1 || error?.response?.code == 2) {
        throw new HttpException(error?.response?.key, HttpStatus.NOT_FOUND);
      } else {
        throw new HttpException('Employee could not created', HttpStatus.NOT_FOUND);
      }
    }
  }

  /**
   * Update an existing employee
   * @param employeeInput - Updated employee data including company information
   * @param header - Request headers containing realm and user info
   * 
   * Note: The 'company' field must be a Company UID to create proper relationship with Company node
   */
  async update(employeeInput: EmployeeUpdatingInput, header) {
    try {
      const { realm } = header;



      const { uid, employeeProps, employeeStatu, workSpaces:workSpaceInput } = employeeInput;

      let updatedObject: any = {};
      for (const key in employeeProps) {
        if (!key?.includes('_')) {
          updatedObject[key] = employeeProps[key];
        }
      }

      // Handle company connection - only accept UID
      let companyConnection = {};
      let companyDisconnection = {};
      
      if (employeeProps?.hasOwnProperty('company')) {
        const company = employeeProps.company;
        
        // Always disconnect from any existing company first
        companyDisconnection = {
          Company: {
            disconnect: {
              where: {
                node: {}
              }
            }
          }
        };
        
        // If company UID is provided, connect to the company
        if (company && company.trim() !== '') {
          // Try to find company by UID
          try {
            const existingCompany = await this.employeeOperationsRepository.companyModel.find({
              where: { uid: company },
              selectionSet: `{ uid name }`
            });
            
            if (existingCompany && existingCompany.length > 0) {
              // Connect to the new company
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
        updatedObject.company = '';
      }

      let currentDateTimeAsUTC = await this.employeeOperationsRepository.neo4jService.getLocalDateTime(
        getCurrentTimeForTimeZone('UTC'),
      );
      let currentDateTimeAsUTCStr = await getCurrentTimeForTimeZone('UTC');

      let newEmployeeStatuArray = [];
      let oldEmployeeStatuArray = [];
      let trustedOldEmployeeStatuIds;

       trustedOldEmployeeStatuIds = await this.employeeOperationsRepository.employeeModel.find({
          selectionSet: `
        { 
           
           statuOfEmployeeConnection(where:{
            edge: {
              isDeleted: false
            },
            node: {
              isDeleted: false
            }
          }) {
            edges {
              node { 
                     code 
                     trustedEmployeeStatu1(realm: "${realm}")
              }
            }
          }
          
          workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
            edges {
              node {
                uid
                key
                referenceId
                referenceLabel
                url
                urlType
                requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
                     edges {
                       node {
                        uid
                        key
                        referenceId
                        referenceCode
                        referenceLabel
                        language
                        url
                        urlType
                       }
                     }
                  }  
              }
            }
          }
        
        }
        `,
          where: {
            uid,
          },
        });

      if (employeeStatu) {
        const trustedNewEmployeeStatuIds = await this.employeeOperationsRepository.employeeStatuModel.find({
          selectionSet: `
          { 
            trustedEmployeeStatu1 (realm: "${realm}")
          }
          `,
          where: { code: employeeStatu, isDeleted: false },
        });

        if (trustedNewEmployeeStatuIds?.length > 0) {
          let result = [];
          trustedNewEmployeeStatuIds?.forEach((value) => {
            if (value['trustedEmployeeStatu1']?.length > 0) {
              value['trustedEmployeeStatu1']['forEach']((element) => {
                result.push(element);
              });
            }
          });
          let mySet = new Set(result);
          newEmployeeStatuArray = Array.from(mySet);
        }
        // trustedOldEmployeeStatuIds = await this.employeeOperationsRepository.employeeModel.find({
        //   selectionSet: `
        // { 
           
        //    statuOfEmployeeConnection(where:{
        //     edge: {
        //       isDeleted: false
        //     },
        //     node: {
        //       isDeleted: false
        //     }
        //   }) {
        //     edges {
        //       node { 
        //              code 
        //              trustedEmployeeStatu1(realm: "${realm}")
        //       }
        //     }
        //   }
          
        //   workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
        //     edges {
        //       node {
        //         uid
        //         key
        //         referenceId
        //         referenceLabel
        //         url
        //         urlType
        //         requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
        //              edges {
        //                node {
        //                 uid
        //                 key
        //                 referenceId
        //                 referenceCode
        //                 referenceLabel
        //                 language
        //                 url
        //                 urlType
        //                }
        //              }
        //           }  
        //       }
        //     }
        //   }
        
        // }
        // `,
        //   where: {
        //     uid,
        //   },
        // });

        if (trustedOldEmployeeStatuIds?.length > 0) {
          let result = [];
          trustedOldEmployeeStatuIds?.[0]?.statuOfEmployeeConnection?.edges?.[0]?.node?.trustedEmployeeStatu1?.forEach(
            (value) => {
              result.push(value);
            },
          );

          let mySet = new Set(result);
          oldEmployeeStatuArray = Array.from(mySet);
        }

        console.log('newEmployeeStatuArray', newEmployeeStatuArray);
        console.log('oldEmployeeStatuArray', oldEmployeeStatuArray);
      }

  //     ////////////////////////////////////////////////////////////// workspace - request type /////////////////////////////// 

      let requestTypesDublicate = [];
      workSpaceInput?.map((ws) => {
        ws?.requestTypes?.map((reqType) => {
           reqType?.id?.map((idUni) => {
            requestTypesDublicate.push({workSpaceId: ws?.workSpaceId, code: reqType?.code, id:idUni, language: reqType?.language})
          })
        })
      })

    const workSpaceRequestTypesUnique = requestTypesDublicate?.filter(
        (obj, index, self) =>
          index === self.findIndex((o) => o.workSpaceId === obj.workSpaceId && o.id === obj.id && o.code === obj.code && o.language === obj.language),
    )
    workSpaceRequestTypesUnique.sort((a, b) => {
      if (a.workSpaceId !== b.workSpaceId) {
        return a.workSpaceId.localeCompare(b.workSpaceId); // Sort by workspace id (ascending)
      } else  {
        return a.code.localeCompare(b.code); // Sort by code (ascending)
      }
    }); 

    const requestTypesUnique = requestTypesDublicate.filter(
              (obj, index, self) =>
                index === self.findIndex((o) => o.id === obj.id && o.code === obj.code && o.language === obj.language),
          )
      
     const workSpacesUnique = workSpaceInput.filter(
        (obj, index, self) =>
          index === self.findIndex((o) => o.workSpaceId === obj.workSpaceId),
    )   
    //////////////// ************************************ ANA NODELARI GÜNCELLEME ********************** WorkspaceMain ve RequestTypeMain

    const foreignWorkSpaceUrl = await this.employeeOperationsRepository.configservice.get('WORKSPACE_URL')+'/get/WorkSpace/'//+ referenceId;????? 
    const foreignRequestTypeUrl = await this.employeeOperationsRepository.configservice.get('WORKORDER_CLASSIFICATION_URL')+'/get/classification/'//+ referenceId;????? 
    const foreignWorkSpaceGetAllUrl = await this.employeeOperationsRepository.configservice.get('WORKSPACE_URL')+'/all/workSpaces';


    const avaiableAndConnectedWorkSpaces = await this.employeeOperationsRepository.workSpaceMainModel.find({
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
  
  
    const avaiableButNotConnectedWorkSpaces = await this.employeeOperationsRepository.workSpaceMainModel.find({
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
  
    const avaiableAndConnectedRequestTypes = await this.employeeOperationsRepository.requestTypeMainModel.find({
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
    
  
    const avaiableButNotConnectedRequestTypes = await this.employeeOperationsRepository.requestTypeMainModel.find({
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
  
  
    await this.employeeOperationsRepository.workSpaceMainModel.update({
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
        if (avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws?.workSpaceId?.toString()) {
          isAvaiableAndConnected=true;
          break;
        }
      }
      if (!isAvaiableAndConnected) {
        let isAvaiableButNotConnected:boolean = false;
  
        for (let wsId in avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges ) {
          if (avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId === ws?.workSpaceId?.toString()) {
            isAvaiableButNotConnected=true;
            break;
          }
        }
        if (isAvaiableButNotConnected) {
          const cypher = `match(n:WorkSpaceMain {realm:"${realm}", isDeleted:false}) match(m:WorkSpace:Virtual {referenceId:"${ws?.workSpaceId?.toString()}"}) 
          create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
          await this.employeeOperationsRepository.neo4jService.write(cypher);
          }
      } 
    }),)
  
  
  await this.employeeOperationsRepository.requestTypeMainModel.update({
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

  await Promise.all(requestTypesUnique?.map(async (rqt) => {
    let isAvaiableAndConnected:boolean = false;
    for (let rqtId in avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
      if (avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
        isAvaiableAndConnected=true;
        break;
      }
    }
    if (!isAvaiableAndConnected) {
      let isAvaiableButNotConnected:boolean = false;

      for (let rqtId in avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges ) {
        if (avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId === rqt?.id?.toString()) {
          isAvaiableButNotConnected=true;
          break;
        }
      }
      if (isAvaiableButNotConnected) {
        const cypher = `match(n:RequestTypeMain {realm:"${realm}", isDeleted:false}) match(m:IssueRequestType:Virtual {referenceId:"${rqt?.id?.toString()}"}) 
        create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
        await this.employeeOperationsRepository.neo4jService.write(cypher);
        }
    } 
  }),)
  

    //////////////// ************************************  ANA NODELARI GÜNCELLEME SONU **********************

    let workSpaces=[];  
    trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges?.map((ws) =>{
          ws?.node?.requestTypesConnection?.edges?.map((rt) => {
              let isExists: boolean = false;
              for (let wSpace in  workSpaceRequestTypesUnique ) {
                if (workSpaceRequestTypesUnique[wSpace]?.workSpaceId === ws?.node?.referenceId &&
                   workSpaceRequestTypesUnique[wSpace]?.code === rt?.node?.referenceCode
                     &&
                    workSpaceRequestTypesUnique[wSpace]?.id === rt?.node?.referenceId
                  ) 
                  {
                    isExists = true;
                    break
                  }
              }
              if (!isExists) {
                workSpaces.push( {
                  where: {
                    node: {
                      referenceId: ws?.node?.referenceId, 
                      isDeleted: false,
                    }
                  },
                  update: {
                     node: {
                      requestTypes: [
                       
                        {
                          where: {
                            edge: {isDeleted: false, employeeId: uid},
                            node: {isDeleted: false, referenceId:  rt?.node?.referenceId }
                          },
                          update: {
                            edge: {
                              isDeleted: true
                            }
                          }
                        }
                      ]
                
  
                    }
                  }
                
              })
          }
        })  
      });
      const { employees } = await this.employeeOperationsRepository.employeeModel.update({
      //   selectionSet: `
      //  {
      //     employees{

      //       employeeCategoryStr
      //       company
      //       firstName
      //       firstName_ar
      //       lastName
      //       lastName_ar
      //       jobTitle
      //       jobTitle_ar
      //       email
      //       department
      //       phone
      //       tag
      //       uid
      //       pid
      //       key
      //       imageOfEmployee (where: {isDeleted:false}) {
      //         uid
      //         key
      //         url
      //         name
              
      //       }
         
      //     }
      //   }
      //   `,

        where: {
          uid,
        },

        update: {
          ...updatedObject,
          ...companyDisconnection,
          ...companyConnection,
          ...(employeeStatu &&
            trustedOldEmployeeStatuIds?.length > 0 &&
            employeeStatu != trustedOldEmployeeStatuIds?.[0]?.statuOfEmployeeConnection?.edges?.[0]?.code && {
              statuOfEmployee: oldEmployeeStatuArray
                ?.map((item) => {
                  return {
                    where: {
                      node: {
                        uid: item,
                      },
                    },
                    update: {
                      edge: {
                        isDeleted: true,
                      },
                    },
                  };
                })
                .filter((item) => item != null),
            }),

            ...(workSpaces?.length > 0 && {workSpaces:workSpaces})                                            
            
        }
      });
      


  await Promise.all(workSpacesUnique?.map(async(wSpace) => {

 

       let isWorkSpaceExists: boolean = false;
       for (let ws in trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges) {
         if (wSpace?.workSpaceId === trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.referenceId) 
           {
             isWorkSpaceExists = true;
             break
           }
       }
       let result = await Promise.all(
        [wSpace]?.map(async (w) => {
          if (!isWorkSpaceExists) {
            const cypher = `match(n:Employee {uid:"${uid}",isDeleted:false}) match(m:WorkSpace:Virtual {referenceId:"${w?.workSpaceId}", isDeleted:false})
            merge (n)-[r:ASSIGNED_WORKSPACE {isDeleted:false}]->(m) return n,m`;
           await this.employeeOperationsRepository.neo4jService.write(cypher);
           isWorkSpaceExists = true;
           trustedOldEmployeeStatuIds = await Promise.all(await this.employeeOperationsRepository.employeeModel.find({
            selectionSet: `
          { 
             
             statuOfEmployeeConnection(where:{
              edge: {
                isDeleted: false
              },
              node: {
                isDeleted: false
              }
            }) {
              edges {
                node { 
                       code 
                       trustedEmployeeStatu1(realm: "${realm}")
                }
              }
            }
            
            workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
              edges {
                node {
                  uid
                  key
                  referenceId
                  referenceLabel
                  url
                  urlType
                  requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
                       edges {
                         node {
                          uid
                          key
                          referenceId
                          referenceCode
                          referenceLabel
                          language
                          url
                          urlType
                         }
                       }
                    }  
                }
              }
            }
          
          }
          `,
            where: {
              uid,
            },
          }),);
           return 'success';
          }
        })
      );

      }),);




    await Promise.all(workSpaceRequestTypesUnique?.map(async(wSpace) => {

      let isRequestTypeExists: boolean = false;
      let isWSsEqual: boolean = false;
      
      for (let ws in trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges) {
        isWSsEqual = wSpace?.workSpaceId === trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.referenceId ? true: false;
        
        for (let rt in trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.requestTypesConnection?.edges) {
            
      
               if (isWSsEqual && wSpace?.code === trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.requestTypesConnection?.edges[rt]?.
                node?.referenceCode &&
                wSpace?.id === trustedOldEmployeeStatuIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.requestTypesConnection?.edges[rt]?.
                node?.referenceId) {
                  isRequestTypeExists = true;
                  break;
                } 
            
        }
       
      let result = await Promise.all(
        [wSpace]?.map(async (w) => {
        if (!isRequestTypeExists && isWSsEqual) {
          const cypher = `match(n:WorkSpace {referenceId:"${w?.workSpaceId}", isDeleted:false}) match(m:IssueRequestType:Virtual {referenceId:"${w?.id}", isDeleted:false})
          merge (n)-[r:REQUEST_TYPE_BY {isDeleted:false, employeeId:"${uid}" }]->(m) return n,m`;
          await this.employeeOperationsRepository.neo4jService.write(cypher);
          isRequestTypeExists = true;
          trustedOldEmployeeStatuIds = await Promise.all(await this.employeeOperationsRepository.employeeModel.find({
            selectionSet: `
          { 
             
             statuOfEmployeeConnection(where:{
              edge: {
                isDeleted: false
              },
              node: {
                isDeleted: false
              }
            }) {
              edges {
                node { 
                       code 
                       trustedEmployeeStatu1(realm: "${realm}")
                }
              }
            }
            
            workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
              edges {
                node {
                  uid
                  key
                  referenceId
                  referenceLabel
                  url
                  urlType
                  requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
                       edges {
                         node {
                          uid
                          key
                          referenceId
                          referenceCode
                          referenceLabel
                          language
                          url
                          urlType
                         }
                       }
                    }  
                }
              }
            }
          
          }
          `,
            where: {
              uid,
            },
          }),)
          return 'success';
        }
      })
    );

     //break;
    }
    


   }),)
    //employe update sonucu, bağlı virtual workspace lerden, hiç virtual request type a bağlı olmayan kaldı ise-----> employenin bu virtual workspace e  bağlantısı silinmeli mi ????
    //.......   
    
    ////////////////////////////////////////////////////////////// workspace - request type sonu /////////////////////////////// 





    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


     //await this.gqlUpdateEmployeeWorkSpaceRequestType(uid, workSpaceInput, header);



      const employeesData = await this.employeeOperationsRepository.employeeModel.find({
        where: { uid, isDeleted: false },
      });
      const employeeStatusData = await this.employeeOperationsRepository.employeeStatuModel.find({
        where: { code: employeeStatu, isDeleted: false },
      });
      //const isUserActive = employeeStatusData.length > 0 ? employeeStatusData[0]?.activePointer : false;

       const isUserActive = employeeStatu == "EmployeeStatu1" ? true:false;

      const virtualUserOfEmployee = await this.employeeOperationsRepository.userModel.find({
        where: { employeeOfUser: { pid: employeesData[0]?.pid } },
      });

      // Publish employee update to Kafka
      await this.kafkaService.producerSendMessage(
        'employeeUpdated',
        JSON.stringify({
          employeeId: uid,
          employeeData: {
            ...employeesData[0],
            ...updatedObject,
            isActive: isUserActive,
            workSpaces: workSpaceInput,
            employeeStatu: employeeStatu
          },
          realm: realm,
        })
      );
       
     

      if (virtualUserOfEmployee.length > 0) {
        delete updatedObject["tckn"]
        delete updatedObject["gender"]
        await this.kafkaService.producerSendMessage(
          'updateUserProperties',
          JSON.stringify({
            referenceId: virtualUserOfEmployee[0]?.referenceId,
            properties: { ...updatedObject, isActive: isUserActive },
            realm: realm,
          }),
        );
      }
      const result = await Promise.all(
        newEmployeeStatuArray.map(async (item) => {
          const cypher = `match(n:Employee{uid:"${uid}"}) match(m:EmployeeStatu{uid:"${item}"}) create (n)-[r:CLASSIFIED_BY {isDeleted:false, createdAt:"${currentDateTimeAsUTC}", createdAtStr: "${new Date().toISOString()}" }]->(m) return n,m`;
          await this.employeeOperationsRepository.neo4jService.write(cypher);
          return 'success';
        }),
      );

      this.employeeOperationsRepository.createAuditLogFromHeader(
        header,
        'employee_update',
        'employee',
        { employeeId: uid },
      );

      return employees;
      //return "success";
    } catch (error) {
      throw error;
    }
  }


  /////////////////////////////////////////77

  //    async gqlUpdateEmployeeWorkSpaceRequestType(uid: string, workSpaceInput: WorkSpace[], header) {
  //   try {
  //     let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
  //     const { realm } = header;

  //     let requestTypesDublicate = [];
  //     workSpaceInput?.map((ws) => {
  //       ws?.requestTypes?.map((reqType) => {
  //         reqType?.id?.map((idUni) => {
  //           requestTypesDublicate.push({
  //             workSpaceId: ws?.workSpaceId,
  //             code: reqType?.code,
  //             id: idUni,
  //             language: reqType?.language,
  //           });
  //         });
  //       });
  //     });

  //     const workSpaceRequestTypesUnique = requestTypesDublicate?.filter(
  //       (obj, index, self) =>
  //         index ===
  //         self.findIndex(
  //           (o) =>
  //             o.workSpaceId === obj.workSpaceId &&
  //             o.id === obj.id &&
  //             o.code === obj.code &&
  //             o.language === obj.language,
  //         ),
  //     );
  //     workSpaceRequestTypesUnique.sort((a, b) => {
  //       if (a.workSpaceId !== b.workSpaceId) {
  //         return a.workSpaceId.localeCompare(b.workSpaceId); // Sort by workspace id (ascending)
  //       } else {
  //         return a.code.localeCompare(b.code); // Sort by code (ascending)
  //       }
  //     });

  //     const requestTypesUnique = requestTypesDublicate.filter(
  //       (obj, index, self) =>
  //         index === self.findIndex((o) => o.id === obj.id && o.code === obj.code && o.language === obj.language),
  //     );

  //     const workSpacesUnique = workSpaceInput.filter(
  //       (obj, index, self) => index === self.findIndex((o) => o.workSpaceId === obj.workSpaceId),
  //     );

  //     /////////// ************************************ ANA NODELARI GÜNCELLEME ********************** WorkspaceMain ve RequestTypeMain
  //     let trustedOldUserWorkSpaceRequestTypeIds = await this.employeeOperationsRepository.employeeModel.find({
  //       selectionSet: `
  //     { 
      
  //     workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
  //       edges {
  //         node {
  //           uid
  //           key
  //           referenceId
  //           referenceLabel
  //           url
  //           urlType
  //           requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
  //               edges {
  //                 node {
  //                   uid
  //                   key
  //                   referenceId
  //                   referenceCode
  //                   referenceLabel
  //                   language
  //                   url
  //                   urlType
  //                 }
  //               }
  //             }  
  //         }
  //       }
  //     }

  //     }
  //     `,
  //       where: {
  //         // referenceId: _id,
  //         uid
  //       },
  //     });

  //     const foreignWorkSpaceUrl = (await this.configService.get('WORKSPACE_URL')) + '/get/properties/'; //+ id;?????

  //     const foreignRequestTypeUrl =
  //       (await this.configService.get('WORKORDER_CLASSIFICATION_URL')) + '/get/classification/'; //+ referenceId;?????
  //     const foreignWorkSpaceGetAllUrl = (await this.configService.get('WORKSPACE_URL')) + '/all/workSpaces';

  //     const avaiableAndConnectedWorkSpaces = await this.employeeOperationsRepository.workSpaceMainModel.find({
  //       selectionSet: `{
  //       workSpacesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:false} }) {
  //         edges {
  //           node {
  //             referenceId
  //           }
  //         }
  //       }
  //     }`,
  //       where: {
  //         realm,
  //         isDeleted: false,
  //       },
  //     });

  //     const avaiableButNotConnectedWorkSpaces = await this.employeeOperationsRepository.workSpaceMainModel.find({
  //       selectionSet: `{
  //       workSpacesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:true} }) {
  //         edges {
  //           node {
  //             referenceId
  //           }
  //         }
  //       }
  //     }`,
  //       where: {
  //         realm,
  //         isDeleted: false,
  //       },
  //     });

  //     const avaiableAndConnectedRequestTypes = await this.employeeOperationsRepository.requestTypeMainModel.find({
  //       selectionSet: `{
  //       requestTypesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:false} }) {
  //         edges {
  //           node {
  //             referenceId
  //           }
  //         }
  //       }
  //     }`,
  //       where: {
  //         realm,
  //         isDeleted: false,
  //       },
  //     });

  //     const avaiableButNotConnectedRequestTypes = await this.employeeOperationsRepository.requestTypeMainModel.find({
  //       selectionSet: `{
  //       requestTypesConnection (where : {node: {isDeleted:false}, edge:{isDeleted:true} }) {
  //         edges {
  //           node {
  //             referenceId
  //           }
  //         }
  //       }
  //     }`,
  //       where: {
  //         realm,
  //         isDeleted: false,
  //       },
  //     });

  //     const crtWorkSpaces = workSpacesUnique
  //       ?.map((ws) => {
  //         let isAvaiableAndConnected: boolean = false;

  //         for (let wsId in avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
  //           if (
  //             avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId ===
  //             ws.workSpaceId.toString()
  //           ) {
  //             isAvaiableAndConnected = true;
  //             break;
  //           }
  //         }

  //         if (!isAvaiableAndConnected) {
  //           let isAvaiableButNotConnected: boolean = false;

  //           for (let wsId in avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
  //             if (
  //               avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId ===
  //               ws.workSpaceId.toString()
  //             ) {
  //               isAvaiableButNotConnected = true;
  //               break;
  //             }
  //           }

  //           if (!isAvaiableButNotConnected) {
  //             return {
  //               node: {
  //                 canDelete: false,
  //                 canDisplay: true,
  //                 createdAt: currentDateTimeAsUTC,
  //                 isActive: true,
  //                 isDeleted: false,
  //                 key: uuidv4(),
  //                 referenceId: ws.workSpaceId.toString(),
  //                 referenceLabel: ['WorkSpace'],
  //                 updatedAt: currentDateTimeAsUTC,
  //                 url: foreignWorkSpaceUrl,
  //                 urlType: 'GET',
  //               },
  //               edge: { isDeleted: false },
  //             };
  //           }
  //         }
  //       })
  //       ?.filter((item) => item !== undefined);

  //     if (crtWorkSpaces !== undefined && crtWorkSpaces.length > 0) {
  //       await this.employeeOperationsRepository.workSpaceMainModel.update({
  //         where: {
  //           realm,
  //           isDeleted: false,
  //         },

  //         update: {
  //           workSpaces: [
  //             {
  //               create: crtWorkSpaces,
  //             },
  //           ],
  //         },
  //       });
  //     }

  //     await Promise.all(
  //       workSpacesUnique?.map(async (ws) => {
  //         let isAvaiableAndConnected: boolean = false;
  //         for (let wsId in avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
  //           if (
  //             avaiableAndConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId ===
  //             ws?.workSpaceId?.toString()
  //           ) {
  //             isAvaiableAndConnected = true;
  //             break;
  //           }
  //         }
  //         if (!isAvaiableAndConnected) {
  //           let isAvaiableButNotConnected: boolean = false;

  //           for (let wsId in avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges) {
  //             if (
  //               avaiableButNotConnectedWorkSpaces?.[0]?.workSpacesConnection?.edges[wsId]?.node?.referenceId ===
  //               ws?.workSpaceId?.toString()
  //             ) {
  //               isAvaiableButNotConnected = true;
  //               break;
  //             }
  //           }
  //           if (isAvaiableButNotConnected) {
  //             const cypher = `match(n:WorkSpaceMain {realm:"${realm}", isDeleted:false}) match(m:WorkSpace:Virtual {referenceId:"${ws?.workSpaceId?.toString()}"}) 
  //         create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
  //             await this.neo4jService.write(cypher);
  //           }
  //         }
  //       }),
  //     );

  //     const crtReqTypes = requestTypesUnique
  //       ?.map((rqt) => {
  //         let isAvaiableAndConnected: boolean = false;

  //         for (let rqtId in avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
  //           if (
  //             avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId ===
  //             rqt?.id?.toString()
  //           ) {
  //             isAvaiableAndConnected = true;
  //             break;
  //           }
  //         }

  //         if (!isAvaiableAndConnected) {
  //           let isAvaiableButNotConnected: boolean = false;

  //           for (let rqtId in avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
  //             if (
  //               avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId ===
  //               rqt?.id?.toString()
  //             ) {
  //               isAvaiableButNotConnected = true;
  //               break;
  //             }
  //           }

  //           if (!isAvaiableButNotConnected) {
  //             return {
  //               node: {
  //                 canDelete: false,
  //                 canDisplay: true,
  //                 createdAt: currentDateTimeAsUTC,
  //                 isActive: true,
  //                 isDeleted: false,
  //                 key: uuidv4(),
  //                 referenceCode: rqt.code,
  //                 referenceId: rqt.id.toString(),
  //                 referenceLabel: ['IssueRequestType'],
  //                 language: rqt.language,
  //                 updatedAt: currentDateTimeAsUTC,
  //                 url: foreignRequestTypeUrl,
  //                 urlType: 'GET',
  //               },
  //               edge: { isDeleted: false },
  //             };
  //           }
  //         }
  //       })
  //       .filter((item) => item !== undefined);

  //     if (crtReqTypes !== undefined && crtReqTypes.length > 0) {
  //       await this.employeeOperationsRepository.requestTypeMainModel.update({
  //         where: {
  //           realm,
  //           isDeleted: false,
  //         },

  //         update: {
  //           requestTypes: [
  //             {
  //               create: crtReqTypes,
  //             },
  //           ],
  //         },
  //         // connect: {  ....           //******ogm5 deki problem giderilince aşağıdaki cypher'ı içeren blok iptal edilip burası yazılacak
  //       });
  //     }

  //     await Promise.all(
  //       requestTypesUnique?.map(async (rqt) => {
  //         let isAvaiableAndConnected: boolean = false;
  //         for (let rqtId in avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
  //           if (
  //             avaiableAndConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId ===
  //             rqt?.id?.toString()
  //           ) {
  //             isAvaiableAndConnected = true;
  //             break;
  //           }
  //         }
  //         if (!isAvaiableAndConnected) {
  //           let isAvaiableButNotConnected: boolean = false;

  //           for (let rqtId in avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges) {
  //             if (
  //               avaiableButNotConnectedRequestTypes?.[0]?.requestTypesConnection?.edges[rqtId]?.node?.referenceId ===
  //               rqt?.id?.toString()
  //             ) {
  //               isAvaiableButNotConnected = true;
  //               break;
  //             }
  //           }
  //           if (isAvaiableButNotConnected) {
  //             const cypher = `match(n:RequestTypeMain {realm:"${realm}", isDeleted:false}) match(m:IssueRequestType:Virtual {referenceId:"${rqt?.id?.toString()}"}) 
  //       create (n)-[r:PARENT_OF {isDeleted:false }]->(m) return n,m`;
  //             await this.neo4jService.write(cypher);
  //           }
  //         }
  //       }),
  //     );

  //     //////////////// ************************************  ANA NODELARI GÜNCELLEME SONU **********************

  //     let workSpaces = [];
  //     trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges?.map((ws) => {
  //       ws?.node?.requestTypesConnection?.edges?.map((rt) => {
  //         let isExists: boolean = false;
  //         for (let wSpace in workSpaceRequestTypesUnique) {
  //           if (
  //             workSpaceRequestTypesUnique[wSpace]?.workSpaceId === ws?.node?.referenceId &&
  //             workSpaceRequestTypesUnique[wSpace]?.code === rt?.node?.referenceCode &&
  //             workSpaceRequestTypesUnique[wSpace]?.id === rt?.node?.referenceId
  //           ) {
  //             isExists = true;
  //             break;
  //           }
  //         }
  //         if (!isExists) {
  //           workSpaces.push({
  //             where: {
  //               node: {
  //                 referenceId: ws?.node?.referenceId,
  //                 isDeleted: false,
  //               },
  //             },
  //             update: {
  //               node: {
  //                 requestTypes: [
  //                   {
  //                     where: {
  //                       edge: { isDeleted: false, employeeId: uid },
  //                       node: { isDeleted: false, referenceId: rt?.node?.referenceId },
  //                     },
  //                     update: {
  //                       edge: {
  //                         isDeleted: true,
  //                       },
  //                     },
  //                   },
  //                 ],
  //               },
  //             },
  //           });
  //         }
  //       });
  //     });

  //     const { employees } = await this.employeeOperationsRepository.employeeModel.update({
  //       where: {
  //         // referenceId: _id,
  //         uid,
  //         isDeleted: false,
  //       },
  //       update: {
  //         ...(workSpaces?.length > 0 && { workSpaces: workSpaces }),
  //       },
  //     });

  //     await Promise.all(
  //       workSpacesUnique?.map(async (wSpace) => {
  //         let isWorkSpaceExists: boolean = false;
  //         for (let ws in trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges) {
  //           if (
  //             wSpace?.workSpaceId ===
  //             trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.referenceId
  //           ) {
  //             isWorkSpaceExists = true;
  //             break;
  //           }
  //         }
  //         let result = await Promise.all(
  //           [wSpace]?.map(async (w) => {
  //             if (!isWorkSpaceExists) {
  //               const cypher = `match(n:User {uid:"${uid}",isDeleted:false}) match(m:WorkSpace:Virtual {referenceId:"${w?.workSpaceId}", isDeleted:false})
  //           merge (n)-[r:ASSIGNED_WORKSPACE {isDeleted:false}]->(m) return n,m`;
  //               await this.neo4jService.write(cypher);
  //               isWorkSpaceExists = true;

  //               trustedOldUserWorkSpaceRequestTypeIds = await Promise.all(
  //                 await this.employeeOperationsRepository.employeeModel.find({
  //                   selectionSet: `
  //         { 
            
  //           workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
  //             edges {
  //               node {
  //                 uid
  //                 key
  //                 referenceId
  //                 referenceLabel
  //                 url
  //                 urlType
  //                 requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
  //                       edges {
  //                         node {
  //                         uid
  //                         key
  //                         referenceId
  //                         referenceCode
  //                         referenceLabel
  //                         language
  //                         url
  //                         urlType
  //                         }
  //                       }
  //                   }  
  //               }
  //             }
  //           }
          
  //         }
  //         `,
  //                   where: {
  //                     uid,
  //                   },
  //                 }),
  //               );
  //               return 'success';
  //             }
  //           }),
  //         );
  //       }),
  //     );

  //     await Promise.all(
  //       workSpaceRequestTypesUnique?.map(async (wSpace) => {
  //         let isRequestTypeExists: boolean = false;
  //         let isWSsEqual: boolean = false;

  //         for (let ws in trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges) {
  //           isWSsEqual =
  //             wSpace?.workSpaceId ===
  //             trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges[ws]?.node?.referenceId
  //               ? true
  //               : false;

  //           for (let rt in trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges[ws]?.node
  //             ?.requestTypesConnection?.edges) {
  //             if (
  //               isWSsEqual &&
  //               wSpace?.code ===
  //                 trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges[ws]?.node
  //                   ?.requestTypesConnection?.edges[rt]?.node?.referenceCode &&
  //               wSpace?.id ===
  //                 trustedOldUserWorkSpaceRequestTypeIds?.[0]?.workSpacesConnection?.edges[ws]?.node
  //                   ?.requestTypesConnection?.edges[rt]?.node?.referenceId
  //             ) {
  //               isRequestTypeExists = true;
  //               break;
  //             }
  //           }

  //           let result = await Promise.all(
  //             [wSpace]?.map(async (w) => {
  //               if (!isRequestTypeExists && isWSsEqual) {
  //                 const cypher = `match(n:WorkSpace {referenceId:"${w?.workSpaceId}", isDeleted:false}) match(m:IssueRequestType:Virtual {referenceId:"${w?.id}", isDeleted:false})
  //         merge (n)-[r:REQUEST_TYPE_BY {isDeleted:false, employeeId:"${uid}" }]->(m) return n,m`;
  //                 await this.neo4jService.write(cypher);
  //                 isRequestTypeExists = true;
  //                 trustedOldUserWorkSpaceRequestTypeIds = await Promise.all(
  //                   await this.employeeOperationsRepository.employeeModel.find({
  //                     selectionSet: `
  //         { 
  //           workSpacesConnection (where: {edge: {isDeleted: false}, node: {isDeleted: false} }) {
  //             edges {
  //               node {
  //                 uid
  //                 key
  //                 referenceId
  //                 referenceLabel
  //                 url
  //                 urlType
  //                 requestTypesConnection (where: {edge: {isDeleted: false, employeeId: "${uid}"}, node: {isDeleted: false} }) {
  //                       edges {
  //                         node {
  //                         uid
  //                         key
  //                         referenceId
  //                         referenceCode
  //                         referenceLabel
  //                         language
  //                         url
  //                         urlType
  //                         }
  //                       }
  //                   }  
  //               }
  //             }
  //           }
  //         }
  //         `,
  //                     where: {
  //                       uid
  //                     },
  //                   }),
  //                 );
  //                 return 'success';
  //               }
  //             }),
  //           );
  //         }
  //       }),
  //     );
  //     //user update sonucu, bağlı virtual workspace lerden, hiç virtual request type a bağlı olmayan kaldı ise-----> employenin bu virtual workspace e  bağlantısı silinmeli mi ????
  //     //.......

  //     //////////////////////  update workspace, request type - user relation SONU ////////////////////////////////////////////////
  //   } catch (error) {
  //     throw error;
  //   }
  // }

  ///////////////////////////////////////////

  async delete(data, header) {
    try {
      const { employees } = await this.employeeOperationsRepository.employeeModel.update({
        where: {
          uid: data?.uid,
        },
        update: {
          isDeleted: true,
        },
      });

      this.employeeOperationsRepository.createAuditLogFromHeader(
        header,
        'employee_delete',
        'employee',
        { employeeId: data?.uid },
      );

      return employees;
    } catch (error) {
      throw error;
    }
  }

  async getAllEmployees(header) {
    const { realm } = header;
    try {
      const employees = await this.employeeOperationsRepository.employeeModel.find({
        where: {
          parentOfEmployee: {
            realm,
          },
          isDeleted: false,
        },
      });

      return employees;
    } catch (error) {
      throw error;
    }
  }

  async getMaxPidOrder(employeeCategory, header) {
    try {
      const { realm } = header;
      const employee = await this.employeeOperationsRepository.getMaxPidOrder(employeeCategory, header);
      return employee;
    } catch (error) {
      throw error;
    }
  }
  async createUserVirtual(pid: string, header) {
    try {
      const { realm } = header;
      const userVirtualNode = await this.employeeOperationsRepository.createUserVirtual({ pid }, realm);
    } catch (error) {
      throw error;
    }
  }

  async updateUserVirtual(userInput: UserInput, header) {
    try {
      const { realm } = header;
      const userVirtualNode = await this.employeeOperationsRepository.updateUserVirtual(userInput, realm);
    } catch (error) {
      throw error;
    }
  }

  async addPictureToEmployee(id: string, file: BufferedFile, header) {
    return await this.employeeOperationsRepository.addPictureToEmployee(id, file, header);
  }

  async updatePictureOfEmployee(id: string, file: BufferedFile, header) {
    return await this.employeeOperationsRepository.updatePictureOfEmployee(id, file, header);
  }

  async deletePictureOfEmployee(id: string, header) {
    return await this.employeeOperationsRepository.deletePictureOfEmployee(id, header);
  }

  async createCard(cardInput: CardInput, header) {
    try {
      let { uid, ...cardData } = cardInput;

      const employeeEntity = new CardEmployee();
      let combinedInput = assignDtoPropToEntity(employeeEntity, cardData);
      const { employeeCards } = await this.employeeOperationsRepository.employeeCardModel.create({
        input: [
          {
            ...combinedInput,
            usingOfEmployee: {
              connect: {
                where: {
                  node: {
                    uid,
                    isDeleted: false,
                  },
                },
                edge: { isDeleted: false },
              },
            },
          },
        ],
      });

      this.employeeOperationsRepository.createAuditLogFromHeader(
        header,
        'id_card_create',
        'card',
        {
          employeeId: uid,
          cardId: employeeCards?.[0]?.uid,
        },
      );

      return employeeCards;
    } catch (error) {
      throw error;
    }
  }

  public async updateCard(updateCardInput: UpdateCardInput, header) {
    const existingCards = await this.employeeOperationsRepository.employeeCardModel.find({
      where: {
        uid: updateCardInput.uid,
        isDeleted: false,
      },
    });

    if (!existingCards.length) {
      throw new NotFoundException()
    }

    const existingCard = existingCards[0];

    const updateableCard: Record<string, any> = {}

    if (updateCardInput.isActive !== undefined) {
      updateableCard.isActive = updateCardInput.isActive;

      if(updateCardInput.isActive === false && !updateCardInput.deactivationReason) {
        throw new BadRequestException("Deactivation reason is required");
      }

      updateableCard.deactivationReason = updateCardInput.deactivationReason;
    }

    if (Object.keys(updateableCard).length === 0) {
      return existingCard
    }

    const { employeeCards } = await this.employeeOperationsRepository.employeeCardModel.update({
      where: {
        uid: updateCardInput.uid,
        isDeleted: false,
      },
      update: {
        ...updateableCard,
      },
    });

    this.logger.log(`Employee card updated: ${JSON.stringify(employeeCards)} by user: ${header.user.id}`);

    this.employeeOperationsRepository.createAuditLogFromHeader(
      header,
      'id_card_update',
      'card',
      {
        employeeId: (existingCard as any)?.usingOfEmployee?.[0]?.uid,
        cardId: updateCardInput.uid,
      },
    );

    return employeeCards
  }
}
