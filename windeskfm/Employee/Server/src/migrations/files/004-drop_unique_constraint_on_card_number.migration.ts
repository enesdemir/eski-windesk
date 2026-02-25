import { Injectable } from '@nestjs/common';
import { IMigration } from '../interfaces/migration.interface';
import { Neo4jService } from 'sgnm-neo4j/dist';
import { Migration } from '../decorators/migration.decorator';

@Injectable()
@Migration({
  id: '004',
  name: 'drop_unique_constraint_on_card_number',
  description: 'Drop unique constraint on card number',
  timestamp: '2025-12-03T10:00:00.000Z'
})
export class DropUniqueConstraintOnCardNumberMigration implements IMigration {
  constructor(private readonly neo4jService: Neo4jService) {}

  async up(): Promise<void> {
    await this.neo4jService.write(`DROP CONSTRAINT ON (node:EmployeeCard) ASSERT (node.cardNumber) IS UNIQUE`);
  }

  async down(): Promise<void> {
    await this.neo4jService.write(`CREATE CONSTRAINT IF NOT EXISTS ON (node:EmployeeCard) ASSERT (node.cardNumber) IS UNIQUE`);
  }
}