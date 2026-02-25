import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '023',
  name: 'set isHelpDeskRootCause prop false if there is no this prop in root cause classification',
  description: 'Set IsHelpDeskRootCause Prop False If There Is No This Prop In Root Cause Classification',
  timestamp: '2025-11-28T06:58:16.726Z'
})
export class SetIshelpdeskrootcausePropFalseIfThereIsNoThisPropInRootCauseClassificationMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    let cypher = `match(n:RootCause_tr)-[:PARENT_OF]->(m:RootCause) where m.isHelpDeskRootCause is null set m.isHelpDeskRootCause=false`;
    await this.neo4jService.write(cypher);
    cypher = `match(n:RootCause_en)-[:PARENT_OF]->(m:RootCause) where m.isHelpDeskRootCause is null set m.isHelpDeskRootCause=false`;
    await this.neo4jService.write(cypher);
    cypher = `match(n:RootCause_ar)-[:PARENT_OF]->(m:RootCause) where m.isHelpDeskRootCause is null set m.isHelpDeskRootCause=false`;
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