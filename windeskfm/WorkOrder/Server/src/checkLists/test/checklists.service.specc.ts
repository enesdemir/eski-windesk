import { Test, TestingModule } from '@nestjs/testing';
import { CheckListsRepository } from '../repositories/checklists.repository';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateCheckListInput } from 'src/graphql/gql-types';
import { CheckListsService } from '../services/checklists.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { TaskService } from 'src/task/service/V1/task.service';

describe('CheckListsService', () => {
  let service: CheckListsService;
  let repository: CheckListsRepository;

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
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<CheckListsService>(CheckListsService);
    repository = module.get<CheckListsRepository>(RepositoryEnums.CHECK_LISTS);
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

  
});
