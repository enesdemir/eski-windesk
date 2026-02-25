// import { forwardRef, Inject, Injectable, OnModuleInit } from '@nestjs/common';
// import { OGM } from 'sgnm-graphql-ogm';
// import { Driver, Neo4jService } from 'sgnm-neo4j/dist';
// import { ConfigService } from '@nestjs/config';
// import introspected from 'src/graphql/type-defs/introspected';

// @Injectable()
// export class OgmService implements OnModuleInit {
//   protected schemaString: string;
//   protected ogm: OGM;
//   protected driver: Driver;

//   constructor(
//     @Inject(forwardRef(() => Neo4jService))
//     private readonly neo4jService: Neo4jService,

//     private readonly configService: ConfigService,
//   ) {
//     this.driver = this.neo4jService.getDriver() as unknown as Driver;
//   }

//   get OGM() {
//     return this.ogm;
//   }

//   removeCustomResolverLines(input) {
//     const lines = input.split('\n');
//     const filteredLines = lines.filter((line) => !line.includes('@customResolver'));
//     return filteredLines.join('\n');
//   }

//   async onModuleInit() {
//     try {
//       const schemaString = this.removeCustomResolverLines(introspected);   //burda typedefs yapısı oluşturulacak
//       this.schemaString = schemaString;
//       const t0 = performance.now();
//       this.ogm = new OGM({
//         typeDefs: schemaString,
//         driver: this.driver as any,
//         database: await this.configService.get('NEO4J_DATABASE'),
//         debug: true,
//       });
//       console.log('Module init called from OGM.service');
//       await this.ogm.init();
//       const t1 = performance.now();
//       console.log('Call to onModuleInit took ' + (t1 - t0) / 1000 + ' secs.');
//     } catch (error) {
//       console.error('Error in onModuleInit', error);
//       throw error;
//     }
//   }
// }

import { forwardRef, Inject, Injectable, OnModuleInit } from '@nestjs/common';

import { Driver, Neo4jService } from 'sgnm-neo4j/dist';
import { ConfigService } from '@nestjs/config';

import { OGM } from '@neo4j/graphql-ogm';
import typedefs from 'src/graphql/type-defs/typedefs';

@Injectable()
export class OgmService implements OnModuleInit {
  protected schemaString: string;
  protected ogm: OGM;
  protected driver: Driver;

  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    private readonly configService: ConfigService,
  ) {
    this.driver = this.neo4jService.getDriver() as unknown as Driver;
  }

  get OGM() {
    return this.ogm;
  }

  removeCustomResolverLines(input) {
    const lines = input.split('\n');
    const filteredLines = lines.filter(
      (line) => !line.includes('@customResolver'),
    );
    return filteredLines.join('\n');
  }

  async onModuleInit() {
    try {
      const schemaString = this.removeCustomResolverLines(typedefs);
      this.schemaString = schemaString;
      const t0 = performance.now();
      this.ogm = new OGM({
        typeDefs: schemaString,
        driver: this.driver as any,
        database: await this.configService.get('NEO4J_DATABASE'),
        debug: true,
      });
      console.log('Module init called from OGM.service');
      await this.ogm.init();
      const t1 = performance.now();
      console.log('Call to onModuleInit took ' + (t1 - t0) / 1000 + ' secs.');
    } catch (error) {
      console.error('Error in onModuleInit', error);
      throw error;
    }
  }
}
