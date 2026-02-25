import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '008',
  name: 'SetReferenceIdToMainStatesNodes',
  description: 'Set referenceId to id for MainState nodes in non-Signum realms',
  timestamp: '2025-07-09T12:14:00.000Z'
})
export class SetReferenceIdToMainStatesNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
match(n1:Root)-[:PARENT_OF]->(m1:TaskTypes)-[:PARENT_OF]->(k1)-[:PARENT_OF]->
(l1:TaskType)-[:DEPENDED_ON]->(t1:WorkFlow)-[:PARENT_OF]->(z1:MainState) where NOT n1.realm = 'Signum' and NOT m1.realm = 'Signum' and
 NOT k1.realm = 'Signum'
set z1.referenceId=id(z1) 
return n1,m1,k1,l1,t1,z1 
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      match(n1:Root)-[:PARENT_OF]->(m1:TaskTypes)-[:PARENT_OF]->(k1)-[:PARENT_OF]->
      (l1:TaskType)-[:DEPENDED_ON]->(t1:WorkFlow)-[:PARENT_OF]->(z1:MainState) where NOT n1.realm = 'Signum' and NOT m1.realm = 'Signum' and
       NOT k1.realm = 'Signum'
      remove z1.referenceId
    `);
  }
} 