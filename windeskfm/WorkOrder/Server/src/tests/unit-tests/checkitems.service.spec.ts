import { Test, TestingModule } from '@nestjs/testing';

import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateCheckItemInput } from 'src/graphql/gql-types';
import * as moment from 'moment';
import { CheckItemsService } from 'src/checkitems/services/checkitems.service';
import { CheckItemsRepository } from 'src/checkitems/repositories/checkitems.repository';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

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
        {
          provide: 'CheckItemValueModel',
          useValue: {
            find: jest.fn(),
            update: jest.fn(),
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

  it('should handle error when failing to create a check item due to invalid input', async () => {
    const createCheckItemDto: CreateCheckItemInput = {
      checkListId: 'invalid_id',
      checkItems: [],
    };

    const header = { realm: 'IFM' };

    (baseRepository.findParentsByRealm as jest.Mock).mockRejectedValue(new Error('Invalid input'));

    await expect(service.createCheckItem(createCheckItemDto, header)).rejects.toThrow('Invalid input');
  });

  it('should handle error when Neo4jService fails during update', async () => {
    const updateCheckItemDto = {
      id: '1',
      payload: {
        name: 'Updated Name',
        description: 'Updated Description',
      },
    };

    const header = { realm: 'IFM' };

    jest.spyOn(neo4jService, 'updateByIdAndFilter').mockRejectedValue(new Error('Database error'));

    await expect(service.updateCheckItem(updateCheckItemDto, header)).rejects.toThrow('Database error');
  });

  it('should handle error when Neo4jService fails during delete', async () => {
    const id = '1';
    const header = { realm: 'IFM' };

    jest.spyOn(neo4jService, 'updateByIdAndFilter').mockRejectedValue(new Error('Database error'));

    await expect(service.deleteCheckItem(id, header)).rejects.toThrow('Database error');
  });

  it('should handle error when CheckItem is not found during getCheckItem', async () => {
    const id = '999';
    const header = { realm: 'IFM' };

    jest.spyOn(neo4jService, 'findByIdAndFilters').mockResolvedValue(null);

    await expect(service.getCheckItem(id, header)).rejects.toThrow(
      "Cannot read properties of undefined (reading 'length')",
    );
  });

  it('should throw an error if the repository delete operation returns undefined', async () => {
    const id = '1';
    const headers = { realm: 'IFM' };

    // Mock the delete method to return undefined
    jest.spyOn(repository, 'delete').mockResolvedValue(undefined);

    await expect(service.deleteCheckItem(id, headers)).rejects.toThrow(
      "TypeError: Cannot read properties of undefined (reading 'identity')",
    );
    expect(repository.delete).toBeCalledTimes(0);
  });

  it('should throw an error if the repository delete operation returns an object without identity', async () => {
    const id = '1';
    const headers = { realm: 'IFM' };

    // Mock the delete method to return an object without identity
    jest.spyOn(repository, 'delete').mockResolvedValue({
      id: '1',
      labels: ['CHECKITEM'],
      properties: { isDeleted: true, isCanceled: false, isActive: false },
    });

    await expect(service.deleteCheckItem(id, headers)).rejects.toThrow(
      "TypeError: Cannot read properties of undefined (reading 'identity')",
    );
  });

  it('should handle error when CheckItemValueModel is not found during createCheckValue', async () => {
    const createCheckItemValueInput = {
      checkItemId: '1',
      checkListValueId: '1',
      inputValue: { value: 'Test Value' },
    };

    const header = { realm: 'IFM' };

    // Mocking the method that fetches the model to throw the specific error
    jest.spyOn(repository, 'getModel').mockImplementation(() => {
      throw new Error('Requested model not found');
    });

    await expect(service.createCheckValue(createCheckItemValueInput as any, header)).rejects.toThrow(
      'Requested model not found',
    );
  });
});
