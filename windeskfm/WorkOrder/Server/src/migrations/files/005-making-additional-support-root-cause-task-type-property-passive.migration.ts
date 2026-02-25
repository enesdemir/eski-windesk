import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '005',
  name: 'MakingAdditionalSupportRootCauseTaskTypePropertyPassive',
  description: 'Set isDeleted to true for rootCause property in AdditionalSupport001 task type',
  timestamp: '2025-07-09T12:11:00.000Z'
})
export class MakingAdditionalSupportRootCauseTaskTypePropertyPassiveMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      match(n:TaskType {code:'AdditionalSupport001'})-[r:PARENT_OF]->(m:TaskTypeProperty {variableName:'rootCause'}) set m.isDeleted=true
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      match(n:TaskType {code:'AdditionalSupport001'})-[r:PARENT_OF]->(m:TaskTypeProperty {variableName:'rootCause'}) set m.isDeleted=false
    `);
  }
} 