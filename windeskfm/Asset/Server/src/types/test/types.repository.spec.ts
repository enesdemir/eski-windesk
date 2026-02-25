import { Test, TestingModule } from '@nestjs/testing';
import { TypesRepository } from '../repositories/types.repository';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { KafkaModule } from '@signumtte/ifmcommon/dist';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { TypeListenerController } from '../controllers/type.listener';
import { TypesController } from '../controllers/types.controller';
import { TypesResolver, MaterialResolver } from '../resolvers/types.resolvers';
import { TypesService } from '../services/types.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { AscendingEnum } from 'src/common/const/pagination.enum';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { SearchByIdDto } from '../dto/searchById.types.dto';
import { TypeGetDto, TypeSuperSetEnum } from '../dto/create.types.dto';
import { queryObjectType } from 'src/common/const/dtos';
import { MainHeaderInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { VirtualNodeDto } from '../dto/virtual.node.dto';

// Start of the test suite
describe('TypesRepository', () => {
  let repository: TypesRepository;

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
        TypesRepository,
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

    repository = module.get<TypesRepository>(TypesRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('getRelatedNodes', () => {
    it('should return an array of nodes', async () => {
      const result = await repository.getRelatedNodes({
        sourceNodeId: '6',
        sourceNodeLabels: [Neo4jLabelEnum.TYPES],
        targetNodeLabels: [Neo4jLabelEnum.TYPE],
        relationLabel: 'PARENT_OF',
      });
      expect(result?.length).toBeGreaterThanOrEqual(1);
      expect(result[0]).toHaveProperty('nodes.id', 10697);
    });
  });

  describe('findWithSearchStringByColumnLimitedById', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchDto: SearchByIdDto = {
        typeIdObjectArray: [
          {
            id: 1,
          },
        ],
      };
      const searchType: SearchType = SearchType.CONTAINS;
      const searchString = 'test';
      const searchColumn = 'test';
      const result = await repository.findWithSearchStringByColumnLimitedById(
        searchDto,
        header,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('findWithLimitedIdSearchString', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchDto: SearchByIdDto = {
        typeIdObjectArray: [
          {
            id: 1,
          },
        ],
      };
      const searchString = 'test';
      const result = await repository.findWithLimitedIdSearchString(header, searchDto, neo4jQuery, searchString);
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('int', () => {
    it('should return a function', async () => {
      const result = await repository.int(1);
      expect(result).toEqual({ high: 0, low: 1 });
    });
  });

  describe('findByKey', () => {
    it('should return a node', async () => {
      const header = {
        language: 'en',
      };
      const key = 'eb1bb4e2-9f74-4c53-9316-f5aa8bd19f74';
      const result = await repository.findByKey(key, header);
      expect(result).toHaveProperty('properties.key', key);
    });
  });

  describe('findOneNodeById', () => {
    it('should return a node', async () => {
      const header = {
        language: 'en',
      };
      const id = '10692';
      const result = await repository.findOneNodeById(id, header);
      expect(result).toHaveProperty('properties.id', Number(id));
    });
  });

  describe('findRootByRealm', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
      };
      const result = await repository.findRootByRealm(header);
      expect(result).toHaveProperty('root.key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  // // create

  // // update

  // // delete

  describe('findOneByRealm', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const superSet = TypeSuperSetEnum.ALL;
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const result = await repository.findOneByRealm(superSet, header, neo4jQuery);
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('findChildrensByIdAndFiltersWithPagination', () => {
    it('should return a node', async () => {
      const root_id = 6;
      const root_labels = [Neo4jLabelEnum.TYPES];
      const root_filters = {
        realm: 'IFM',
        name: 'Types',
      };
      const root_excluded_filters = [''];
      const children_labels = [Neo4jLabelEnum.TYPE];
      const children_filters = {
        name: 'sensor',
      };
      const children_excluded_filters = [''];
      const relation_name = 'PARENT_OF';
      const relation_filters = {};
      const relation_depth = 1;
      const queryObject: queryObjectType = {
        limit: 10,
        skip: 0,
      };
      const databaseOrTransaction = 'database';

      const result = await repository.findChildrensByIdAndFiltersWithPagination(
        root_id,
        root_labels,
        root_filters,
        root_excluded_filters,
        children_labels,
        children_filters,
        children_excluded_filters,
        relation_name,
        relation_filters,
        relation_depth,
        queryObject,
      );
      expect(result?.length).toBeGreaterThanOrEqual(1);
      expect(result[0].get('parent')).toHaveProperty('identity.low', root_id);
    });
  });

  describe('findOneByRealmTotalCount', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
      };
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findOneByRealmTotalCount(superSet, header);
      expect(result?.totalCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('findWithSearchString', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchString = 'test';
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchString(superSet, header, neo4jQuery, searchString);
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('findWithSearchStringTotalCount', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const searchString = 'sensor';
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchStringTotalCount(superSet, header, searchString);
      expect(result?.totalCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('findWithSearchStringByColumn', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchString = 'test';
      const searchColumn = 'test';
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchStringByColumn(
        superSet,
        header,
        neo4jQuery,
        searchColumn,
        searchString,
      );
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('findWithSearchStringByColumnTotalCount', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const searchString = 'sensor';
      const searchColumn = 'name';
      const searchType: SearchType = SearchType.CONTAINS;
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchStringByColumnTotalCount(
        superSet,
        header,
        searchColumn,
        searchString,
        searchType,
      );
      expect(result?.totalCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('findWithSearchStringWithSearchedStringTotalCount', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchString = 'test';
      const searchedStringTotalCount = 1;
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchStringWithSearchedStringTotalCount(
        superSet,
        header,
        neo4jQuery,
        searchString,
        searchedStringTotalCount,
      );
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  describe('findWithSearchStringByColumnWithSearchedStringTotalCount', () => {
    it('should return a node', async () => {
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const neo4jQuery: PaginationParams = {
        limit: 1,
        skip: 1,
        page: 0,
        orderBy: AscendingEnum.ASCENDING,
        orderByColumn: ['test'],
      };
      const searchString = 'test';
      const searchColumn = 'name';
      const searchType: SearchType = SearchType.CONTAINS;
      const searchedStringTotalCount = 1;
      const superSet = TypeSuperSetEnum.ALL;
      const result = await repository.findWithSearchStringByColumnWithSearchedStringTotalCount(
        superSet,
        header,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
        searchedStringTotalCount,
      );
      expect(result).toHaveProperty('key', 'd512b0a9-5826-4553-8eca-3831c988e4b4');
    });
  });

  // // getTypesExcel

  // // addTypeWithCobie

  describe('findAllTypes', () => {
    it('should return a node', async () => {
      const header: MainHeaderInterface = {
        realm: 'IFM',
      };
      const result = await repository.findAllTypes(header);
      expect(result?.length).toBeGreaterThanOrEqual(1);
      expect(result[0]).toHaveProperty('id', 10697);
    });
  });

  describe('findAllComponentByTypeId', () => {
    it('should return a node', async () => {
      const header: MainHeaderInterface = {
        realm: 'IFM',
      };
      const typeId = '10692';
      const result = await repository.findAllComponentByTypeId(header, typeId);
      expect(result?.length).toBeGreaterThanOrEqual(1);
      expect(result[0]).toHaveProperty('className', 'Component');
    });
  });

  describe('multipleGet', () => {
    it('should return a node', async () => {
      const data: TypeGetDto = {
        typeGetArray: [
          {
            id: '10692',
          },
          {
            id: '10697',
          },
        ],
      };
      const header = {
        realm: 'IFM',
        language: 'en',
      };
      const result = await repository.multipleGet(data, header);
      expect(result?.length).toEqual(data.typeGetArray.length);
      expect(result[0]).toHaveProperty('identity.low', Number(data.typeGetArray[0].id));
      expect(result[1]).toHaveProperty('identity.low', Number(data.typeGetArray[1].id));
    });
  });
});
