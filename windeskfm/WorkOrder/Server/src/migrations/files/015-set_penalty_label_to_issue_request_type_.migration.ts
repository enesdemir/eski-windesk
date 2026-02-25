import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '015',
  name: 'set_Penalty_label_to_issue_request_type_',
  description: 'Set_Penalty_label_to_issue_request_type_',
  timestamp: '2025-09-01T12:01:37.305Z'
})
export class SetPenaltyLabelToIssueRequestTypeMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
     

     await this.neo4jService.write(`
     MATCH (n:IssueRequestType)
     SET n:Penalty;`);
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