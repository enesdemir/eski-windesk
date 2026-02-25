import { Test, TestingModule } from '@nestjs/testing';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ResourcesService } from '../services/resources.service';
import { ResourcesRepository } from '../repositories/resources.repository';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

describe('ResourcesService', () => {
  let service: ResourcesService;
  let repository: ResourcesRepository;
  let configService: ConfigService;
  let httpService: HttpRequestHandler;
  let neo4jService: Neo4jService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourcesService,
        {
          provide: RepositoryEnums.RESOURCES,
          useClass: ResourcesRepository,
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
          provide: SearchStringRepository,
          useValue: {},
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
          provide: NestKafkaService,
          useValue: {
            producerSendMessage: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ResourcesService>(ResourcesService);
    repository = module.get<ResourcesRepository>(RepositoryEnums.RESOURCES);
    configService = module.get<ConfigService>(ConfigService);
    httpService = module.get<HttpRequestHandler>(HttpRequestHandler);
    neo4jService = module.get<Neo4jService>(Neo4jService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getStructureResource', () => {
    it('should return structure resources', async () => {
      const getStructureResourcesDto = {
        resourceOwnerId: '1',
        resourcesOwner: 'WorkSpace',
        structureType: 'FacilityStructure',
      };
      const neo4jQuery = { page: 1, limit: 10 };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };

      const expectedResponse = {
        identity: {
          low: 1,
          high: 0,
        },
        labels: ['Resources'],
        properties: {
          canDisplay: true,
          isCanceled: false,
          isDeleted: false,
          name: 'Resources',
          canDelete: false,
          isActive: true,
          key: '45678890',
        },
        elementId: '1',
        totalCount: 2,
        nodeResources: [
          {
            id: 929,
            labels: ['Floor'],
            properties: {
              elevation: '0',
              canDisplay: true,
              code: '',
              description: 'ANA KAT',
              nodeType: 'Floor',
              isActive: true,
              externalSystem: '',
              createdAt: '2024-03-11 11:38:58',
              externalObject: '',
              isDeleted: false,
              name: 'ANA KAT',
              externalIdentifier: '',
              canDelete: true,
              tag: [],
              key: '47ea-a3d2-9a6ea43157d6',
              height: 0,
              Block: 'Kiralanabilir Alan',
              Building: 'test5 Building',
              Root: 'IFM',
              category: 'FacilityFloorType2',
              createdBy: '421b-aa5e-56f4ef2d809e',
            },
            realNodeId: '118',
          },
          {
            id: 926,
            labels: ['Floor'],
            properties: {
              elevation: '0',
              canDisplay: true,
              code: '',
              description: 'ANA KAT',
              nodeType: 'Floor',
              isActive: true,
              externalSystem: '',
              createdAt: '2024-03-11 11:38:58',
              externalObject: '',
              isDeleted: false,
              name: 'ANA KAT',
              externalIdentifier: '',
              canDelete: true,
              tag: [],
              key: '422c-aa78-00b56e584611',
              height: 0,
              Block: 'İFM Şantiye Ofisi',
              Building: 'test5 Building',
              Root: 'IFM',
              category: 'FacilityFloorType2',
              createdBy: '421b-aa5e-56f4ef2d809e',
            },
            realNodeId: '119',
          },
        ],
      };

      jest.spyOn(repository, 'getStructureResource').mockResolvedValue(expectedResponse);

      const result = await service.getStructureResource(getStructureResourcesDto, neo4jQuery, header);
      expect(result).toEqual(expectedResponse);
      expect(repository.getStructureResource).toHaveBeenCalledWith(getStructureResourcesDto, neo4jQuery, header);
    });
  });
  describe('getAssetResource', () => {
    it('should return asset resources', async () => {
      const getTypeResourcesDto = { resourceOwnerId: '1', resourcesOwner: 'WorkSpace', assetType: 'Type' };
      const neo4jQuery = { page: 1, limit: 10 };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };

      const expectedResponse = {
        identity: {
          low: 1,
          high: 0,
        },
        labels: ['Resources'],
        properties: {
          canDisplay: true,
          isCanceled: false,
          isDeleted: false,
          name: 'Resources',
          canDelete: false,
          isActive: true,
          key: '123123',
        },
        elementId: '1',
        totalCount: 3,
        nodeResources: [
          {
            identity: {
              low: 10817,
              high: 0,
            },
            labels: ['Type'],
            properties: {
              nominalLength: 'n/a',
              modelReference: 'n/a',
              color: 'n/a',
              documents: [],
              expectedLife: 'n/a',
              description: 'n/a',
              replacementCost: 'n/a',
              className: 'Type',
              sustainabilityPerformance: 'n/a',
              accessibilityPerformance: 'n/a',
              isActive: true,
              features: 'n/a',
              createdAt: '2024-03-11 11:38:58',
              nominalWidth: 'n/a',
              isDeleted: false,
              warrantyDescription: 'n/a',
              externalIdentifier: 'n/a',
              finish: 'n/a',
              warrantyDurationLabor: 0,
              canDelete: true,
              id: {
                low: 10817,
                high: 0,
              },
              key: 'c7-9f7d-f9c1ddb63443',
              warrantyDurationParts: 0,
              images: [],
              shape: 'n/a',
              superSet: 'Component',
              nominalHeight: 'n/a',
              modelNo: 'BEKO-31826',
              externalSystem: '0',
              externalObject: 'n/a',
              size: 'n/a',
              material: 'n/a',
              codePerformance: 'n/a',
              grade: 'n/a',
              name: 'BEKO-31826',
              constituents: 'n/a',
              manufacturer: '915',
              createdBy: '915',
              warrantyGuarantorLabor: '915',
              warrantyGuarantorParts: '915',
              warrantyDurationUnit: 'DurationUnit3',
              durationUnit: 'DurationUnit3',
              category: '23-98-00-00-00-00-00-00',
              assetType: 'AssetType1',
              typeCategory: '10-02-02-01-00',
              brandModel: '120-001-010',
              measurementUnit: 'ADT',
            },
            elementId: '10817',
            realNodeId: '4769',
          },
          {
            identity: {
              low: 10832,
              high: 0,
            },
            labels: ['Type'],
            properties: {
              nominalLength: 'n/a',
              color: 'n/a',
              modelReference: 'n/a',
              expectedLife: 'n/a',
              documents: [],
              replacementCost: 'n/a',
              description: 'n/a',
              className: 'Type',
              sustainabilityPerformance: 'n/a',
              accessibilityPerformance: 'n/a',
              isActive: true,
              features: 'n/a',
              createdAt: '2024-03-11 11:38:58',
              nominalWidth: 'n/a',
              isDeleted: false,
              warrantyDescription: 'n/a',
              externalIdentifier: 'n/a',
              warrantyDurationLabor: 0,
              finish: 'n/a',
              canDelete: true,
              id: {
                low: 10832,
                high: 0,
              },
              key: '4083-96ab-3ec6cbe7f770',
              warrantyDurationParts: 0,
              images: [],
              superSet: 'Component',
              shape: 'n/a',
              nominalHeight: 'n/a',
              modelNo: 'ARÇELİK-NeoInverter',
              externalSystem: '0',
              externalObject: 'n/a',
              size: 'n/a',
              material: 'n/a',
              codePerformance: 'n/a',
              grade: 'n/a',
              name: 'ARÇELİK-NeoInverter',
              constituents: 'n/a',
              manufacturer: '915',
              createdBy: '915',
              warrantyGuarantorLabor: '915',
              warrantyGuarantorParts: '915',
              warrantyDurationUnit: 'DurationUnit3',
              durationUnit: 'DurationUnit3',
              category: '23-98-00-00-00-00-00-00',
              assetType: 'AssetType1',
              typeCategory: '10-02-02-01-00',
              brandModel: '120-001-010',
              measurementUnit: 'ADT',
            },
            elementId: '10832',
            realNodeId: '4768',
          },
          {
            identity: {
              low: 10837,
              high: 0,
            },
            labels: ['Type'],
            properties: {
              nominalLength: 'n/a',
              modelReference: 'n/a',
              color: 'n/a',
              expectedLife: 'n/a',
              documents: [],
              description: 'n/a',
              replacementCost: 'n/a',
              className: 'Type',
              sustainabilityPerformance: 'n/a',
              accessibilityPerformance: 'n/a',
              isActive: true,
              features: 'n/a',
              createdAt: '2024-03-11 11:38:58',
              nominalWidth: 'n/a',
              isDeleted: false,
              warrantyDescription: 'n/a',
              externalIdentifier: 'n/a',
              warrantyDurationLabor: 0,
              finish: 'n/a',
              canDelete: true,
              id: {
                low: 10837,
                high: 0,
              },
              key: 'd8-4717a8c90655',
              images: [],
              warrantyDurationParts: 0,
              shape: 'n/a',
              superSet: 'Component',
              nominalHeight: 'n/a',
              modelNo: 'ARÇELİK-12206',
              externalSystem: '0',
              externalObject: 'n/a',
              size: 'n/a',
              material: 'n/a',
              codePerformance: 'n/a',
              grade: 'n/a',
              name: 'ARÇELİK-12206',
              constituents: 'n/a',
              createdBy: '915',
              manufacturer: '915',
              warrantyGuarantorParts: '915',
              warrantyGuarantorLabor: '915',
              warrantyDurationUnit: 'DurationUnit3',
              durationUnit: 'DurationUnit3',
              category: '23-98-00-00-00-00-00-00',
              assetType: 'AssetType1',
              typeCategory: '10-02-02-01-00',
              brandModel: '120-001-010',
              measurementUnit: 'ADT',
            },
            elementId: '10837',
            realNodeId: '4767',
          },
        ],
      };

      jest.spyOn(repository, 'getAssetResource').mockResolvedValue(expectedResponse);

      const result = await service.getAssetResource(getTypeResourcesDto, neo4jQuery, header);
      expect(result).toEqual(expectedResponse);
      expect(repository.getAssetResource).toHaveBeenCalledWith(getTypeResourcesDto, neo4jQuery, header);
    });
  });

  describe('getAssetResource System', () => {
    it('should return asset resources System', async () => {
      const getTypeResourcesDto = { resourceOwnerId: '1', resourcesOwner: 'WorkSpace', assetType: 'System' };
      const neo4jQuery = { page: 1, limit: 10 };
      const header = { realm: 'test', language: 'en', authorization: 'Bearer token' };

      const expectedResponse = {
        identity: {
          low: 1,
          high: 0,
        },
        labels: ['Resources'],
        properties: {
          canDisplay: true,
          isCanceled: false,
          isDeleted: false,
          name: 'Resources',
          canDelete: false,
          isActive: true,
          key: '123123',
        },
        elementId: '1',
        totalCount: 1,
        nodeResources: [
          {
            identity: {
              low: 10818,
              high: 0,
            },
            labels: ['System'],
            properties: {
              description: 'heating system for facility',
              className: 'System',
              isActive: true,
              createdAt: '2024-03-11 11:38:58',
              isDeleted: false,
              warrantyDescription: 'n/a',
              externalIdentifier: 'n/a',
              externalObject: 'n/a',
              externalSystem: 'n/a',
              canDelete: true,
              id: {
                low: 10818,
                high: 0,
              },
              key: 'f1229c1ddb63443',
              name: 'Heating System',
              category: '21-51-51-12-00-00',
              tag: ['heating'],
              createdBy: '421b-aa5e-56f4ef2d809e',
            },
            elementId: '10818',
            realNodeId: '4700',
          },
        ],
      };

      jest.spyOn(repository, 'getAssetResource').mockResolvedValue(expectedResponse);

      const result = await service.getAssetResource(getTypeResourcesDto, neo4jQuery, header);
      expect(result).toEqual(expectedResponse);
      expect(repository.getAssetResource).toHaveBeenCalledWith(getTypeResourcesDto, neo4jQuery, header);
    });
  });
});
