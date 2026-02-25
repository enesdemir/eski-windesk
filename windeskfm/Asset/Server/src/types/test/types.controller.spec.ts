import { Test, TestingModule } from '@nestjs/testing';
import { TypesService } from '../services/types.service';
import { TypesController } from 'src/types/controllers/types.controller';
import { TypesRepository } from 'src/types/repositories/types.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { TypeListenerController } from 'src/types/controllers/type.listener';
import { MaterialResolver, TypesResolver } from 'src/types/resolvers/types.resolvers';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { KafkaModule } from '@signumtte/ifmcommon';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';
import { CreateTypesDto, TypeSuperSetEnum } from '../dto/create.types.dto';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { SearchByIdDto } from '../dto/searchById.types.dto';
import { SearchParams } from 'src/component/dto/pagination.query';
import { Readable } from 'node:stream';
import { SuperSet } from 'src/common/const/type.superSet.enum';
import { UpdateTypesDto } from '../dto/update.tpes.dto';
import {
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface } from 'src/common/interface/excel.import.interface';

describe('TypesController', () => {
  let controller: TypesController;
  let service: TypesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TypesController, TypeListenerController],
      imports: [
        HttpModule,

        ConfigModule.forRoot(),
        Neo4jModule.forRootAsync({
          imports: [ConfigModule, HttpRequestHandler],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            host: configService.get('NEO4J_HOST_TEST'),
            password: configService.get('NEO4J_PASSWORD_TEST'),
            port: configService.get('NEO4J_PORT_TEST'),
            scheme: configService.get('NEO4J_SCHEME_TEST'),
            username: configService.get('NEO4J_USERNAME_TEST'),
            database: configService.get('NEO4J_DATABASE_TEST'),
          }),
        }),
        Neo4jExcelModule.forRootAsync({
          imports: [ConfigModule, HttpRequestHandler],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            host: configService.get('NEO4J_HOST_TEST'),
            password: configService.get('NEO4J_PASSWORD_TEST'),
            port: configService.get('NEO4J_PORT_TEST'),
            scheme: configService.get('NEO4J_SCHEME_TEST'),
            username: configService.get('NEO4J_USERNAME_TEST'),
            database: configService.get('NEO4J_DATABASE_TEST'),
          }),
        }),
        KafkaModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            brokers: [configService.get('KAFKA_BROKER')],
            clientId: configService.get('KAFKA_CLIENT_ID'),
          }),
        }),
      ],
      providers: [
        TypesService,
        TypesResolver,
        MaterialResolver,

        {
          provide: RepositoryEnums.TYPES,
          useClass: TypesRepository,
        },
        {
          provide: HttpRequestHandler,
          useClass: HttpRequestHandler,
        },
        {
          provide: VirtualNodeHandler,
          useClass: VirtualNodeHandler,
        },
        {
          provide: NodeRelationHandler,
          useClass: NodeRelationHandler,
        },
        {
          provide: SearchStringRepository,
          useClass: SearchStringRepository,
        },
      ],
    }).compile();

    controller = module.get<TypesController>(TypesController);
    service = module.get<TypesService>(TypesService);
  });

  describe('getMobileAllTypesWithMeasurementUnitAndAmount', () => {
    it('should call the typeService.getMobileAllTypesWithMeasurementUnitAndAmount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'getMobileAllTypesWithMeasurementUnitAndAmount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const mockMeasurementUnit = {
        properties: {
          name: 'test',
        },
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];
      const mockMaterials = [
        {
          id: '1',
          labels: ['test'],
        },
      ];
      const mockWareHouses = [
        {
          relationships: [
            {
              amount: 1,
            },
          ],
        },
      ];
      const mockAmount = 1;

      jest.spyOn(service, 'getTypeMeasurementUnit').mockResolvedValue(mockMeasurementUnit);
      jest.spyOn(service, 'getAllTypes').mockResolvedValue(mockTypes);
      jest.spyOn(service, 'getTypesMaterials').mockResolvedValue(mockMaterials);
      jest.spyOn(service, 'getMaterialWarehouses').mockResolvedValue(mockWareHouses);
      jest.spyOn(service, 'getMobileAllTypesWithMeasurementUnitAndAmount').mockResolvedValue(mockAmount);

      // Act
      await controller.getMobileAllTypesWithMeasurementUnitAndAmount(header, superset, paginationParams);

      // Assert
      expect(spy).toBeCalledWith(superset, header, paginationParams);
    });
  });

  describe('create', () => {
    it('should call the typeService.create with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'create');
      const createAssetDto: CreateTypesDto = {
        name: 'test',
        assetType: 'test',
        category: 'test',
        createdBy: 'test',
        manufacturer: 'test',
        modelNo: 'test',
        warrantyGuarantorParts: 'test',
        warrantyDurationParts: 1,
        warrantyGuarantorLabor: 'test',
        warrantyDurationLabor: 1,
        warrantyDurationUnit: 'test',
        replacementCost: 0,
        expectedLife: 0,
        durationUnit: 'test',
        nominalLength: 0,
        nominalWidth: 0,
        nominalHeight: 0,
        modelReference: 'test',
        shape: 'test',
        size: 'test',
        color: 'test',
        finish: 'test',
        material: 'test',
        constituents: 'test',
        features: 'test',
        accessibilityPerformance: 'test',
        codePerformance: 'test',
        sustainabilityPerformance: 'test',
        documents: 'test',
        images: 'test',
        typeCategory: 'test',
        brandModel: 'test',
        externalNode: false,
        measurementUnit: 'test',
        trId: 'test',
        superSet: SuperSet.Component,
      };
      const header = {};
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];
      const mockFiles: Express.Multer.File[] = [
        {
          buffer: Buffer.from('test'),
          encoding: 'test',
          fieldname: 'test',
          mimetype: 'test',
          originalname: 'test',
          size: 1,
          stream: new Readable(),
          destination: 'test',
          filename: 'test',
          path: 'test',
        },
      ];

      jest.spyOn(service, 'create').mockResolvedValue(mockTypes);

      // Act
      await controller.create(createAssetDto, header, mockFiles);

      // Assert
      expect(spy).toBeCalledWith(createAssetDto, header);
    });
  });

  describe('findOneTotalCount', () => {
    it('should call the typeService.findNodesTotalCount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findNodesTotalCount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const mockTotalCount = 1;

      jest.spyOn(service, 'findNodesTotalCount').mockResolvedValue(mockTotalCount);

      // Act
      await controller.findOneTotalCount(superset, header);

      // Assert
      expect(spy).toBeCalledWith(superset, header);
    });
  });

  describe('findWithSearchString', () => {
    it('should call the typeService.findWithSearchString with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchString');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchString = 'test';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithSearchString').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithSearchString(header, superset, paginationParams, searchString);

      // Assert
      expect(spy).toBeCalledWith(superset, header, paginationParams, searchString);
    });
  });

  describe('findWithLimitedIdSearchString', () => {
    it('should call the typeService.findWithLimitedIdSearchString with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithLimitedIdSearchString');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const searchIdArray: SearchByIdDto = {
        typeIdObjectArray: [
          {
            id: 1,
          },
        ],
      };
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchString = 'test';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithLimitedIdSearchString').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithLimitedIdSearchString(header, paginationParams, searchString, searchIdArray);

      // Assert
      expect(spy).toBeCalledWith(header, searchIdArray, paginationParams, searchString);
    });
  });

  describe('findWithSearchStringByColumn', () => {
    it('should call the typeService.findWithSearchStringByColumn with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringByColumn');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchParams: SearchParams = {
        searchColumn: 'test',
        searchString: 'test',
        searchType: SearchType.CONTAINS,
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithSearchStringByColumn').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithSearchStringByColumn(superset, header, paginationParams, searchParams);

      // Assert
      expect(spy).toBeCalledWith(
        superset,
        header,
        paginationParams,
        searchParams.searchColumn,
        searchParams.searchString,
        searchParams.searchType,
      );
    });
  });

  describe('findWithSearchStringByColumnLimitedById', () => {
    it('should call the typeService.findWithSearchStringByColumnLimitedById with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringByColumnLimitedById');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const searchIdArray: SearchByIdDto = {
        typeIdObjectArray: [
          {
            id: 1,
          },
        ],
      };
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchParams: SearchParams = {
        searchColumn: 'test',
        searchString: 'test',
        searchType: SearchType.CONTAINS,
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithSearchStringByColumnLimitedById').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithSearchStringByColumnLimitedById(header, paginationParams, searchParams, searchIdArray);

      // Assert
      expect(spy).toBeCalledWith(
        searchIdArray,
        header,
        paginationParams,
        searchParams.searchColumn,
        searchParams.searchString,
        searchParams.searchType,
      );
    });
  });

  describe('findWithSearchStringOrderSearchedString', () => {
    it('should call the typeService.findWithSearchStringWithSearchedStringTotalCount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringWithSearchedStringTotalCount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchString = 'test';
      const searchedStringTotalCount = 1;
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithSearchStringWithSearchedStringTotalCount').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithSearchStringOrderSearchedString(
        superset,
        paginationParams,
        searchString,
        searchedStringTotalCount,
        header,
      );

      // Assert
      expect(spy).toBeCalledWith(superset, header, paginationParams, searchString, searchedStringTotalCount);
    });
  });

  describe('findWithSearchStringByColumnOrderSearchedString', () => {
    it('should call the typeService.findWithSearchStringByColumnWithSearchedStringTotalCount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringByColumnWithSearchedStringTotalCount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };
      const searchParams: SearchParams = {
        searchColumn: 'test',
        searchString: 'test',
        searchType: SearchType.CONTAINS,
      };
      const searchedStringTotalCount = 1;
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];

      jest.spyOn(service, 'findWithSearchStringByColumnWithSearchedStringTotalCount').mockResolvedValue(mockTypes);

      // Act
      await controller.findWithSearchStringByColumnOrderSearchedString(
        superset,
        header,
        paginationParams,
        searchParams,
        searchedStringTotalCount,
      );

      // Assert
      expect(spy).toBeCalledWith(
        superset,
        header,
        paginationParams,
        searchParams.searchColumn,
        searchParams.searchString,
        searchParams.searchType,
        searchedStringTotalCount,
      );
    });
  });

  describe('findWithSearchStringTotalCount', () => {
    it('should call the typeService.findWithSearchStringTotalCount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringTotalCount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const searchString = 'test';
      const mockTotalCount = 1;

      jest.spyOn(service, 'findWithSearchStringTotalCount').mockResolvedValue(mockTotalCount);

      // Act
      await controller.findWithSearchStringTotalCount(superset, header, searchString);

      // Assert
      expect(spy).toBeCalledWith(superset, header, searchString);
    });
  });

  describe('findWithSearchStringByColumnTotalCOunt', () => {
    it('should call the typeService.findWithSearchStringByColumnTotalCount with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findWithSearchStringByColumnTotalCount');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const searchParams: SearchParams = {
        searchColumn: 'test',
        searchString: 'test',
        searchType: SearchType.CONTAINS,
      };
      const mockTotalCount = 1;

      jest.spyOn(service, 'findWithSearchStringByColumnTotalCount').mockResolvedValue(mockTotalCount);

      // Act
      await controller.findWithSearchStringByColumnTotalCOunt(superset, header, searchParams);

      // Assert
      expect(spy).toBeCalledWith(
        superset,
        header,
        searchParams.searchColumn,
        searchParams.searchString,
        searchParams.searchType,
      );
    });
  });

  describe('findNodesByRealm', () => {
    it('should call the typeService.findNodesByRealm with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findNodesByRealm');
      const superset = TypeSuperSetEnum.ALL;
      const header = {};
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
          properties: {
            name: 'test',
            superSet: 'test',
          },
        },
      ];
      const paginationParams = {
        limit: 10,
        page: 1,
        skip: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['name'],
      };

      jest.spyOn(service, 'findNodesByRealm').mockResolvedValue(mockTypes);

      // Act
      await controller.findNodesByRealm(superset, paginationParams, header);

      // Assert
      expect(spy).toBeCalledWith(superset, header, paginationParams);
    });
  });

  describe('findAllComponentByTypeId', () => {
    it('should call the typeService.findAllComponentByTypeId with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findAllComponentByTypeId');
      const header = {};
      const typeId = '1';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'findAllComponentByTypeId').mockResolvedValue(mockTypes);

      // Act
      await controller.findAllComponentByTypeId(header, typeId);

      // Assert
      expect(spy).toBeCalledWith(header, typeId);
    });
  });

  describe('getExternalNodeById', () => {
    it('should call the typeService.getExternalNodeById with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'getExternalNodeById');
      const header = {};
      const id = '1';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'getExternalNodeById').mockResolvedValue(mockTypes);

      // Act
      await controller.getExternalNodeById(header, id);

      // Assert
      expect(spy).toBeCalledWith(id, header);
    });
  });

  describe('update', () => {
    it('should call the typeService.update with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'update');
      const header = {};
      const id = '1';
      const updateAssetDto: UpdateTypesDto = {
        name: 'test',
        assetType: 'test',
        category: 'test',
        createdBy: 'test',
        manufacturer: 'test',
        modelNo: 'test',
        warrantyGuarantorParts: 'test',
        warrantyDurationParts: 1,
        warrantyGuarantorLabor: 'test',
        warrantyDurationLabor: 1,
        warrantyDurationUnit: 'test',
        replacementCost: 0,
        expectedLife: 0,
        durationUnit: 'test',
        nominalLength: 0,
        nominalWidth: 0,
        nominalHeight: 0,
        modelReference: 'test',
        shape: 'test',
        size: 'test',
        color: 'test',
        finish: 'test',
        material: 'test',
        constituents: 'test',
        features: 'test',
        accessibilityPerformance: 'test',
        codePerformance: 'test',
        sustainabilityPerformance: 'test',
        documents: 'test',
        images: 'test',
        typeCategory: 'test',
        brandModel: 'test',
        externalNode: false,
        measurementUnit: 'test',
        trId: 'test',
        superSet: SuperSet.Component,
        updatedAt: 'test',
        newImages: 'test',
        newDocuments: 'test',
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];
      const mockFiles: Express.Multer.File[] = [
        {
          buffer: Buffer.from('test'),
          encoding: 'test',
          fieldname: 'test',
          mimetype: 'test',
          originalname: 'test',
          size: 1,
          stream: new Readable(),
          destination: 'test',
          filename: 'test',
          path: 'test',
        },
      ];

      jest.spyOn(service, 'update').mockResolvedValue(mockTypes);

      // Act
      await controller.update(id, updateAssetDto, header, mockFiles);

      // Assert
      expect(spy).toBeCalledWith(id, updateAssetDto, header);
    });
  });

  describe('remove', () => {
    it('should call the typeService.remove with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'remove');
      const header = {};
      const id = '1';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'remove').mockResolvedValue(mockTypes);

      // Act
      await controller.remove(id, header);

      // Assert
      expect(spy).toBeCalledWith(id, header);
    });
  });

  describe('findOneNode', () => {
    it('should call the typeService.findOneNode with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findOneNode');
      const header = {};
      const key = '1';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'findOneNode').mockResolvedValue(mockTypes);

      // Act
      await controller.findOneNode(key, header);

      // Assert
      expect(spy).toBeCalledWith(key, header);
    });
  });

  describe('findOneNodeById', () => {
    it('should call the typeService.findOneNodeById with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findOneNodeById');
      const header = {};
      const id = '1';
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'findOneNodeById').mockResolvedValue(mockTypes);

      // Act
      await controller.findOneNodeById(id, header);

      // Assert
      expect(spy).toBeCalledWith(id, header);
    });
  });

  describe('addTypeWithCobie', () => {
    it('should call the typeService.addTypeWithCobie with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'addTypeWithCobie');
      const header: MainHeaderInterfaceWithToken = {
        authorization: 'test',
        realm: 'test',
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];
      const mockFile: Express.Multer.File = {
        buffer: Buffer.from('test'),
        encoding: 'test',
        fieldname: 'test',
        mimetype: 'test',
        originalname: 'test',
        size: 1,
        stream: new Readable(),
        destination: 'test',
        filename: 'test',
        path: 'test',
      };

      jest.spyOn(service, 'addTypeWithCobie').mockResolvedValue(mockTypes);

      // Act
      await controller.addTypeWithCobie(mockFile, header);

      // Assert
      expect(spy).toBeCalledWith(mockFile, header);
    });
  });

  describe('getTypesExcel', () => {
    it('should call the typeService.getTypesExcel with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'getTypesExcel');
      const header: UserInformationInterface = {
        username: 'test',
        language: 'en',
        realm: 'test',
      };
      const res = {};
      const body: ExportExcelDtoForType = {
        typeKeys: ['test'],
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'getTypesExcel').mockResolvedValue(mockTypes);

      // Act
      await controller.getTypesExcel(res, body, header);

      // Assert
      expect(spy).toBeCalledWith(res, body, header);
    });
  });

  describe('findAllTypes', () => {
    it('should call the typeService.findAllTypes with correct parameters', async () => {
      // Arrange
      const spy = jest.spyOn(service, 'findAllTypes');
      const header: MainHeaderInterface = {
        realm: 'test',
      };
      const mockTypes = [
        {
          id: '1',
          labels: ['test'],
        },
      ];

      jest.spyOn(service, 'findAllTypes').mockResolvedValue(mockTypes);

      // Act
      await controller.findAllTypes(header);

      // Assert
      expect(spy).toBeCalledWith(header);
    });
  });
});
