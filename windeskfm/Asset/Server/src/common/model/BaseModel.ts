import { OGM } from 'sgnm-graphql-ogm';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import * as path from 'path';
import * as fs from 'fs';
import { parse, print } from 'graphql';
import { OgmService } from 'src/ogm/ogm.service';
import { Inject } from '@nestjs/common';

export default abstract class BaseModel {
  /**
   *  Abstracts to be implemented by SubModels
   *  ***REQUIRED***
   */
  // protected abstract getSchema(): string;
  protected abstract onApplicationBootstrap(): void;
  protected abstract readonly modulePath: string;
  protected abstract readonly nodeLabels: Neo4jLabelEnum[] | string[];
  protected models: { [key: string]: any } = {};
  protected ogm: OGM;

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {}

  async initModel() {
    try {
      this.ogm = this.ogmService.OGM;
      this.nodeLabels.map((modelLabel) => {
        !this.models[modelLabel] && (this.models[modelLabel] = this.ogm.model(modelLabel));

      });
    } catch (e) {
      console.log(`OGM Initialization of ${this.modulePath} failed`);
      throw e;
    }
  }

  getModel<T>(nodeLabel: string): T {
    try {
      if (Object.keys(this.models).includes(nodeLabel)) return this.models[nodeLabel];
      throw new Error('Requested model not found');
    } catch (e: unknown) {
      throw e;
    }
  }
}



// import { OGM } from 'sgnm-graphql-ogm';
// import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
// import { ConfigService } from '@nestjs/config';
// import * as path from 'path';
// import * as fs from 'fs';
// import { parse, print } from 'graphql';
// import { OgmService } from 'src/ogm/ogm.service';
// import { Driver, Neo4jService } from '@signumtte/sgnm-neo4j/dist';

// export default abstract class BaseModel {
//   /**
//    *  Abstracts to be implemented by SubModels
//    *  ***REQUIRED***
//    */
//   // protected abstract getSchema(): string;

//   // protected abstract onApplicationBootstrap(): void;
//   // protected abstract readonly modulePath: string;
//   // protected abstract readonly nodeLabels: Neo4jLabelEnum[] | string[];
//   // protected models: { [key: string]: any } = {};
//   // protected ogm: OGM;

//   // constructor(protected readonly ogmService: OgmService) {}
//   protected abstract getSchema(): string;
//   protected abstract onModuleInit(): void;
//   protected abstract readonly modulePath: string;
//   protected abstract readonly nodeLabels: Neo4jLabelEnum[];
//   protected models: { [key: string]: any } = {};
//   protected ogm: OGM;
//   protected driver: Driver;

//   constructor(protected readonly neo4jService: Neo4jService, protected readonly configService: ConfigService) {
//     this.driver = this.neo4jService.getDriver() as unknown as Driver;
//   }

//   // async initModel() {
//   //   try {
//   //     this.ogm = this.ogmService.OGM;
//   //     this.nodeLabels.map((modelLabel) => {
//   //       !this.models[modelLabel] && (this.models[modelLabel] = this.ogm.model(modelLabel));

//   //     });

//   async initModel() {
//     try {
//       this.ogm = new OGM({
//         typeDefs: this.getSchema(),
//         driver: this.driver as any,
//         database: await this.configService.get('NEO4J_DATABASE'),
//         debug: true,
//       });

//       // await fs.promises.mkdir(path.join(process.cwd(), `./src/${this.modulePath}/schema/`), {
//       //   recursive: true,
//       // });

//       // const parsedSchema = parse(this.getSchema());

//       // const modifiedSchemaString = print({
//       //   ...parsedSchema,
//       //   definitions: parsedSchema.definitions.map((def) => {
//       //     if (def.kind === 'ObjectTypeDefinition') {
//       //       return {
//       //         ...def,
//       //         fields: def.fields.map((field) => ({
//       //           ...field,
//       //           directives: [],
//       //         })),
//       //         directives: [],
//       //       };
//       //     }
//       //   }),
//       // });

//       // await fs.promises.writeFile(
//       //   path.join(process.cwd(), `./src/${this.modulePath}/schema/${this.modulePath}.GENERIC.types.gql`),
//       //   modifiedSchemaString,
//       //   {
//       //     flag: 'w',
//       //   },
//       // );
//     } catch (e) {
//       console.error(JSON.stringify(e, null, 4));

//       console.log(`OGM Initialization of ${this.modulePath} failed`);
//       throw e;
//     }
//   }

//   getModel<T>(nodeLabel: string): T {
//     try {
//       if (Object.keys(this.models).includes(nodeLabel)) return this.models[nodeLabel];
//       throw new Error('Requested model not found');
//     } catch (e: unknown) {
//       console.error(e);
//       throw e;
//     }
//   }
// }
