import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '006',
  name: 'IndexTaskRelatedProps',
  description: 'Create various indexes for task related properties for better performance',
  timestamp: '2025-07-09T12:12:00.000Z'
})
export class IndexTaskRelatedPropsMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      CREATE INDEX task_isDeleted_index IF NOT EXISTS
      FOR (n:Task) ON (n.isDeleted)
    `);

    await this.neo4jService.write(`
      CREATE INDEX task_createdAt_index IF NOT EXISTS
      FOR (n:Task) ON (n.createdAt)
    `);

    await this.neo4jService.write(`
      CREATE INDEX task_type_code_index IF NOT EXISTS
      FOR (n:TaskType) ON (n.code)
    `);

    await this.neo4jService.write(`
      CREATE INDEX task_type_isDeleted_index IF NOT EXISTS
      FOR (n:TaskType) ON (n.isDeleted)
    `);

    await this.neo4jService.write(`
      CREATE INDEX workflow_state_isFinal_index IF NOT EXISTS
      FOR (n:WorkFlowState) ON (n.isFinalState)
    `);

    await this.neo4jService.write(`
      CREATE INDEX workflow_state_isDeleted_index IF NOT EXISTS
      FOR (n:WorkFlowState) ON (n.isDeleted)
    `);

    await this.neo4jService.write(`
      CREATE INDEX issue_request_type_code_index IF NOT EXISTS
      FOR (n:IssueRequestType) ON (n.code)
    `);

    await this.neo4jService.write(`
      CREATE INDEX issue_request_type_language_index IF NOT EXISTS
      FOR (n:IssueRequestType) ON (n.language)
    `);

    await this.neo4jService.write(`
      CREATE INDEX virtual_refId IF NOT EXISTS
      FOR (n:Virtual) ON (n.referenceId)
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`DROP INDEX task_isDeleted_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX task_createdAt_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX task_type_code_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX task_type_isDeleted_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX workflow_state_isFinal_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX workflow_state_isDeleted_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX issue_request_type_code_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX issue_request_type_language_index IF EXISTS`);
    await this.neo4jService.write(`DROP INDEX virtual_refId IF EXISTS`);
  }
} 