import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '021',
  name: 'update_siemens_fault_task_type_prop_foreignUrl',
  description: 'Update_siemens_fault_task_type_prop_foreignUrl',
  timestamp: '2025-10-23T20:35:00.370Z'
})
export class UpdateSiemensFaultTaskTypePropForeignurlMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
     const realm = process.env.KEYCLOAK_REALM;
    let cypher = `match(n:TaskType {code:'Fault001'})-[:PARENT_OF]->(m:TaskTypeProperty {variableName:'referenceId',name:'siemens'}   ) set m.foreignUrl='WINTEGRATION_SIEMENS_URL' `;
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