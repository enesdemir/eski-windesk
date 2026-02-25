import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import { BudgetTreeModelClass } from '../model/budgetTree.model';

const exceljs = require('exceljs');

@Injectable()
export class BudgetTreeRepository extends BudgetTreeModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async createBudgetTreeViaExcel(file: Express.Multer.File[], body: { typeNo: string }): Promise<any> {
    try {
      const categoryBody = {
        typeNo: body.typeNo,
        typeName:
          (
            {
              '1': 'Dues',
              '2': 'Other',
              '3': 'Fuel',
              '4': 'Carry-overAndAdvanceEstablishment',
              '5': 'Advance-Establishment',
              '6': 'Advance-Investment',
            } as any
          )[body.typeNo] || 'Unknown',
      };

      let rows = [];
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(file[0].buffer);
      const firstSheet = workbook.worksheets[0];
      if (!firstSheet) throw new Error('No worksheet found');
      firstSheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        const rowData = row.values.slice(1);
        rows.push(rowData);
      });

      const result = {};

      for (const row of rows.slice(1)) {
        const [mainCategory, subCategory, subCategoryCode, item, itemCode, category] = row.map((v) =>
          v != null ? String(v).trim() : '',
        );

        if (!mainCategory || !subCategory || !item) continue;

        if (!result[mainCategory]) {
          result[mainCategory] = [];
        }

        let subCat = result[mainCategory].find((sc: any) => sc.name === subCategory);

        if (!subCat) {
          subCat = { name: subCategory, code: subCategoryCode, items: [] };
          result[mainCategory].push(subCat);
        }

        if (!subCat.items.some((i: any) => i.name === item)) {
          subCat.items.push({ name: item, category, code: itemCode });
        }
      }
      const [m2Folder, equalFolder] = await Promise.all([
        this.createBudgetTreeForM2Folder(result, categoryBody),
        this.createBudgetTreeForEqualFolder(result, categoryBody),
      ]);
      return { data: result, 'm2 Response': m2Folder, 'Equal Response': equalFolder };
    } catch (err) {
      console.error('Error ---> ', err);
      return { error: err };
    }
  }

  async createBudgetTreeForEqualFolder(jsonData, body) {
    try {
      let budgetClassification;
      let budgetClassificationUid;

      const isExistBudgetClassification = await this.BudgetTreeModel.find({
        where: {
          isDeleted: false,
          name: 'Eşit Paylı',
          typeNo: body?.typeNo,
          typeName: body?.typeName,
          //Site: { uid: body?.SiteUid },
        },
      });
      budgetClassificationUid = isExistBudgetClassification?.[0]?.uid;
      if (isExistBudgetClassification.length !== 0) {
        await this.BudgetTreeModel.update({
          where: {
            name: 'Eşit Paylı',
            typeNo: body.typeNo,
            typeName: body.typeName,
          },
          update: { isDeleted: true },
        });
        await this.BudgetMainModel.update({
          where: {
            BudgetTree_SOME: {
              name: 'Eşit Paylı',
              typeNo: body.typeNo,
              typeName: body.typeName,
            },
          },
          update: { isDeleted: true },
        });
        await this.BudgetSubModel.update({
          where: {
            BudgetMain_SOME: {
              BudgetTree_SOME: {
                name: 'Eşit Paylı',
                typeNo: body.typeNo,
                typeName: body.typeName,
              },
            },
          },
          update: { isDeleted: true },
        });
      }
      budgetClassification = await this.BudgetTreeModel.create({
        input: [
          {
            name: 'Eşit Paylı',
            autoCode: 'Equal',
            typeNo: body?.typeNo,
            typeName: body?.typeName,

            // Site: {
            //   connect: {
            //     where: {
            //       node: {
            //         uid: body?.SiteUid,
            //       },
            //     },
            //   },
            // },
          },
        ],
      });
      budgetClassificationUid = budgetClassification?.budgetTrees[0]?.uid;

      await Promise.all(
        (jsonData['Eşit Paylı'] || []).map(async (subCat) => {
          let budgetMainUid;
          const isExistBudgetMain = await this.BudgetMainModel.find({
            where: {
              isDeleted: false,
              name: subCat.name,
              BudgetTree_SOME: { uid: budgetClassificationUid },
            },
          });
          budgetMainUid = isExistBudgetMain?.[0]?.uid;
          if (isExistBudgetMain.length == 0) {
            const budgetMain = await this.BudgetMainModel.create({
              input: [
                {
                  name: subCat.name,
                  autoCode: subCat.code,
                  BudgetTree: {
                    connect: [{ where: { node: { uid: budgetClassificationUid } } }],
                  },
                },
              ],
            });
            budgetMainUid = budgetMain?.budgetMains[0]?.uid;
          }
          await Promise.all(
            subCat.items.map(async (item) => {
              const isExistBudgetSub = await this.BudgetSubModel.find({
                where: {
                  isDeleted: false,
                  name: item.name,
                  BudgetMain_SOME: { uid: budgetMainUid },
                },
              });
              if (isExistBudgetSub.length == 0) {
                await this.BudgetSubModel.create({
                  input: [
                    {
                      name: item.name,
                      autoCode: item.code,
                      category: item.category,
                      BudgetMain: {
                        connect: [{ where: { node: { uid: budgetMainUid } } }],
                      },
                    },
                  ],
                });
              }
            }),
          );
        }),
      );
    } catch (error) {
      console.error('Error ---> ', error);
      return {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async createBudgetTreeForM2Folder(jsonData, body) {
    try {
      let budgetClassificationUid;
      const isExistBudgetClassification = await this.BudgetTreeModel.find({
        where: {
          isDeleted: false,
          name: 'Metrekare Paylı',
          typeNo: body?.typeNo,
          typeName: body?.typeName,
          //Site: { uid: body?.SiteUid },
        },
      });
      budgetClassificationUid = isExistBudgetClassification?.[0]?.uid;

      if (isExistBudgetClassification.length !== 0) {
        await this.BudgetTreeModel.update({
          where: {
            name: 'Metrekare Paylı',
            typeNo: body.typeNo,
            typeName: body.typeName,
          },
          update: { isDeleted: true },
        });
        await this.BudgetMainModel.update({
          where: {
            BudgetTree_SOME: {
              name: 'Metrekare Paylı',
              typeNo: body.typeNo,
              typeName: body.typeName,
            },
          },
          update: { isDeleted: true },
        });
        await this.BudgetSubModel.update({
          where: {
            BudgetMain_SOME: {
              BudgetTree_SOME: {
                name: 'Metrekare Paylı',
                typeNo: body.typeNo,
                typeName: body.typeName,
              },
            },
          },
          update: { isDeleted: true },
        });
      }
      const budgetClassification = await this.BudgetTreeModel.create({
        input: [
          {
            name: 'Metrekare Paylı',
            autoCode: 'M2',
            typeNo: body?.typeNo,
            typeName: body?.typeName,

            // Site: {
            //   connect: {
            //     where: { node: { uid: body?.SiteUid } },
            //   },
            // },
          },
        ],
      });
      budgetClassificationUid = budgetClassification?.budgetTrees[0]?.uid;

      await Promise.all(
        (jsonData['Metrekare Paylı'] || []).map(async (subCat) => {
          let budgetMainUid;
          const isExistBudgetMain = await this.BudgetMainModel.find({
            where: {
              isDeleted: false,
              name: subCat.name,
              BudgetTree_SOME: { uid: budgetClassificationUid },
            },
          });
          budgetMainUid = isExistBudgetMain?.[0]?.uid;

          if (isExistBudgetMain.length == 0) {
            const budgetMain = await this.BudgetMainModel.create({
              input: [
                {
                  name: subCat.name,
                  autoCode: subCat.code,
                  BudgetTree: {
                    connect: [{ where: { node: { uid: budgetClassificationUid } } }],
                  },
                },
              ],
            });
            budgetMainUid = budgetMain?.budgetMains[0]?.uid;
          }

          await Promise.all(
            subCat.items.map(async (item) => {
              const isExistBudgetSub = await this.BudgetSubModel.find({
                where: {
                  isDeleted: false,
                  name: item.name,
                  autoCode: item.code,
                  BudgetMain_SOME: { uid: budgetMainUid },
                },
              });
              if (isExistBudgetSub.length == 0) {
                await this.BudgetSubModel.create({
                  input: [
                    {
                      name: item.name,
                      autoCode: item.code,
                      category: item.category,
                      BudgetMain: {
                        connect: [{ where: { node: { uid: budgetMainUid } } }],
                      },
                    },
                  ],
                });
              }
            }),
          );
        }),
      );
    } catch (error) {
      console.error('Error ---> ', error);
      return {
        errors: { message: error, success: false, statusCode: 0 },
      };
    }
  }
}
