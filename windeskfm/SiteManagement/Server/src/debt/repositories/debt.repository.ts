import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import { DebtModelClass } from '../model/debt.model';
import { AccrualInput, AccrualPDFInput, CreateDebtInput } from 'src/graphql/gql-types';
const PDFDocument = require('pdfkit');
import * as streamBuffers from 'stream-buffers';
import FormData from 'form-data';

interface AccrualDocumentInput {
  budgetUid: string;
  name: string;
  url: string;
}
@Injectable()
export class DebtRepository extends DebtModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(debt: CreateDebtInput, header) {
    try {
      const res = await this.DebtModel.create({
        input: [
          {
            amount: debt?.amount,
            dueDate: debt?.dueDate,
            term: debt?.term,
            Space: { connect: [{ where: { node: { uid: debt?.spaceUid } } }] },
          },
        ],
      });

      return res;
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
  async getSpacesBySiteUid(siteUid: string) {
    try {
      const sites = await this.SiteModel.find({
        where: { uid: siteUid },
        selectionSet: `
        {
          space {
            code
            name
            uid
            netArea
            Period {
                name
                endDate
                periodType
                isDeleted
                subNo
                uid

              }
            }
            }
            `,
      });
      if (sites.length < 1) throw 'there is no space by site uid: ' + siteUid;
      return sites[0].space;
    } catch (err) {
      throw err;
    }
  }
  async generatAccrual(accrualData: AccrualInput, header) {
    try {
      switch (accrualData.operationMethod) {
        case 'Equal':
          return this.generateAccrualByEqual(accrualData, header);
        case 'M2':
          return this.generateAccrualByM2(accrualData, header);
        default:
          throw new Error(`Wrong Operation Method! Supported methods: Equal, M2`);
      }
    } catch (error) {
      console.log('error', error);
      throw error;
    }
  }
  async generateAccrualPDF(accrualPDFData: AccrualPDFInput, header) {
    try {
      let accrualData = [];
      const spaces = await this.getSpacesBySiteUid(accrualPDFData.data[0].siteUid);
      accrualPDFData.data.map(async (data) => {
        for (const space of spaces) {
          let periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'occupant');
          if (periods.length < 1) {
            periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'owner');
          }
          if (data.operationMethod === 'M2') {
            const totalNetArea = spaces.reduce((sum, space) => sum + (space.netArea || 0), 0);

            const amount = totalNetArea ? (data.totalAmount * (space.netArea || 0)) / totalNetArea : 0;
            accrualData.push({
              space: space,
              period: periods[0],
              amount: amount,
              accrual: data,
            });
          } else if (data.operationMethod === 'Equal') {
            accrualData.push({
              space: space,
              period: periods[0],
              amount: data.totalAmount / spaces.length,
              accrual: data,
            });
          }
        }
      });
      await this.createPDF(accrualData, accrualPDFData.data[0].budgetUid, header);
    } catch (error) {
      throw error;
    }
  }

  async generateAccrualByEqual(data: AccrualInput, header) {
    try {
      const spaces = await this.getSpacesBySiteUid(data.siteUid);
      for (const space of spaces) {
        let periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'occupant');
        if (periods.length < 1) {
          periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'owner');
        }
        const amount = data.totalAmount / spaces.length;

        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() + 1);
        startDate.setHours(0, 0, 0, 0);

        const promises = [];
        for (let monthOffset = 0; monthOffset < 12; monthOffset++) {
          const currentDate = new Date(startDate);
          currentDate.setMonth(currentDate.getMonth() + monthOffset);

          const month = String(currentDate.getMonth() + 1).padStart(2, '0');
          const year = currentDate.getFullYear();
          const term = `${month}${year}`;

          const entryAmount = (amount || 0) / 12;

          const localDateTime = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(
            2,
            '0',
          )}-${String(currentDate.getDate()).padStart(2, '0')}T${String(currentDate.getHours()).padStart(
            2,
            '0',
          )}:${String(currentDate.getMinutes()).padStart(2, '0')}:${String(currentDate.getSeconds()).padStart(2, '0')}`;
          promises.push(
            this.DebtModel.create({
              input: [
                {
                  amount: entryAmount,
                  dueDate: localDateTime,
                  term: term,
                  Space: {
                    connect: [
                      {
                        where: {
                          node: {
                            uid: space.uid,
                          },
                        },
                      },
                    ],
                  },
                  Period: {
                    connect: periods.map((period) => ({
                      where: { node: { uid: period?.uid } },
                    })),
                  },
                },
              ],
            }),
          );
        }
        await Promise.all(promises);
      }
      return spaces;
    } catch (err) {
      console.log('err', err);
      throw err;
    }
  }
  async generateAccrualByM2(data: AccrualInput, header) {
    try {
      const spaces = await this.getSpacesBySiteUid(data.siteUid);

      const totalNetArea = spaces.reduce((sum, space) => sum + (space.netArea || 0), 0);

      for (const space of spaces) {
        let periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'occupant');
        if (periods.length < 1) {
          periods = space.Period.filter((period) => period.endDate === null && period.periodType === 'owner');
        }
        const amount = totalNetArea ? (data.totalAmount * (space.netArea || 0)) / totalNetArea : 0;

        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() + 1);
        startDate.setHours(0, 0, 0, 0);
        const promises = [];
        for (let monthOffset = 0; monthOffset < 12; monthOffset++) {
          const currentDate = new Date(startDate);
          currentDate.setMonth(currentDate.getMonth() + monthOffset);

          const month = String(currentDate.getMonth() + 1).padStart(2, '0');
          const year = currentDate.getFullYear();
          const term = `${month}${year}`;

          const entryAmount = (amount || 0) / 12;

          const localDateTime = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(
            2,
            '0',
          )}-${String(currentDate.getDate()).padStart(2, '0')}T${String(currentDate.getHours()).padStart(
            2,
            '0',
          )}:${String(currentDate.getMinutes()).padStart(2, '0')}:${String(currentDate.getSeconds()).padStart(2, '0')}`;
          promises.push(
            this.DebtModel.create({
              input: [
                {
                  amount: entryAmount,
                  dueDate: localDateTime,
                  term: term,
                  Space: {
                    connect: [
                      {
                        where: {
                          node: {
                            uid: space.uid,
                          },
                        },
                      },
                    ],
                  },
                  Period: {
                    connect: periods.map((period) => ({
                      where: { node: { uid: period?.uid } },
                    })),
                  },
                },
              ],
            }),
          );
        }
        await Promise.all(promises);
      }
      return spaces;
    } catch (err) {
      console.log('err', err);
      throw err;
    }
  }

  async createPDF(accrualData: any, budgetUid, header) {
    try {
      const { realm, authorization } = header;
      const doc = new PDFDocument({ margin: 30 });
      const bufferStream = new streamBuffers.WritableStreamBuffer();

      doc.pipe(bufferStream);
      doc.fontSize(18).text('Accrual Report', { align: 'center' });
      doc.moveDown();

      doc.fontSize(12);

      const groupedBySpace = accrualData.reduce((acc, item) => {
        const key = item.space?.uid || 'unknown';
        if (!acc[key]) acc[key] = { space: item.space, items: [] };
        acc[key].items.push(item);
        return acc;
      }, {} as Record<string, { space: any; items: any[] }>);

      for (const spaceKey in groupedBySpace) {
        const group = groupedBySpace[spaceKey];

        doc.fontSize(14).fillColor('blue').text(`${group.space?.name} (${group.space?.code})`, { align: 'left' });
        doc.moveDown(0.3);

        doc.fontSize(12).fillColor('black');
        doc.text('Name', 50, doc.y, { continued: true });
        doc.text('Period Type', 150, doc.y, { continued: true });
        doc.text('SubNo', 250, doc.y, { continued: true });
        doc.text('Amount', 400, doc.y, { continued: true });
        doc.text('Total Amount', 480, doc.y);
        doc.moveDown(0.3);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.3);

        group.items.forEach((item) => {
          doc.fontSize(10);
          doc.text(item.period.name, 50, doc.y, { continued: true });
          doc.text(item.period.periodType, 150, doc.y, { continued: true });
          doc.text(item.period.subNo, 250, doc.y, { continued: true });
          doc.text(item.amount.toFixed(2), 400, doc.y, { continued: true });
          doc.text(item.accrual.totalAmount.toFixed(2), 480, doc.y);
          doc.moveDown(0.5);
        });

        doc.moveDown(1);
      }

      doc.end();

      await new Promise<void>((resolve, reject) => {
        bufferStream.on('finish', resolve);
        bufferStream.on('error', reject);
      });

      const pdfBuffer = bufferStream.getContents();

      const formData = new FormData();
      formData.append('documents', pdfBuffer, { filename: 'accrual_report.pdf' } as any);
      formData.append('realmName', (realm ?? 'IFM').toLowerCase());
      formData.append('folderName', 'key/documents');

      const res = await this.httpService.axiosRef.post(process.env.MINIO_URL, formData, {
        headers: {
          authorization,
          'content-type': 'multipart/form-data;',
        },
      });

      if (!res.data || !res.data.uploadedFiles || res.data.uploadedFiles.length === 0) {
        throw new Error('res    ' + res);
      }

      return await this.connectAccrualDocumentToBudget({
        url: res?.data?.uploadedFiles[0]?.url,
        name: res?.data?.uploadedFiles[0]?.name,
        budgetUid: budgetUid,
      });
    } catch (err) {
      console.error('PDF oluşturma / upload hatası:', err);
      throw err;
    }
  }

  async connectAccrualDocumentToBudget(input: AccrualDocumentInput) {
    try {
      return await this.BudgetModel.update({
        where: {
          uid: input?.budgetUid,
        },
        update: {
          AccrualDocument: [
            {
              create: [
                {
                  node: {
                    name: input?.name,
                    url: input?.url,
                  },
                },
              ],
            },
          ],
        },
      });
    } catch (e) {
      console.log('err', e);
      throw e;
    }
  }
}
