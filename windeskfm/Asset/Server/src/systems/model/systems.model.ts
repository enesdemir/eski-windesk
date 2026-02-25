// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
// import schema from '../types/systems.type.definition';
// import BaseModel from 'src/common/model/BaseModel';
// import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
// import { ConfigService } from '@nestjs/config';
// import { AssetSystemMainModel, AssetSystemModel } from '../types/systems.ogm.GENERIC';

// @Injectable()
// export class SystemsModelClass extends BaseModel implements OnModuleInit {
//   protected readonly nodeLabels = [Neo4jLabelEnum.SYSTEM_MAIN, Neo4jLabelEnum.SYSTEM];
//   protected readonly modulePath = 'systems';

//   constructor(protected readonly neo4jService: Neo4jService, protected readonly configService: ConfigService) {
//     super(neo4jService, configService);
//   }

//   get AssetSystemModel() {
//     return this.getModel<AssetSystemModel>(Neo4jLabelEnum.SYSTEM);
//   }

//   get AssetSystemMainModel() {
//     return this.getModel<AssetSystemMainModel>(Neo4jLabelEnum.SYSTEM_MAIN);
//   }

//   async onModuleInit() {
//     try {
//       await this.initModel();
//     } catch (e) {
//       throw e;
//     }
//   }

//   protected getSchema(): string {
//     return schema;
//   }
// }

import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { AssetSystemMainModel, AssetSystemModel } from '../../ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class SystemsModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [Neo4jLabelEnum.ASSET_SYSTEM_MAIN, Neo4jLabelEnum.ASSET_SYSTEM];

  protected readonly modulePath = 'systems';

  constructor(protected readonly ogmService: OgmService) {
    super(ogmService);
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

  get systemModel() {
    return this.getModel<AssetSystemModel>(Neo4jLabelEnum.ASSET_SYSTEM);
  }

  get systemMainModel() {
    return this.getModel<AssetSystemMainModel>(Neo4jLabelEnum.ASSET_SYSTEM_MAIN);
  }
}
