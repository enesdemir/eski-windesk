import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '005',
  name: 'is_system_user_update',
  description: 'Is_system_user_update',
  timestamp: '2025-07-09T11:06:15.327Z'
})
export class IsSystemUserUpdateMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:User {username: "workorderuser"}) 
      SET n.isSystemUser = true 
      RETURN n
    `);
     await this.neo4jService.write(`
      MATCH (n:User {username: "systemuser1"}) 
      SET n.isSystemUser = true 
      RETURN n
    `);
     await this.neo4jService.write(`
      MATCH (n:User {username: "systemuser2"}) 
      SET n.isSystemUser = true 
      RETURN n
    `);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`
      MATCH (n:User {username: "workorderuser"}) 
      WHERE n.isSystemUser = false
      REMOVE n.isSystemUser
      RETURN n
    `);
     await this.neo4jService.write(`
      MATCH (n:User {username: "systemuser1"}) 
      SET n.isSystemUser = false 
      RETURN n
    `);
     await this.neo4jService.write(`
      MATCH (n:User {username: "systemuser2"}) 
      SET n.isSystemUser = false 
      RETURN n
    `);
  }
  }
