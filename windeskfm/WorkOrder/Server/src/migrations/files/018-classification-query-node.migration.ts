import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { WorkOrderRootModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';

@Injectable()
@Migration({
  id: '018',
  name: 'classification query node',
  description: 'Classification Query Node',
  timestamp: '2025-09-24T16:23:09.768Z'
})
export class ClassificationQueryNodeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    
       let cypher = `create (n:WorkOrderClassificationQuery {name:"Workorder Classification Query Node", code:"-", key:"-"})`;
       await this.neo4jService.write(cypher);
     
          cypher = `match (a:Root) match (b:WorkOrderClassificationQuery) create (a)-[r:WorkOrder_Classification_Query]->(b)`;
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