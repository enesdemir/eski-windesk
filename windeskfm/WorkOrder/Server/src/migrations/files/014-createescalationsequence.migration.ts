import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '014',
  name: 'createEscalationSequence',
  description: 'CreateEscalationSequence',
  timestamp: '2025-08-31T19:09:41.284Z'
})
export class CreateescalationsequenceMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  

  async up(): Promise<void> {
   const realm  = process.env.KEYCLOAK_REALM;
    let cypher = `CREATE (s:EscalationSequence {key:"escalationSequence", value: 0, realm:"${realm}"})`;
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