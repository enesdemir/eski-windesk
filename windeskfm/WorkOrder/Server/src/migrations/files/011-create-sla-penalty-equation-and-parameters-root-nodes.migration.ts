import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { PenaltyParametersMainModel, PenaltyParametersModel, SlaPenaltyEquationMain, SLAPenaltyEquationMainModel, WorkOrderRootModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { v4 as uuidv4 } from 'uuid';

function generateUuid() {
  return uuidv4();
}


@Injectable()
@Migration({
  id: '011',
  name: 'create sla penalty equation and parameters root nodes',
  description: 'Create Sla Penalty Equation And Parameters Root Nodes',
  timestamp: '2025-07-20T11:27:04.236Z'
})
export class CreateSlaPenaltyEquationAndParametersRootNodesMigration implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    const rootModel = this.ogmService.OGM.model(Neo4jLabelEnum.WORK_ORDER_ROOT) as WorkOrderRootModel;
    const rootNode = rootModel.find({
    selectionSet: `{
      realm
    } 
    `,
     where: {
       isCanceled: false,
       isDeleted: false
     }
   });

   const modelParameters = this.ogmService.OGM.model(Neo4jLabelEnum.PENALTY_PARAMETERS_MAIN) as PenaltyParametersMainModel;
   await modelParameters.create({
          input: [{
            canDelete: true,
            isDeleted: false,
            isCanceled: false,
            isActive: false,
            name: 'SLA Penalty Parameters Main',
            key: generateUuid(),
            realm: rootNode?.[0]?.realm,
            tanent: rootNode?.[0]?.realm,
            parentRoot: {
              connect: {
                where: {
                  node: {
                    isCanceled: false,
                    isDeleted: false
                  }

                },
                edge: {
                  isCanceled: false,
                  isDeleted: false
                }
              }

            }
          }]
   });

    const modelEquation = this.ogmService.OGM.model(Neo4jLabelEnum.SLA_PENALTY_EQUATION_MAIN) as SLAPenaltyEquationMainModel;
   await modelEquation.create({
          input: [{
            canDelete: true,
            isDeleted: false,
            isCanceled: false,
            isActive: false,
            name: 'SLA Penalty Equation Main',
            key: generateUuid(),
            realm: rootNode?.[0]?.realm,
            tanent: rootNode?.[0]?.realm,
            parentRoot: {
              connect: {
                where: {
                  node: {
                    isCanceled: false,
                    isDeleted: false
                  }

                },
                edge: {
                  isCanceled: false,
                  isDeleted: false
                }
              }

            }
          }]
   })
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