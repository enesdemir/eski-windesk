import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '019',
  name: 'Create Call Sequence',
  description: 'Create Call Sequence',
  timestamp: '2025-10-02T06:30:05.744Z'
})
export class CreateCallSequenceMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) { }

  async up(): Promise<void> {
    const realm = process.env.KEYCLOAK_REALM;
    let cypher = `MERGE (s:CallSequence {key:"callSequence", realm:"${realm}"}) ON CREATE SET s.value = 0`;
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