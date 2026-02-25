import { Test, TestingModule } from '@nestjs/testing';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { TaskService } from 'src/task/task.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CheckItemRelationInput, CopyChecklistInput, CreateCheckListInput, DeleteCheckItemRelationInput, DeleteRegulationRelationInput, UpdateCheckListInput } from 'src/graphql/gql-types';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CheckListsService } from 'src/checkLists/services/checklists.service';
import { CheckListsRepository } from 'src/checkLists/repositories/checklists.repository';
import { RelationName } from 'src/common/const/relation.name.enum';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';

describe('CheckListsService', () => {
  let service: CheckListsService;
  let repository: CheckListsRepository;
  let kafkaService:NestKafkaService
  let taskService:TaskService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckListsService,
        {
          provide: RepositoryEnums.CHECK_LISTS,
          useValue: {
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            getCheckItems: jest.fn(),
            updateRelation:jest.fn(),
            CheckListValueModel: {
              update: jest.fn(),
              find: jest.fn(),
            },
            CheckListModel: {
              find: jest.fn(),
              update: jest.fn(),
              create:jest.fn()
            },
          },
        },
        {
          provide: BaseRepository,
          useValue: {
            findParentsByRealm: jest.fn(),
            getRelatedNodes: jest.fn(),
            updateRelatedNode: jest.fn(),
          },
        },
        {
          provide: HttpRequestHandler,
          useValue: {},
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: NestKafkaService,
          useValue: {
            producerSendMessage: jest.fn(),
          },
        },
        {
          provide: TaskService,
          useValue: {
            faultTaskWareHouseAndUserInventoryProcesses:jest.fn()
          },
        },
      ],
    }).compile();

    service = module.get<CheckListsService>(CheckListsService);
    repository = module.get<CheckListsRepository>(RepositoryEnums.CHECK_LISTS);
    kafkaService = module.get<NestKafkaService>(NestKafkaService);
    taskService= module.get<TaskService>(TaskService);
   });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCheckList', () => {
    it('should create a checklist and return the result', async () => {
      const createCheckListDto :CreateCheckListInput = {};
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: 1, labels: [Neo4jLabelEnum.CHECKLIST], properties: {} };

      jest.spyOn(repository, 'create').mockResolvedValue(mockResult);

      const result = await service.createCheckList(createCheckListDto, header);
      expect(result).toEqual(mockResult);
      expect(repository.create).toHaveBeenCalledWith(createCheckListDto, header);
    });
  });

  describe('deleteCheckList', () => {
    it('should delete a checklist and return the result', async () => {
      const id = '1';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: 1, labels: [Neo4jLabelEnum.CHECKLIST], properties: {} };

      jest.spyOn(repository, 'delete').mockResolvedValue(mockResult);

      const result = await service.deleteCheckList(id, header);
      expect(result).toEqual(mockResult);
      expect(repository.delete).toHaveBeenCalledWith(id, header);
    });
  });



  describe('updateCheckList', () => {
    it('should update a checklist and return the result', async () => {
      const updateCheckListDto: UpdateCheckListInput = { id: '1', payload: {} };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: 1, labels: [Neo4jLabelEnum.CHECKLIST], properties: {} };

      jest.spyOn(repository, 'update').mockResolvedValue(mockResult);

      const result = await service.updateCheckList(updateCheckListDto, header);
      expect(result).toEqual(mockResult);
      expect(repository.update).toHaveBeenCalledWith(updateCheckListDto.id, updateCheckListDto.payload, header);
    });
  });


  describe('getCheckItemsOfList', () => {
    it('should get checklist items and return the result', async () => {
      const id = '1';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = [{ id: 1, labels: [Neo4jLabelEnum.CHECKITEM], properties: {} }];

      jest.spyOn(repository, 'getCheckItems').mockResolvedValue(mockResult);

      const result = await service.getCheckItemsOfList(id, header);
      expect(result).toEqual(mockResult);
      expect(repository.getCheckItems).toHaveBeenCalledWith(id, header);
    });
  });





  describe('deleteCheckItemRelation', () => {
    it('should delete check item relation and return the result', async () => {
      const deleteCheckItemRelationDto: DeleteCheckItemRelationInput = { id: '1', labels: [], checkItems: [] };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: 1, labels: [Neo4jLabelEnum.CHECKLIST], properties: {} };

      jest.spyOn(repository, 'updateRelation').mockResolvedValue(mockResult);

      const result = await service.deleteCheckItemRelation(deleteCheckItemRelationDto, header);
      expect(result).toEqual(mockResult);
      expect(repository.updateRelation).toHaveBeenCalledWith(
        { mainNodeId: deleteCheckItemRelationDto.id, mainNodeLabel: deleteCheckItemRelationDto.labels, mainNodeProps: { isDeleted: false, isCanceled: false } },
        deleteCheckItemRelationDto.checkItems,
        { isDeleted: false, isCanceled: false, isActive: true },
        RelationName.INCLUDES,
        { isDeleted: false, isCanceled: false },
        { isDeleted: true, isCanceled: false },
        header
      );
    });
  });


  // describe('deleteRegulationRelation', () => {
  //   it('should delete regulation relation and return the result', async () => {
  //     const deleteRegulationRelationDto: DeleteRegulationRelationInput = { id: '1', labels: [], regulations: [] };
  //     const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
  //     const mockResult = { id: 1, labels: [Neo4jLabelEnum.CHECKLIST], properties: {} };

  //     jest.spyOn(repository, 'updateRelation').mockResolvedValue(mockResult);

  //     const result = await service.deleteRegulationRelation(deleteRegulationRelationDto, header);
  //     expect(result).toEqual(mockResult);
  //     expect(repository.updateRelation).toHaveBeenCalledWith(
  //       { mainNodeId: deleteRegulationRelationDto.id, mainNodeLabel: deleteRegulationRelationDto.labels, mainNodeProps: { isDeleted: false, isCanceled: false } },
  //       deleteRegulationRelationDto.regulations,
  //       { isDeleted: false, isCanceled: false },
  //       RelationName.HAS,
  //       { isDeleted: false, isCanceled: false },
  //       { isDeleted: true, isCanceled: false },
  //       header
  //     );
  //   });
  // });

  describe('createCheckList', () => {
    it('should throw an error if repository fails to create', async () => {
      const createCheckListDto: CreateCheckListInput = {};
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockError = new Error('Repository Error');

      jest.spyOn(repository, 'create').mockRejectedValue(mockError);

      await expect(service.createCheckList(createCheckListDto, header)).rejects.toThrow('Repository Error');
      expect(repository.create).toHaveBeenCalledWith(createCheckListDto, header);
    });
  });


  describe('submitChecklistValueEffort', () => {
    it('should submit checklist value effort', async () => {
      const submitChecklistValueEffortInputs = [{ checkListValueId: '1', effortType: 'type', startDate: '', endDate: '', description: '', effortDuration: 1 }];
      const header = { user: JSON.stringify({ id: 'userId' }) };
      const mockResult = { id: 1, labels: ['Effort'], properties: {} };

      jest.spyOn(repository.CheckListValueModel, 'update').mockResolvedValue(mockResult as any);

      const result = await service.submitChecklistValueEffort(submitChecklistValueEffortInputs, header);
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.update).toHaveBeenCalled();
    });

    it('should handle error when submitting checklist value effort fails', async () => {
      const submitChecklistValueEffortInputs = [{ checkListValueId: '1', effortType: 'type', startDate: '', endDate: '', description: '', effortDuration: 1 }];
      const header = { user: JSON.stringify({ id: 'userId' }) };
      const mockError = new Error('Repository Error');

      jest.spyOn(repository.CheckListValueModel, 'update').mockRejectedValue(mockError);

      await expect(service.submitChecklistValueEffort(submitChecklistValueEffortInputs, header)).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.update).toHaveBeenCalled();
    });
  });


  describe('startCheckListValue', () => {
    it('should start checklist value and return the result', async () => {
      const taskType = 'Maintenance';
      const params = { scopeId: '1', checkListId: '1', scopeLabel: 'Component', taskId: '1' };
      const header = { user: JSON.stringify({ id: 'userId' }) };
      const mockResult = {
        id: 1,
        labels: ['CheckListValue'],
        properties: {},
        Component: [{ referenceId: 'comp1' }],  // Mock veriye Component alanını ekleyin
      };
  
      jest.spyOn(repository.CheckListModel, 'find').mockResolvedValue([]);
      jest.spyOn(repository.CheckListModel, 'update').mockResolvedValue({
        checkLists: [
          {
            CheckListValues: [mockResult],
          },
        ],
      } as any);
  
      const result = await service.startCheckListValue(taskType, params, header);
      expect(result).toEqual(mockResult);
      expect(repository.CheckListModel.find).toHaveBeenCalled();
      expect(repository.CheckListModel.update).toHaveBeenCalled();
    });
  
    it('should throw an error if starting checklist value fails', async () => {
      const taskType = 'Maintenance';
      const params = { scopeId: '1', checkListId: '1', scopeLabel: 'Component', taskId: '1' };
      const header = { user: JSON.stringify({ id: 'userId' }) };
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListModel, 'find').mockResolvedValue([]);
      jest.spyOn(repository.CheckListModel, 'update').mockRejectedValue(mockError);
  
      await expect(service.startCheckListValue(taskType, params, header)).rejects.toThrow('Repository Error');
      expect(repository.CheckListModel.find).toHaveBeenCalled();
      expect(repository.CheckListModel.update).toHaveBeenCalled();
    });
  });
  

  describe('getChecklistValueScope', () => {
    it('should return the checklist value scope', async () => {
      const checkListValueId = '1';
      const mockResult = [
        {
          Component: [{ id: 'comp1', referenceId: 'compRef1' }],
          System: [],
          FacilityStructure: [],
        },
      ];
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockResolvedValue(mockResult as any);
  
      const result = await service.getChecklistValueScope({ checkListValueId });
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.find).toHaveBeenCalledWith({
        selectionSet: expect.any(String),
        where: { id: checkListValueId },
      });
    });
  
    it('should throw an error if repository fails to find checklist value scope', async () => {
      const checkListValueId = '1';
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockRejectedValue(mockError);
  
      await expect(service.getChecklistValueScope({ checkListValueId })).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.find).toHaveBeenCalled();
    });
  });
  

  describe('updateCheckList', () => {
    it('should update a checklist and return the result', async () => {
      const updateCheckListDto: UpdateCheckListInput = { id: '1', payload: {} };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: 1, labels: ['CheckList'], properties: {} };
  
      jest.spyOn(repository, 'update').mockResolvedValue(mockResult);
  
      const result = await service.updateCheckList(updateCheckListDto, header);
      expect(result).toEqual(mockResult);
      expect(repository.update).toHaveBeenCalledWith(updateCheckListDto.id, updateCheckListDto.payload, header);
    });
  
    it('should throw an error if updating the checklist fails', async () => {
      const updateCheckListDto: UpdateCheckListInput = { id: '1', payload: {} };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository, 'update').mockRejectedValue(mockError);
  
      await expect(service.updateCheckList(updateCheckListDto, header)).rejects.toThrow('Repository Error');
      expect(repository.update).toHaveBeenCalled();
    });
  });
  


  describe('handleComponentSuppression', () => {
    it('should send a suppression message for a component', async () => {
      const suppressionParams = {
        kind: 'Component',
        componentId: 'comp1',
        cmd: true,
        key: 'someKey',
      };
  
      jest.spyOn(kafkaService, 'producerSendMessage').mockResolvedValue(undefined);
  
      await service.handleComponentSuppression(suppressionParams);
      expect(kafkaService.producerSendMessage).toHaveBeenCalledWith(
        WintegrationTopics.COMPONENT_SUPPRESSION,
        JSON.stringify({
          cmd: suppressionParams.cmd,
          componentType: 'device',
          componentId: suppressionParams.componentId,
          key: suppressionParams.key,
        }),
      );
    });
  
    it('should send a suppression message for a facility structure', async () => {
      const suppressionParams = {
        kind: 'FacilityStructure',
        componentId: 'fac1',
        cmd: true,
        key: 'someKey',
      };
  
      jest.spyOn(kafkaService, 'producerSendMessage').mockResolvedValue(undefined);
  
      await service.handleComponentSuppression(suppressionParams);
      expect(kafkaService.producerSendMessage).toHaveBeenCalledWith(
        WintegrationTopics.COMPONENT_SUPPRESSION,
        JSON.stringify({
          cmd: suppressionParams.cmd,
          componentType: 'location',
          componentId: suppressionParams.componentId,
          key: suppressionParams.key,
        }),
      );
    });
  
    it('should throw an error if sending suppression message fails', async () => {
      const suppressionParams = {
        kind: 'Component',
        componentId: 'comp1',
        cmd: true,
        key: 'someKey',
      };
      const mockError = new Error('Kafka Error');
  
      jest.spyOn(kafkaService, 'producerSendMessage').mockRejectedValue(mockError);
  
      await expect(service.handleComponentSuppression(suppressionParams)).rejects.toThrow('Kafka Error');
      expect(kafkaService.producerSendMessage).toHaveBeenCalled();
    });
  });
  

  describe('getChecklistValueUsedMaterials', () => {
    it('should return used materials of a checklist value', async () => {
      const checkListValueId = '1';
      const mockResult = [
        {
          UsedResourcesConnection: {
            edges: [
              { amount: 5, node: { referenceId: 'res1' } }
            ]
          },
          UsedSpareConnection: {
            edges: [
              { amount: 3, node: { referenceId: 'spare1' } }
            ]
          }
        }
      ];
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockResolvedValue(mockResult as any);
  
      const result = await service.getChecklistValueUsedMaterials({ checkListValueId });
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.find).toHaveBeenCalledWith({
        selectionSet: expect.any(String),
        where: { id: checkListValueId, isCanceled: false, isDeleted: false },
      });
    });
  
    it('should throw an error if fetching used materials fails', async () => {
      const checkListValueId = '1';
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockRejectedValue(mockError);
  
      await expect(service.getChecklistValueUsedMaterials({ checkListValueId })).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.find).toHaveBeenCalled();
    });
  });
  

  describe('getChecklistValueScope', () => {
    it('should return the scope of a checklist value', async () => {
      const checkListValueId = '1';
      const mockResult = [
        {
          Component: [{ id: 'comp1', referenceId: 'refComp1' }],
          System: [{ id: 'sys1', referenceId: 'refSys1' }],
          FacilityStructure: [{ id: 'fac1', referenceId: 'refFac1' }]
        }
      ];
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockResolvedValue(mockResult as any);
  
      const result = await service.getChecklistValueScope({ checkListValueId });
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.find).toHaveBeenCalledWith({
        selectionSet: expect.any(String),
        where: { id: checkListValueId },
      });
    });
  
    it('should throw an error if fetching checklist value scope fails', async () => {
      const checkListValueId = '1';
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListValueModel, 'find').mockRejectedValue(mockError);
  
      await expect(service.getChecklistValueScope({ checkListValueId })).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.find).toHaveBeenCalled();
    });
  });
  

  describe('acceptRegulationMessage', () => {
    it('should accept a regulation message and connect it to a checklist value', async () => {
      const checkListValueId = '1';
      const regulationId = 'reg1';
      const mockResult = { id: checkListValueId, labels: ['CheckListValue'], properties: {} };
  
      jest.spyOn(repository.CheckListValueModel, 'update').mockResolvedValue(mockResult as any);
  
      const result = await service.acceptRegulationMessage({ checkListValueId, regulationId });
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.update).toHaveBeenCalledWith({
        where: { id: checkListValueId },
        connect: {
          Regulation: [
            {
              where: { node: { id: regulationId } },
              edge: { isDeleted: false, isCanceled: false },
            },
          ],
        },
      });
    });
  
    it('should throw an error if accepting regulation message fails', async () => {
      const checkListValueId = '1';
      const regulationId = 'reg1';
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListValueModel, 'update').mockRejectedValue(mockError);
  
      await expect(service.acceptRegulationMessage({ checkListValueId, regulationId })).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.update).toHaveBeenCalled();
    });
  });
  

  describe('copyChecklist', () => {
    it('should copy a checklist and return the new checklist', async () => {
      const copyChecklistInput: CopyChecklistInput = { id: 1 };
      const header = { realm: 'test' };
      const originalChecklist = [
        {
          id: '1',
          checkItemOrder: [],
          checkListType: [{ code: 'type1', realm: 'test' }],
          hasRegulations: [{ id: 'reg1' }],
          includesOfCheckItems: [{ id: 'item1' }],
        }
      ];
      const newChecklist = { id: '2', labels: ['CheckList'], properties: {} };
  
      jest.spyOn(repository.CheckListModel, 'find').mockResolvedValue(originalChecklist as any);
      jest.spyOn(repository.CheckListModel, 'create').mockResolvedValue({ checkLists: [newChecklist] } as any);
  
      const result = await service.copyChecklist(copyChecklistInput, header);
      expect(result).toEqual(newChecklist);
      expect(repository.CheckListModel.find).toHaveBeenCalledWith({
        where: { id: copyChecklistInput.id },
        selectionSet: expect.any(String),
      });
      expect(repository.CheckListModel.create).toHaveBeenCalledWith({
        input: expect.any(Array),
      });
    });
  
    it('should throw an error if copying checklist fails', async () => {
      const copyChecklistInput: CopyChecklistInput = { id:1 };
      const header = { realm: 'test' };
      const mockError = new Error("Cannot read properties of undefined (reading '0')");
  
      jest.spyOn(repository.CheckListModel, 'find').mockResolvedValue([{ id: 1 } as any]);
      jest.spyOn(repository.CheckListModel, 'create').mockRejectedValue(mockError);
  
      await expect(service.copyChecklist(copyChecklistInput, header)).rejects.toThrow("Cannot read properties of undefined (reading '0')");
      // expect(repository.CheckListModel.create).toHaveBeenCalled();
    });
  
    it('should throw an error if original checklist is not found', async () => {
      const copyChecklistInput: CopyChecklistInput = { id: 1 };
      const header = { realm: 'test' };
  
      jest.spyOn(repository.CheckListModel, 'find').mockResolvedValue([]);
  
      await expect(service.copyChecklist(copyChecklistInput, header)).rejects.toThrow("Cannot read properties of undefined (reading 'checkItemOrder')");
      expect(repository.CheckListModel.find).toHaveBeenCalled();
    });
  });
  


  describe('handleComponentSuppression', () => {
    it('should send suppression message without errors', async () => {
      const params = { kind: 'Component', componentId: '123', cmd: true, key: 'testKey' };
  
      jest.spyOn(kafkaService, 'producerSendMessage').mockResolvedValue(undefined);
  
      await expect(service.handleComponentSuppression(params)).resolves.toBeUndefined();
      expect(kafkaService.producerSendMessage).toHaveBeenCalledWith(
        WintegrationTopics.COMPONENT_SUPPRESSION,
        JSON.stringify({ cmd: true, componentType: 'device', componentId: '123', key: 'testKey' })
      );
    });
  
    it('should throw an error if Kafka message fails', async () => {
      const params = { kind: 'Component', componentId: '123', cmd: true, key: 'testKey' };
      const mockError = new Error('Kafka Error');
  
      jest.spyOn(kafkaService, 'producerSendMessage').mockRejectedValue(mockError);
  
      await expect(service.handleComponentSuppression(params)).rejects.toThrow('Kafka Error');
      expect(kafkaService.producerSendMessage).toHaveBeenCalled();
    });
  });
  

  describe('getCheckItemsOfList', () => {
    it('should get check items of a checklist and return the result', async () => {
      const id = '1';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = [{ id: 1, labels: [Neo4jLabelEnum.CHECKITEM], properties: {} }];
  
      jest.spyOn(repository, 'getCheckItems').mockResolvedValue(mockResult);
  
      const result = await service.getCheckItemsOfList(id, header);
      expect(result).toEqual(mockResult);
      expect(repository.getCheckItems).toHaveBeenCalledWith(id, header);
    });
  
    it('should throw an error if fetching check items fails', async () => {
      const id = '1';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository, 'getCheckItems').mockRejectedValue(mockError);
  
      await expect(service.getCheckItemsOfList(id, header)).rejects.toThrow('Repository Error');
      expect(repository.getCheckItems).toHaveBeenCalled();
    });
  });
  

  describe('updateCheckListValueStatus', () => {
    it('should update checklist value status and return the result', async () => {
      const checkListValueId = '1';
      const status = 'Finished';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockResult = { id: checkListValueId, labels: ['CheckListValue'], properties: {} };
  
      // Mock `getChecklistValueUsedMaterials` function
      const mockMaterials = [
        {
          UsedResourcesConnection: {
            edges: [{ amount: 5, node: { referenceId: 'res1' } }]
          },
          UsedSpareConnection: {
            edges: [{ amount: 3, node: { referenceId: 'spare1' } }]
          }
        }
      ];
  
      // Mock `faultTaskWareHouseAndUserInventoryProcesses` function
      jest.spyOn(taskService, 'faultTaskWareHouseAndUserInventoryProcesses').mockResolvedValue(undefined);
  
      jest.spyOn(service, 'getChecklistValueUsedMaterials').mockResolvedValue(mockMaterials as any);
      jest.spyOn(repository.CheckListValueModel, 'update').mockResolvedValue(mockResult as any);
  
      const result = await service.updateCheckListValueStatus({ checkListValueId, status }, header);
      expect(result).toEqual(mockResult);
      expect(repository.CheckListValueModel.update).toHaveBeenCalled();
      expect(service.getChecklistValueUsedMaterials).toHaveBeenCalledWith({ checkListValueId });
      expect(taskService.faultTaskWareHouseAndUserInventoryProcesses).toHaveBeenCalledWith(checkListValueId, header, [Neo4jLabelEnum.CHECK_LIST_VALUES]);
    });
  
    it('should throw an error if updating checklist value status fails', async () => {
      const checkListValueId = '1';
      const status = 'Finished';
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };
      const mockError = new Error('Repository Error');
  
      jest.spyOn(repository.CheckListValueModel, 'update').mockRejectedValue(mockError);
  
      await expect(service.updateCheckListValueStatus({ checkListValueId, status }, header)).rejects.toThrow('Repository Error');
      expect(repository.CheckListValueModel.update).toHaveBeenCalled();
    });
  });
  
  

});
