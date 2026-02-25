import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import { BudgetModelClass } from '../model/budget.model';
import { CreateBudgetInput } from 'src/graphql/gql-types';

const exceljs = require('exceljs');

@Injectable()
export class BudgetRepository extends BudgetModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async createBudget(input: CreateBudgetInput) {
    try {
      const createdBudget = await this.BudgetModel.create({
        input: [
          {
            type: input?.type,
            name: input?.name,
            startDate: input?.startDate,
            endDate: input?.endDate,
            buildingUid: input?.buildingUid,
            accrualType: input?.accrualType,
            coalBurningStartDate: input?.coalBurningStartDate,
            coalBurningEndDate: input?.coalBurningEndDate,
            excludedResidentialGroups: input?.excludedResidentialGroups,
            revolvingBudget: input?.revolvingBudget,
            totalBreakdownRepairCost: input?.totalBreakdownRepairCost,
            // AccrualDocument: {
            //   create: [
            //     {
            //       node: {
            //         name: input?.document.name,
            //         url: input?.document.url,
            //       },
            //     },
            //   ],
            // },
            Document: { create: input?.document?.map((doc) => ({ node: { name: doc.name, url: doc.url } })) ?? [] },
            status: input?.status,
            Site: { connect: [{ where: { node: { uid: input?.SiteUid } } }] },
            isDeleted: false,
          },
        ],
      });
      return createdBudget;
    } catch (e) {
      console.log('e', e);
      throw e;
    }
  }
}
