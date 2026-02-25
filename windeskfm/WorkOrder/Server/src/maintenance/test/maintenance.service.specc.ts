import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SchedulerService } from 'src/scheduler/scheduler.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { v4 as uuidv4 } from 'uuid';
import { RelationName } from 'src/common/const/relation.name.enum';
import { MaintenanceService } from '../maintenance.service';
import { MaintenanceRepository } from '../repositories/maintenance.repository';
import { MaintenanceMainEntity, WorkSpaceMaintenanceMainEntity } from '../entities/maintenance.entity';
import { MaintenanceStatusCodesEnum } from '../consts/mainteance.constants';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { TaskService } from 'src/task/service/V1/task.service';

describe('MaintenanceService', () => {
  let service: MaintenanceService;
  let repository: MaintenanceRepository;
  let schedulerService: SchedulerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MaintenanceService,
        MaintenanceRepository,
        {
          provide: RepositoryEnums.MAINTENANCE,
          useValue: {
            create: jest.fn(),
            updateMaintenancePlansStatus: jest.fn(),
            createMaintenanceScopeMainNodeForNode: jest.fn(),
            createAndConnectVirtualNode: jest.fn(),
            addClassification: jest.fn(),
            addPriority: jest.fn(),
            addDocumentToNode: jest.fn(),
            createRelatedNode: jest.fn(),
            addRelation: jest.fn(),
            rollbackMaintenancePlanCreation: jest.fn(),
            checkForRootNode: jest.fn(),
            attachImageToNode: jest.fn(),
            getRelatedNodes: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: TaskService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: HttpRequestHandler,
          useValue: {},
        },
        {
          provide: 'CACHE_MANAGER',
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
          },
        },
        {
          provide: NestKafkaService,
          useValue: {
            producerSendMessage: jest.fn(),
          },
        },
        {
          provide: SchedulerService,
          useValue: {
            addCheckListToScheduler: jest.fn(),
            deleteByTrId: jest.fn(),
            cancelSubSchedulers: jest.fn(),
          },
        },
        {
          provide: Neo4jService,
          useValue: {
            findByLabelAndFilters: jest.fn(),
            createNode: jest.fn(),
            addRelationByIdWithRelationNameAndFilters: jest.fn(),
            updateByIdAndFilter: jest.fn(),
            findByIdAndFilters: jest.fn(),
          },
        },
        {
          provide: VirtualNodeCreator,
          useValue: {
            createVirtualNode: jest.fn(),
          },
        },

        {
          provide: 'OGM_SERVICE',
          useClass: class {
            get OGM() {
              return {
                init: jest.fn(),
              };
            }
          },
        },
      ],
    }).compile();

    service = module.get<MaintenanceService>(MaintenanceService);
    repository = module.get<MaintenanceRepository>(RepositoryEnums.MAINTENANCE);
    schedulerService = module.get<SchedulerService>(SchedulerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a maintenance plan and return the created node', async () => {
      const createMaintenanceInput = {
        name: 'Test Maintenance',
        woCategory: 'Test Category',
        workspace: { id: 2, labels: ['WorkSpace'] },
        workflow: { id: 3, labels: ['Workflow'] },
        assets: [{ id: 4, labels: ['Asset'] }],
        maintenanceCategory: { id: 5, labels: ['Category'] },
        priority: { id: 6, labels: ['Priority'] },
      };
      const headers = {
        user: JSON.stringify({ id: 'user1' }),
      };
      const mockNode = { identity: { low: 1 }, labels: ['Maintenance'], properties: {} };
      const mockRelatedNode = { identity: { low: 2 }, labels: ['WorkSpaceMaintenanceMain'], properties: {} };

      jest.spyOn(repository, 'create').mockResolvedValue(mockNode);
      jest.spyOn(repository, 'updateMaintenancePlansStatus').mockResolvedValue(undefined);
      jest.spyOn(repository, 'createMaintenanceScopeMainNodeForNode').mockResolvedValue(mockNode);
      jest.spyOn(repository, 'createAndConnectVirtualNode').mockResolvedValue(undefined);
      jest.spyOn(repository, 'addClassification').mockResolvedValue(undefined);
      jest.spyOn(repository, 'addPriority').mockResolvedValue(undefined);
      jest.spyOn(repository, 'addDocumentToNode').mockResolvedValue(undefined);
      jest.spyOn(repository, 'createRelatedNode').mockResolvedValue(mockRelatedNode);
      jest.spyOn(repository, 'addRelation').mockResolvedValue(undefined);

      const result = await service.create(createMaintenanceInput, headers);

      expect(result).toEqual({ id: 2, labels: ['WorkSpaceMaintenanceMain'], ...mockRelatedNode.properties });
      expect(repository.create).toHaveBeenCalledWith(expect.any(MaintenanceMainEntity), headers);
      expect(repository.updateMaintenancePlansStatus).toHaveBeenCalledWith(
        [mockNode.identity.low],
        MaintenanceStatusCodesEnum.PUBLISHED,
      );
      //   expect(repository.createMaintenanceScopeMainNodeForNode).toHaveBeenCalledWith(
      //     expect.objectContaining({
      //       rootNode: expect.objectContaining({
      //         id: mockNode.identity.low,
      //       }),
      //     }),
      //     headers,
      //   );
      expect(repository.createAndConnectVirtualNode).toHaveBeenCalledWith(expect.any(Object));
      expect(repository.addClassification).toHaveBeenCalledWith({
        classification: createMaintenanceInput.maintenanceCategory,
        maintenanceMain: {
          id: mockNode.identity.low,
          labels: mockNode.labels,
        },
      });
      expect(repository.addPriority).toHaveBeenCalledWith({
        priority: createMaintenanceInput.priority,
        maintenanceMain: {
          id: mockNode.identity.low,
          labels: mockNode.labels,
        },
      });

      expect(repository.createRelatedNode).toHaveBeenCalledWith({
        labels: [Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN],
        properties: expect.any(WorkSpaceMaintenanceMainEntity),
      });

      expect(repository.addRelation).toHaveBeenCalledTimes(3);
    });
  });

  //   describe('rollbackMaintenancePlanCreation', () => {
  //     it('should rollback maintenance plan creation', async () => {
  //       const workspaceMaintenanceMainId = 1;
  //       const headers = {
  //         user: JSON.stringify({ id: 'user1' }),
  //       };
  //       const mockWorkspace = { trId: 'tr_1' } as any;

  //       jest.spyOn(repository, 'rollbackMaintenancePlanCreation').mockResolvedValue(mockWorkspace);
  //       jest.spyOn(schedulerService, 'deleteByTrId').mockResolvedValue(undefined);

  //       const result = await service.rollbackMaintenancePlanCreation(workspaceMaintenanceMainId, headers);

  //       expect(result).toBeUndefined();
  //       expect(repository.rollbackMaintenancePlanCreation).toHaveBeenCalledWith({
  //         workspaceMaintenanceMainId,
  //         user: { id: 'user1' },
  //       });
  //       expect(schedulerService.deleteByTrId).toHaveBeenCalledWith(mockWorkspace.trId);
  //     });
  //   });

  //   describe('addFilesV2', () => {
  //     it('should add files to the maintenance plan node', async () => {
  //       const nodeData = {
  //         id: 1,
  //         labels: ['TestLabel'],
  //         key: 'test-key',
  //       };
  //       const files = [
  //         { mimetype: 'image/jpeg', buffer: Buffer.from('test-image'), originalname: 'image.jpg' },
  //         { mimetype: 'application/pdf', buffer: Buffer.from('test-document'), originalname: 'document.pdf' },
  //       ];
  //       const headers = {
  //         realm: 'test-realm',
  //         authorization: 'Bearer test-token',
  //       };

  //       jest.spyOn(repository, 'addDocumentToNode').mockResolvedValue(undefined);
  //       jest.spyOn(repository, 'attachImageToNode').mockResolvedValue(undefined);
  //       jest.spyOn(repository, 'uploadFiles').mockResolvedValue({ uploadedFiles: [{ url: 'http://example.com/file' }] });

  //       const result = await service.addFilesV2(nodeData, files as any, headers);

  //       expect(result.message).toBe('Files uploaded successfully');
  //       expect(repository.addDocumentToNode).toHaveBeenCalled();
  //       expect(repository.attachImageToNode).toHaveBeenCalled();
  //     });
  //   });
});
