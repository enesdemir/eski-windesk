import { Test, TestingModule } from '@nestjs/testing';
import { CheckItemsService } from '../services/checkitems.service';
import { CheckItemsRepository } from '../repositories/checkitems.repository';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateCheckItemInput } from 'src/graphql/gql-types';
import * as moment from 'moment';

describe('CheckItemsService', () => {
  let service: CheckItemsService;
  let repository: CheckItemsRepository;
  let baseRepository: BaseRepository;
  let neo4jService: Neo4jService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckItemsService,
        CheckItemsRepository,
        {
          provide: RepositoryEnums.CHECK_ITEMS,
          useClass: CheckItemsRepository,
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
          provide: BaseRepository,
          useValue: {
            findParentsByRealm: jest.fn(),
            getNode: jest.fn(),
            createNode: jest.fn(),
            addRelationV2: jest.fn(),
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

    service = module.get<CheckItemsService>(CheckItemsService);
    repository = module.get<CheckItemsRepository>(CheckItemsRepository);
    baseRepository = module.get<BaseRepository>(BaseRepository);
    neo4jService = module.get<Neo4jService>(Neo4jService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a check item', async () => {
    const createCheckItemDto: CreateCheckItemInput = {
      checkListId: '1',
      checkItems: [
        {
          description: 'Test Description',
          name: 'Test Name',
        },
      ],
    };

    const header = { realm: 'IFM' };

    const mockCheckList = {
      get: jest.fn().mockReturnValue({ identity: { low: 2 }, labels: ['CHECKLIST'] }),
    };

    const mockCheckItemsNode = [{ get: jest.fn().mockReturnValue({ identity: { low: 1 } }) }];

    (baseRepository.findParentsByRealm as jest.Mock).mockResolvedValue(mockCheckList);
    (baseRepository.getNode as jest.Mock).mockResolvedValue(mockCheckItemsNode);
    (baseRepository.createNode as jest.Mock).mockResolvedValue({
      identity: { low: 3 },
      labels: ['CHECKITEM'],
      properties: {
        description: 'Test Description',
        name: 'Test Name',
      },
    });
    (baseRepository.addRelationV2 as jest.Mock).mockResolvedValue(null);

    const result = await service.createCheckItem(createCheckItemDto, header);

    expect(result).toStrictEqual({ identity: { low: 2 }, labels: ['CHECKLIST'] });
    expect(baseRepository.findParentsByRealm).toHaveBeenCalledWith(expect.any(Function), expect.any(Object));
    expect(baseRepository.getNode).toHaveBeenCalledWith(expect.any(Object));
    expect(baseRepository.createNode).toHaveBeenCalledWith(expect.any(Object));
  });

  it('should throw an error if check list not found', async () => {
    const createCheckItemDto: CreateCheckItemInput = {
      checkListId: '1',
      checkItems: [
        {
          description: 'Test Description',
          name: 'Test Name',
        },
      ],
    };

    const header = { realm: 'IFM' };

    (baseRepository.findParentsByRealm as jest.Mock).mockRejectedValue(new Error('Check list not found'));

    await expect(service.createCheckItem(createCheckItemDto, header)).rejects.toThrow('Check list not found');
  });

  it('should delete a check item', async () => {
    const id = '1';
    const header = { realm: 'IFM' };

    const mockUpdatedItemNode = {
      identity: { low: 1 },
      labels: ['CHECKITEM'],
      properties: {
        isDeleted: true,
        isCanceled: false,
        isActive: false,
        updatedAt: moment().toISOString(true),
      },
    };

    jest.spyOn(neo4jService, 'updateByIdAndFilter').mockResolvedValue(mockUpdatedItemNode);
    jest.spyOn(repository, 'delete').mockImplementation(async () => mockUpdatedItemNode as any);

    const result = await service.deleteCheckItem(id, header);
    expect(result).toStrictEqual({
      id: 1,
      labels: ['CHECKITEM'],
      properties: {
        isDeleted: true,
        isCanceled: false,
        isActive: false,
        updatedAt: mockUpdatedItemNode.properties.updatedAt,
      },
    });
  });

  it('should throw an error if check item not found during delete', async () => {
    const id = '1';
    const header = { realm: 'IFM' };

    (baseRepository.findParentsByRealm as jest.Mock).mockRejectedValue(new Error('Check item not found'));

    await expect(service.deleteCheckItem(id, header)).rejects.toThrow('Check item not found');
  });

  it('should get a check item', async () => {
    const id = '2';
    const header = { realm: 'IFM' };

    const mockCheckItemsMainNode = [
      {
        identity: { low: 1, high: 0 },
        labels: ['CHECKITEMS'],
        properties: {
          realm: 'IFM',
          isDeleted: false,
          isCanceled: false,
        },
        keys: [],
        length: 0,
        _fields: [],
        _fieldLookup: {},
      },
    ];

    const mockCheckItem = {
      identity: { low: 2, high: 0 },
      labels: ['CHECKITEM'],
      properties: {
        description: 'Test Description',
        name: 'Test Name',
      },
    };

    jest.spyOn(repository, 'find').mockResolvedValue(mockCheckItem);
    jest.spyOn(neo4jService, 'findByLabelAndFilters').mockResolvedValue(mockCheckItemsMainNode as any);
    jest.spyOn(neo4jService, 'findByIdAndFilters').mockResolvedValue(mockCheckItem);

    const result = await service.getCheckItem(id, header);
    expect(result).toStrictEqual(mockCheckItem);
    // expect(repository.find).toHaveBeenCalledWith(id, header);
  });

  it('should update a check item', async () => {
    const updateCheckItemDto = {
      id: '1',
      payload: {
        name: 'Updated Name',
        description: 'Updated Description',
      },
    };

    const mockUpdatedItemNode = {
      identity: { low: 1 },
      labels: ['CHECKITEM'],
      properties: {
        name: 'Updated Name',
        description: 'Updated Description',
        updatedAt: moment().toISOString(true),
      },
    };

    const header = { realm: 'IFM' };

    jest.spyOn(neo4jService, 'updateByIdAndFilter').mockResolvedValue(mockUpdatedItemNode);
    jest.spyOn(repository, 'update').mockResolvedValue(mockUpdatedItemNode as any);

    const result = await service.updateCheckItem(updateCheckItemDto, header);

    expect(result).toStrictEqual({
      id: 1,
      labels: ['CHECKITEM'],
      properties: {
        name: 'Updated Name',
        description: 'Updated Description',
        updatedAt: mockUpdatedItemNode.properties.updatedAt,
      },
    });
  });
});
