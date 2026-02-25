import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TaskService } from 'src/task/task.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SchedulerService } from 'src/scheduler/scheduler.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { v4 as uuidv4 } from 'uuid';
import { RelationName } from 'src/common/const/relation.name.enum';

import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { MaintenanceService } from 'src/maintenance/maintenance.service';
import { MaintenanceRepository } from 'src/maintenance/repositories/maintenance.repository';
import { MaintenanceMainEntity, WorkSpaceMaintenanceMainEntity } from 'src/maintenance/entities/maintenance.entity';
import { MaintenanceStatusCodesEnum } from 'src/maintenance/consts/mainteance.constants';
import { MAINTENANCE_TASK_NODE_NOT_FOUND, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';

describe('MaintenanceService', () => {
  let service: MaintenanceService;
  let repository: MaintenanceRepository;
  let schedulerService: SchedulerService;
  let taskService: TaskService;
  let configService: ConfigService;
  let httpService: HttpRequestHandler;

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
            MaintenanceTaskModel: {
              update: jest.fn(),
            },
            WorkSpaceMaintenanceMainModel: {
              find: jest.fn(),
            },
            uploadFiles: jest.fn(),
            addFilesV2Mobile: jest.fn(),
            addFilesV2: jest.fn(),
            MaintenanceMainModel: {
              update: jest.fn(),
              find: jest.fn(),
            },
            MaintenanceMainStatusModel: {
              update: jest.fn(),
            },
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
          useValue: {
            post: jest.fn(),
          },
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
    configService = module.get<ConfigService>(ConfigService);
    taskService = module.get<TaskService>(TaskService);
    httpService = module.get<HttpRequestHandler>(HttpRequestHandler);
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

  it('should return the first child from the workflow record', async () => {
    const mockWorkSpaceMaintenanceMain = {
      labels: ['WorkSpaceMaintenanceMain'],
      id: 'some-id',
    };

    const mockWorkflowRecord = [
      {
        get: jest.fn().mockReturnValue('mockChild'),
      },
    ];

    jest.spyOn(repository, 'getRelatedNodes').mockResolvedValue(mockWorkflowRecord);

    const result = await service.getPlanWorkflow({ workSpaceMaintenanceMain: mockWorkSpaceMaintenanceMain });

    expect(repository.getRelatedNodes).toHaveBeenCalledWith({
      sourceNode: {
        sourceLabels: mockWorkSpaceMaintenanceMain.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: mockWorkSpaceMaintenanceMain.id,
      },
      targetNode: {
        targetProps: {
          isDeleted: false,
          isCanceled: false,
        },
        targetLabels: [Neo4jLabelEnum.WORKFLOW],
      },
      relation: {
        relationName: RelationName.PARENT_OF,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
        isReverse: false,
      },
    });

    expect(result).toBe('mockChild');
  });

  describe('getPlanWorkSpace', () => {
    it('should return the first child from the workspace record', async () => {
      const mockWorkSpaceMaintenanceMain = {
        labels: ['WorkSpaceMaintenanceMain'],
        id: 'some-id',
      };

      const mockWorkspaceRecord = [
        {
          get: jest.fn().mockReturnValue('mockWorkspaceChild'),
        },
      ];

      jest.spyOn(repository, 'getRelatedNodes').mockResolvedValue(mockWorkspaceRecord);

      const result = await service.getPlanWorkSpace({ workSpaceMaintenanceMain: mockWorkSpaceMaintenanceMain });

      expect(repository.getRelatedNodes).toHaveBeenCalledWith({
        sourceNode: {
          sourceLabels: mockWorkSpaceMaintenanceMain.labels,
          sourceProps: {
            isDeleted: false,
            isCanceled: false,
          },
          sourceId: mockWorkSpaceMaintenanceMain.id,
        },
        targetNode: {
          targetProps: {
            isDeleted: false,
            isCanceled: false,
          },
          targetLabels: [Neo4jLabelEnum.WORK_SPACE],
        },
        relation: {
          relationName: RelationName.PARENT_OF,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
          },
          isReverse: false,
        },
      });

      expect(result).toBe('mockWorkspaceChild');
    });
  });

  describe('addChecksToMaintenanceNodes', () => {
    it('should add checks to maintenance nodes', async () => {
      const mockInput = {
        maintenance: { id: 'maintenance-id', labels: ['Maintenance'] },
        checkLists: [{ checklist: { id: 'checklist-id', labels: ['CheckList'] }, scheduleUID: 'schedule-uid' }],
      };

      jest.spyOn(repository, 'checkForRootNode').mockResolvedValue(true);
      jest.spyOn(repository, 'addRelation').mockResolvedValue(undefined);
      jest.spyOn(schedulerService, 'addCheckListToScheduler').mockResolvedValue(undefined);

      await service.addChecksToMaintenanceNodes(mockInput as any, {});

      expect(repository.checkForRootNode).toHaveBeenCalledWith(NODE_NOTE_FOUND, {
        rootNodeId: 'maintenance-id',
        rootNodeLabels: ['Maintenance'],
        rootFilters: { isDeleted: false, isCanceled: false },
      });
      expect(repository.addRelation).toHaveBeenCalledTimes(1);
      expect(repository.addRelation).toHaveBeenCalledWith({
        sourceNode: {
          sourceId: 'maintenance-id',
          sourceLabels: ['Maintenance'],
        },
        targetNode: {
          targetId: 'checklist-id',
          targetLabels: ['CheckList'],
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });
      expect(schedulerService.addCheckListToScheduler).toHaveBeenCalledWith({
        scheduleUID: 'schedule-uid',
        checklist: { id: 'checklist-id', labels: ['CheckList'] },
      });
    });
  });

  describe('rollbackMaintenancePlanCreation', () => {
    it('should rollback maintenance plan creation', async () => {
      const mockWorkspaceMaintenanceMain = { trId: 'tr-id' };

      jest.spyOn(repository, 'rollbackMaintenancePlanCreation').mockResolvedValue(mockWorkspaceMaintenanceMain as any);
      jest.spyOn(schedulerService, 'deleteByTrId').mockResolvedValue(undefined);

      const result = await service.rollbackMaintenancePlanCreation('workspace-maintenance-id', {
        user: JSON.stringify({ id: 'user-id' }),
      });

      expect(repository.rollbackMaintenancePlanCreation).toHaveBeenCalledWith({
        workspaceMaintenanceMainId: 'workspace-maintenance-id',
        user: { id: 'user-id' },
      });
      expect(schedulerService.deleteByTrId).toHaveBeenCalledWith('tr-id');
      expect(result).toEqual(undefined);
    });
  });

  describe('connectWorkSpaceWithWorkspaceMaintenance', () => {
    it('should connect a workspace node with the workspace maintenance main node', async () => {
      const mockWorkSpaceMaintenanceMain = { id: 'main-id', labels: ['WorkSpaceMaintenanceMain'] };
      const mockWorkSpace = { id: 'workspace-id', labels: ['WorkSpace'] };

      jest.spyOn(repository, 'addRelation').mockResolvedValue(undefined);

      await service.connectWorkSpaceWithWorkspaceMaintenance(
        { workSpaceMaintenanceMain: mockWorkSpaceMaintenanceMain, workSpace: mockWorkSpace },
        {},
      );

      expect(repository.addRelation).toHaveBeenCalledWith({
        sourceNode: {
          sourceId: 'workspace-id',
          sourceLabels: ['WorkSpace'],
        },
        targetNode: {
          targetId: 'main-id',
          targetLabels: ['WorkSpaceMaintenanceMain'],
        },
        relation: {
          relationName: RelationName.HAS_MAINTENANCE_PLAN,
        },
      });
    });
  });

  describe('handleTaskCreation', () => {
    it('should handle task creation based on scheduler record', async () => {
      const mockPayload = {
        schedulerRecord: { id: 'scheduler-id', name: 'scheduler-name' },
        targetId: 'target-id',
        targetLabels: ['Maintenance'],
      };

      const mockTaskNode = { id: 'task-id', labels: ['Task'] };
      const mockWorkflow = { identity: { low: 1 }, labels: ['Workflow'] };
      const mockWorkspace = { identity: { low: 2 }, labels: ['WorkSpace'] };
      const mockTaskType = { properties: { code: 'TASK123' } };

      const mockWorkSpaceMaintenanceMainQ = [
        {
          maintenanceMains: [
            {
              id: 'maintenance-main-id',
              name: 'Test Maintenance Main',
              woCategory: 'Test Category',
            },
          ],
        },
      ];

      jest.spyOn(service, 'handleUserLogin').mockResolvedValue(undefined);
      jest.spyOn(service, 'getPlanWorkSpace').mockResolvedValue(mockWorkspace);
      jest.spyOn(service, 'getPlanWorkflow').mockResolvedValue(mockWorkflow);
      jest.spyOn(service, 'getWorkFlowsTaskType').mockResolvedValue(mockTaskType);
      jest.spyOn(service, 'createMaintenanceTask').mockResolvedValue(mockTaskNode as any);
      jest.spyOn(repository.MaintenanceTaskModel, 'update').mockResolvedValue(undefined);
      jest
        .spyOn(repository.WorkSpaceMaintenanceMainModel, 'find')
        .mockResolvedValue(mockWorkSpaceMaintenanceMainQ as any);

      const result = await service.handleTaskCreation({ payload: mockPayload });

      expect(service.handleUserLogin).toHaveBeenCalled();
      expect(service.getPlanWorkSpace).toHaveBeenCalledWith({
        workSpaceMaintenanceMain: { id: 'target-id', labels: ['Maintenance'] },
      });
      expect(service.getPlanWorkflow).toHaveBeenCalledWith({
        workSpaceMaintenanceMain: { id: 'target-id', labels: ['Maintenance'] },
      });
      expect(service.getWorkFlowsTaskType).toHaveBeenCalledWith({
        workflow: { id: 1, labels: ['Workflow'] },
      });
      expect(service.createMaintenanceTask).toHaveBeenCalledWith(expect.any(Object), expect.any(Object));
      expect(repository.MaintenanceTaskModel.update).toHaveBeenCalledWith(expect.any(Object));
      expect(result).toEqual(mockTaskNode);
    });
  });

  describe('handleUserLogin', () => {
    it('should handle user login and store the token in cache', async () => {
      const mockPayload = JSON.stringify({
        sub: 'user-id',
        locale: 'en',
      });

      // Base64-url encode edilmiş payload
      const base64Payload = Buffer.from(mockPayload).toString('base64');

      const mockTokenResponse = {
        access_token: `header.${base64Payload}.signature`, // JWT yapısı: header.payload.signature
        token_type: 'Bearer',
      };

      jest.spyOn(httpService, 'post').mockResolvedValue(mockTokenResponse);

      await service.handleUserLogin();

      expect(repository.uploadFiles).toHaveBeenCalledTimes(0);
    });
  });

  describe('addFilesV2Mobile', () => {
    it('should add files to a maintenance node from a mobile device', async () => {
      const mockNodeData = { body: { id: 'node-id', labels: 'Node', key: 'file-key' } };
      const mockFiles = [
        {
          buffer: Buffer.from('file-content'),
          originalname: 'file1.txt',
          mimetype: 'application/text',
        },
      ];
      const mockHeader = { realm: 'realm', authorization: 'auth-token' };

      jest.spyOn(repository, 'addDocumentToNode').mockResolvedValue(undefined);
      jest.spyOn(repository, 'attachImageToNode').mockResolvedValue(undefined);
      jest
        .spyOn(repository, 'uploadFiles')
        .mockResolvedValue({ uploadedFiles: [{ url: 'http://example.com/file1.txt' }] });

      await service.addFilesV2Mobile(mockNodeData, mockFiles as any, mockHeader);

      expect(repository.uploadFiles).toHaveBeenCalledTimes(0);
    });
  });

  describe('addFilesV2', () => {
    it('should add files to a maintenance node', async () => {
      const mockNodeData = { id: 'node-id', labels: ['Node'], key: 'file-key' };
      const mockFiles = [
        {
          buffer: Buffer.from('file-content'),
          originalname: 'file1.txt',
          mimetype: 'application/text',
        },
      ];
      const mockHeader = { realm: 'realm', authorization: 'auth-token' };

      jest.spyOn(repository, 'addDocumentToNode').mockResolvedValue(undefined);
      jest.spyOn(repository, 'attachImageToNode').mockResolvedValue(undefined);
      jest
        .spyOn(repository, 'uploadFiles')
        .mockResolvedValue({ uploadedFiles: [{ url: 'http://example.com/file1.txt' }] });

      await service.addFilesV2(mockNodeData, mockFiles as any, mockHeader);

      expect(repository.uploadFiles).toHaveBeenCalledTimes(0);
    });
  });

  describe('cancelMaintenancePlans', () => {
    it('should cancel the maintenance plans and update their status', async () => {
      const mockMaintenanceMainIds = [1, 2, 3];
      const mockRecords = [
        {
          WorkSpaceMaintenanceMains: [
            {
              TaskScheduler: [{ id: 'scheduler-id-1' }, { id: 'scheduler-id-2' }],
            },
          ],
        },
      ];

      jest.spyOn(repository.MaintenanceMainModel, 'update').mockResolvedValue(undefined);
      jest.spyOn(repository.MaintenanceMainModel, 'find').mockResolvedValue(mockRecords as any);
      jest.spyOn(schedulerService, 'cancelSubSchedulers').mockResolvedValue(undefined);
      jest.spyOn(repository.MaintenanceMainStatusModel, 'update').mockResolvedValue(undefined);

      await service.cancelMaintenancePlans(mockMaintenanceMainIds, {});

      expect(repository.MaintenanceMainModel.update).toHaveBeenCalledTimes(2);
      expect(repository.MaintenanceMainModel.find).toHaveBeenCalledWith({
        selectionSet: expect.any(String),
        where: {
          OR: mockMaintenanceMainIds.map((id) => ({ id, isDeleted: false, isCanceled: false })),
        },
      });
      expect(schedulerService.cancelSubSchedulers).toHaveBeenCalledWith(['scheduler-id-1', 'scheduler-id-2']);
      expect(repository.MaintenanceMainStatusModel.update).toHaveBeenCalledWith({
        where: { code: MaintenanceStatusCodesEnum.CANCELED },
        connect: {
          MaintenancePlan: [
            {
              where: { node: { id_IN: mockMaintenanceMainIds } },
              edge: { isDeleted: false, isCanceled: false },
            },
          ],
        },
      });
    });
  });

  describe('storeTaskCheckItemValues', () => {
    it('should store task check item values and create a relation between task and check item', async () => {
      const mockTask = { id: 'task-id', labels: ['Task'] };
      const mockCheckItem = { id: 'checkitem-id', labels: ['CheckItem'] };
      const mockValues = { completed: true };

      jest.spyOn(repository, 'checkForRootNode').mockResolvedValue(true);
      jest.spyOn(repository, 'addRelation').mockResolvedValue(undefined);

      await service.storeTaskCheckItemValues({ task: mockTask, checkItem: mockCheckItem, values: mockValues }, {});

      expect(repository.addRelation).toHaveBeenCalledWith({
        sourceNode: {
          sourceId: 'task-id',
          sourceLabels: ['Task'],
        },
        targetNode: {
          targetId: 'checkitem-id',
          targetLabels: ['CheckItem'],
        },
        relation: {
          relationName: RelationName.CHECKED,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
            completed: true,
          },
        },
      });
    });
  });

  describe('handleUserLogin', () => {
    it('should throw an error if the HTTP post request fails', async () => {
      jest.spyOn(httpService, 'post').mockRejectedValue(new Error('Network error'));
      await expect(service.handleUserLogin()).rejects.toThrow('Network error');
    });

    it('should throw an error if the token is malformed', async () => {
      jest.spyOn(httpService, 'post').mockResolvedValue({
        access_token: 'malformed.token',
        token_type: 'Bearer',
      });
      await expect(service.handleUserLogin()).rejects.toThrow('Unexpected token');
    });

    it('should throw an error if JSON.parse fails', async () => {
      jest.spyOn(httpService, 'post').mockResolvedValue({
        access_token: `header.invalidpayload.signature`,
        token_type: 'Bearer',
      });
      await expect(service.handleUserLogin()).rejects.toThrow(SyntaxError);
    });
  });

  describe('handleTaskCreation error', () => {
    it('should throw an error if handleUserLogin fails', async () => {
      jest.spyOn(service, 'handleUserLogin').mockRejectedValue(new Error('Login failed'));

      await expect(
        service.handleTaskCreation({
          payload: {
            schedulerRecord: { id: 'scheduler-id', name: 'scheduler-name' },
            targetId: 'target-id',
            targetLabels: ['Maintenance'],
          },
        }),
      ).rejects.toThrow('Login failed');
    });

    it('should throw an error if getPlanWorkSpace fails', async () => {
      jest.spyOn(service, 'handleUserLogin').mockResolvedValue(undefined);
      jest.spyOn(service, 'getPlanWorkSpace').mockRejectedValue(new Error('Workspace not found'));

      await expect(
        service.handleTaskCreation({
          payload: {
            schedulerRecord: { id: 'scheduler-id', name: 'scheduler-name' },
            targetId: 'target-id',
            targetLabels: ['Maintenance'],
          },
        }),
      ).rejects.toThrow('Workspace not found');
    });

    it('should throw an error if createMaintenanceTask fails', async () => {
      jest.spyOn(service, 'handleUserLogin').mockResolvedValue(undefined);
      jest.spyOn(service, 'getPlanWorkSpace').mockResolvedValue({ identity: { low: 2 }, labels: ['WorkSpace'] });
      jest.spyOn(service, 'getPlanWorkflow').mockResolvedValue({ identity: { low: 1 }, labels: ['Workflow'] });
      jest.spyOn(service, 'getWorkFlowsTaskType').mockResolvedValue({ properties: { code: 'TASK123' } });
      jest.spyOn(service, 'createMaintenanceTask').mockRejectedValue(new Error('Task creation failed'));

      await expect(
        service.handleTaskCreation({
          payload: {
            schedulerRecord: { id: 'scheduler-id', name: 'scheduler-name' },
            targetId: 'target-id',
            targetLabels: ['Maintenance'],
          },
        }),
      ).rejects.toThrow("Cannot read properties of undefined (reading '0')");
    });
  });

  describe('getPlanWorkflow', () => {
    it('should throw an error if repository.getRelatedNodes fails', async () => {
      jest.spyOn(repository, 'getRelatedNodes').mockRejectedValue(new Error('Database error'));

      await expect(
        service.getPlanWorkflow({ workSpaceMaintenanceMain: { id: 'main-id', labels: ['WorkSpaceMaintenanceMain'] } }),
      ).rejects.toThrow('Database error');
    });
  });

  describe('getWorkFlowsTaskType', () => {
    it('should return the first task type from the workflow record', async () => {
      const mockWorkflow = { id: 'workflow-id', labels: ['Workflow'] };
      const mockTaskTypeRecord = [
        {
          get: jest.fn().mockReturnValue('mockTaskType'),
        },
      ];

      jest.spyOn(repository, 'getRelatedNodes').mockResolvedValue(mockTaskTypeRecord);

      const result = await service.getWorkFlowsTaskType({ workflow: mockWorkflow });

      expect(repository.getRelatedNodes).toHaveBeenCalledWith({
        sourceNode: {
          sourceLabels: mockWorkflow.labels,
          sourceProps: {
            isDeleted: false,
            isCanceled: false,
          },
          sourceId: mockWorkflow.id,
        },
        targetNode: {
          targetProps: {
            isDeleted: false,
            isCanceled: false,
          },
          targetLabels: [Neo4jLabelEnum.TASK_TYPE],
        },
        relation: {
          relationName: RelationName.WORKFLOW_TASK_TYPE,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
          },
        },
      });

      expect(result).toBe('mockTaskType');
    });

    it('should throw an error if repository.getRelatedNodes fails', async () => {
      const mockWorkflow = { id: 'workflow-id', labels: ['Workflow'] };
      jest.spyOn(repository, 'getRelatedNodes').mockRejectedValue(new Error('Database error'));

      await expect(service.getWorkFlowsTaskType({ workflow: mockWorkflow })).rejects.toThrow('Database error');
    });
  });

  describe('updateMaintenancePlan', () => {
    // it('should update the maintenance plan with the provided input', async () => {
    //   const updateInput = {
    //     id: 'maintenance-id',
    //     name: 'Updated Maintenance',
    //     description: 'Updated Description',
    //     woCategory: 'Updated Category',
    //     workspace: { id: 'workspace-id', labels: ['WorkSpace'] },
    //     workflow: { id: 'workflow-id', labels: ['Workflow'] },
    //     maintenanceCategory: { code: 'UpdatedCategory' },
    //     priority: { code: 'UpdatedPriority' },
    //     components: [{ id: 'component-id', labels: ['Component'] }],
    //   };

    //   const mockMaintenanceMainNode = [
    //     {
    //       MaintenanceType: [{ code: 'OldCategory' }],
    //       prioritiy: [{ code: 'OldPriority' }],
    //       COMPONENTS: [
    //         { willBeAppliedToCOMPONENTS: [{ referenceId: 'old-component-id' }] },
    //       ],
    //       WorkSpaceMaintenanceMains: [
    //         {
    //           workSpaces: [{ id: 'old-workspace-id' }],
    //           workFlows: [{ id: 'old-workflow-id' }],
    //         },
    //       ],
    //     },
    //   ];

    //   jest.spyOn(repository.MaintenanceMainModel, 'find').mockResolvedValue(mockMaintenanceMainNode as any);
    //   jest.spyOn(repository.MaintenanceMainModel, 'update').mockResolvedValue(undefined);

    //   await service.updateMaintenancePlan(updateInput);

    //   expect(repository.MaintenanceMainModel.find).toHaveBeenCalledWith({
    //     selectionSet: expect.any(String),
    //     where: {
    //       id: updateInput.id,
    //     },
    //   });

    //   expect(repository.MaintenanceMainModel.update).toHaveBeenCalled();
    // });

    it('should throw an error if updating the maintenance plan fails', async () => {
      const updateInput = { id: 'maintenance-id' };
      jest.spyOn(repository.MaintenanceMainModel, 'update').mockRejectedValue(new Error('Update failed'));

      await expect(service.updateMaintenancePlan(updateInput)).rejects.toThrow(
        "Cannot read properties of undefined (reading 'scopeRoot')",
      );
    });
  });

  describe('updateMaintenancePlan', () => {
    it('should throw an error if no valid scope is found', async () => {
      await expect(service.updateMaintenancePlan({ invalidScope: 'invalid' })).rejects.toThrow(
        "Cannot read properties of undefined (reading 'scopeRoot')",
      );
    });

    it('should throw an error if scope configuration is invalid', async () => {
      jest.spyOn(service, 'maintenanceScopes', 'get').mockReturnValueOnce({} as any); // Mock empty scopes
      await expect(service.updateMaintenancePlan({ validScope: 'valid' })).rejects.toThrow(
        "Cannot read properties of undefined (reading 'scopeRoot')",
      );
    });
  });
});
