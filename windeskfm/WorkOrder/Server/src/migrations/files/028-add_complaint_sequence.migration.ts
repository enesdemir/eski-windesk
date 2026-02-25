import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '028',
  name: 'add_complaint_sequence',
  description: 'Add_complaint_sequence',
  timestamp: '2026-01-16T09:40:12.590Z'
})
export class AddComplaintSequenceMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    const realm  = process.env.KEYCLOAK_REALM;
    let cypher = `CREATE (s:ComplaintSequence {key:"complaintSequence", value: 0, realm:"${realm}"})`;
    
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