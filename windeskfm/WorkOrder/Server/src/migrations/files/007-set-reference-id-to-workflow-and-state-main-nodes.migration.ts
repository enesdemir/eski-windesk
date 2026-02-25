import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '007',
  name: 'SetReferenceIdToWorkflowAndStateMainNodes',
  description: 'Set referenceId to id for workflow and state nodes in non-Signum realms',
  timestamp: '2025-07-09T12:13:00.000Z'
})
export class SetReferenceIdToWorkflowAndStateMainNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
match(n:Root)-[:PARENT_OF]->(m:TaskTypes)-[:PARENT_OF]->(k)-[:PARENT_OF]->
(l:TaskType)-[:DEPENDED_ON]->(t:WorkFlow)-[:PARENT_OF]->(z:MainState)-[:PARENT_OF]->
(u:State) where NOT n.realm = 'Signum' and NOT m.realm = 'Signum' and NOT k.realm = 'Signum'
set u.referenceId=id(u), t.referenceId=id(t)
return n,m,k,l,t,z,u 
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      match(n:Root)-[:PARENT_OF]->(m:TaskTypes)-[:PARENT_OF]->(k)-[:PARENT_OF]->
      (l:TaskType)-[:DEPENDED_ON]->(t:WorkFlow)-[:PARENT_OF]->(z:MainState)-[:PARENT_OF]->
      (u:State) where NOT n.realm = 'Signum' and NOT m.realm = 'Signum' and NOT k.realm = 'Signum'
      remove u.referenceId, t.referenceId
    `);
  }
} 