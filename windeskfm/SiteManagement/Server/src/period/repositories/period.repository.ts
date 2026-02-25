import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { PeriodModelClass } from '../model/period.model';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpService } from '@nestjs/axios';
import { CreatePeriodInput } from 'src/graphql/gql-types';
import { PeriodModel, SortDirection } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class PeriodRepository extends PeriodModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  async getPreviousDay(dateString: string) {
    const [datePart] = dateString.split('T');
    const [year, month, day] = datePart.split('-').map(Number);

    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() - 1);

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}T00:00:00`;
  }
  async create(period: CreatePeriodInput, header) {
    try {
      if (!period?.spaceKey) {
        throw new Error('Space key is required to create a period.');
      }
      let periodData = await this.PeriodModel.find({
        where: { periodType: period?.periodType, isDeleted: false, space: { uid: period?.spaceKey } },
        options: {
          limit: 1,
          sort: [{ name: SortDirection.Desc }],
        },
        selectionSet: `
            {
              uid
              endDate
              name
            }
          `,
      });
      if (!periodData || periodData.length === 0) {
        periodData = [
          {
            name: period?.periodType + ' 0',
            uid: '',
            space: null,
            spaceConnection: null,
            Person: null,
            PersonConnection: null,
            Debt: null,
            DebtConnection: null,
          },
        ];
      }
      let stringArray = periodData[0].name.split(' ');
      let lastValue = parseInt(stringArray[stringArray.length - 1], 10);

      const result = await this.PeriodModel.create({
        input: [
          {
            name: period?.periodType + ' ' + (lastValue + 1),
            subNo: String(Math.floor(100000000000 + Math.random() * 900000000000)),
            periodType: period?.periodType,
            startDate: period?.startDate,
            endDate: period?.endDate,
            space: {
              connect: {
                where: {
                  node: {
                    uid: period?.spaceKey,
                  },
                },
              },
            },
          },
        ],
      }).then(async (res) => {
        if (!periodData[0].endDate) {
          await this.PeriodModel.update({
            where: {
              uid: periodData[0].uid,
            },
            update: {
              endDate: await this.getPreviousDay(period?.startDate),
            },
          });
        }
        return res;
      });

      return result?.periods[0];
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
}
