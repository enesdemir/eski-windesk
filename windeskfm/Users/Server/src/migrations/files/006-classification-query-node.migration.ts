import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '006',
  name: 'classification query node',
  description: 'Classification Query Node',
  timestamp: '2025-11-30T12:44:07.448Z'
})
export class ClassificationQueryNodeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {
  }

  async up(): Promise<void> {
   let cypher = `create (n:UserClassificationQuery {name:"User Classification Query Node", code:"-", key:"-"})`;
       await this.neo4jService.write(cypher);
     
          cypher = `match (a:Root) match (b:UserClassificationQuery) create (a)-[r:User_Classification_Query]->(b)`;
          await this.neo4jService.write(cypher);
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;
    
    // await this.neo4jService.write(rollbackQuery);
  }
}