import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '012',
  name: 'set_Penalty_label_to_sla_penalty_parameter_nodes',
  description: 'Set_Penalty_label_to_sla_penalty_parameter_nodes',
  timestamp: '2025-07-22T06:59:56.938Z'
})
export class SetPenaltyLabelToSlaPenaltyParameterNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
     await this.neo4jService.write(`
     MATCH (n:SLAKDSClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAKYSClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAKEClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:AreaClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAHDSClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAHYSClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAHEClass)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAImportanceLevel)
     SET n:Penalty;`);

      await this.neo4jService.write(`
     MATCH (n:SLAType)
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