import { Test, TestingModule } from '@nestjs/testing';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { DmnInterface } from 'src/common/interface/dmn.interface';

import { HttpException } from '@nestjs/common';
import { DmnService } from '../dmn.service';
import { DecisionModelNotation } from '../entities/dmn.entity';
import { CreateDmnDto } from '../dto/create-dmn.dto';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Record } from 'neo4j-driver';
import { RelationName } from 'src/common/const/relation.name.enum';

describe('DmnService', () => {
  let service: DmnService;
  let repository: DmnInterface<DecisionModelNotation>;
  let neo4jService: Neo4jService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DmnService,
        {
          provide: RepositoryEnums.DMN,
          useValue: {
            create: jest.fn(),
            createGenericDmn: jest.fn(),
            createMobileDmn: jest.fn(),
            findAll: jest.fn(),
            findAllWithPagination: jest.fn(),
            findById: jest.fn(),
            findOneByName: jest.fn(),
            remove: jest.fn(),
            update: jest.fn(),
            createGenericDmnV2: jest.fn(),
            createGenericDmnForWorkFlow: jest.fn(),
            createGenericDmnForSLA: jest.fn(),
          },
        },

        {
          provide: Neo4jService,
          useValue: {
            findChildrensByLabelsAndFilters: jest.fn(),
            createNode: jest.fn(),
            findByLabelAndFilters: jest.fn(),
            addRelations: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DmnService>(DmnService);
    repository = module.get<DmnInterface<DecisionModelNotation>>(RepositoryEnums.DMN);
    neo4jService = module.get<Neo4jService>(Neo4jService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should call repository create method with correct parameters', async () => {
      const createDmnDto: CreateDmnDto = { name: 'testDMN' };
      const header = { realm: 'testRealm' };

      await service.create(createDmnDto, header);

      expect(repository.create).toHaveBeenCalledWith(createDmnDto, header);
    });
  });

  describe('createGenericDmn', () => {
    it('should call repository createGenericDmn method', async () => {
      const header = { realm: 'testRealm' };

      await service.createGenericDmn(header);

      expect(repository.createGenericDmn).toHaveBeenCalledWith(header);
    });
  });

  describe('createMobileDmn', () => {
    it('should call repository createMobileDmn method', async () => {
      const header = { realm: 'testRealm' };

      await service.createMobileDmn(header);

      expect(repository.createMobileDmn).toHaveBeenCalledWith(header);
    });
  });

  describe('findAll', () => {
    it('should call the repository findAll method and return its result', async () => {
      const header = { realm: 'testRealm' };
      const mockResult = [
        {
          id: 1,
          labels: ['DecisionModelNotation'],
          name: 'DMN_WO_Generic',
          dmnId: '123',
          dmnValue: '<dmnValue>',
        },
      ];

      jest.spyOn(repository, 'findAll').mockResolvedValue(mockResult);

      const result = await service.findAll(header);

      expect(repository.findAll).toHaveBeenCalledWith(header);
      expect(result).toEqual(mockResult);
    });
  });

  describe('findAllWithPagination', () => {
    it('should call repository findAllWithPagination method with correct parameters', async () => {
      const header = { realm: 'testRealm' };
      const neo4jQuery = { page: 1, limit: 10 };

      await service.findAllWithPagination(neo4jQuery, header);

      expect(repository.findAllWithPagination).toHaveBeenCalledWith(neo4jQuery, header);
    });
  });

  describe('findById', () => {
    it('should call repository findById method with correct parameters', async () => {
      const header = { realm: 'testRealm' };
      const dmnId = '123';
      const mockResult = [
        {
          id: 1,
          labels: ['DecisionModelNotation'],
          name: 'DMN_WO_Generic',
          dmnId: '123',
          dmnValue: '<dmnValue>',
        },
      ];

      jest.spyOn(repository, 'findById').mockResolvedValue(mockResult);

      const result = await service.findById(dmnId, header);

      expect(repository.findById).toHaveBeenCalledWith(dmnId, header);
      expect(result).toEqual(mockResult);
    });
  });

  describe('findOneByName', () => {
    it('should call repository findOneByName method with correct parameters', async () => {
      const header = { realm: 'testRealm' };
      const name = 'testName';

      await service.findOneByName(name, header);

      expect(repository.findOneByName).toHaveBeenCalledWith(name, header);
    });
  });

  describe('remove', () => {
    it('should call repository remove method with correct parameters', async () => {
      const header = { realm: 'testRealm' };
      const id = '123';

      await service.remove(id, header);

      expect(repository.remove).toHaveBeenCalledWith(id, header);
    });
  });

  describe('update', () => {
    it('should call repository update method with correct parameters', async () => {
      const header = { realm: 'testRealm' };
      const id = '123';
      const updateDmnDto = { name: 'updatedName', dmnValue: '<dmnValue>' };

      await service.update(id, updateDmnDto, header);

      expect(repository.update).toHaveBeenCalledWith(id, updateDmnDto, header);
    });
  });

  describe('createGenericDmnV2', () => {
    it('should call repository createGenericDmnV2 method with correct parameters', async () => {
      const header = { realm: 'testRealm' };

      await service.createGenericDmnV2(header);

      expect(repository.createGenericDmnV2).toHaveBeenCalledWith(header);
    });
  });

  describe('createGenericDmnForWorkFlow', () => {
    it('should call repository createGenericDmnForWorkFlow method with correct parameters', async () => {
      const header = { realm: 'testRealm' };

      await service.createGenericDmnForWorkFlow(header);

      expect(repository.createGenericDmnForWorkFlow).toHaveBeenCalledWith(header);
    });
  });

  describe('createGenericDmnForSLA', () => {
    it('should call repository createGenericDmnForSLA method with correct parameters', async () => {
      const header = { realm: 'testRealm' };

      await service.createGenericDmnForSLA(header);

      expect(repository.createGenericDmnForSLA).toHaveBeenCalledWith(header);
    });
  });
});
