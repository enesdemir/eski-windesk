import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '017',
  name: 'set_finished_state_prop_finished_as_true',
  description: 'Set_finished_state_prop_finished_as_true',
  timestamp: '2025-09-10T08:02:54.878Z'
})
export class SetFinishedStatePropFinishedAsTrueMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
   await this.neo4jService.write(`
     match(n:Task)-[r:CURRENT_STATE]->(m:State) where m.isFinalState=true and r.endDate is not null set n.finished=true
  `);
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