import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpService } from '@nestjs/axios';
import { ExpenseModelClass } from '../model/expense.model';
import { CreateExpenseInput } from 'src/graphql/gql-types';

@Injectable()
export class ExpenseRepository extends ExpenseModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(expense: CreateExpenseInput, header) {
    try {
      const equationData = await this.EquationModel.find({
        where: { isDeleted: false, formulaType: expense.category },
      });

      if (!equationData || equationData.length === 0) {
        throw new Error('Equation not found for this category');
      }

      const equation = equationData[0].equation;
      const minMaxMap = JSON.parse(equationData[0].minMaxMap);

      // Validation için min-max kontrolü
      for (const [key, limits] of Object.entries(minMaxMap)) {
        if (expense[key] !== undefined && limits) {
          const { min, max } = limits as any;
          if (min !== null && expense[key] < min) {
            throw new Error(`${key} değeri minimum ${min} olmalıdır`);
          }
          if (max !== null && max !== 0 && expense[key] > max) {
            throw new Error(`${key} değeri maksimum ${max} olmalıdır`);
          }
        }
      }

      // Equation'ı hesapla
      const calculatedAmount = this.calculateEquation(equation, expense);

      //  switch (expense.category) {
      //   case '1':
      //     calculatedAmount = expense.commonAreaTotalPower * expense.unitPrice;
      //     break;
      //   case '2':
      //     calculatedAmount = expense.usageLimit * expense.numberOfCaretakerApartments * expense.unitPrice;
      //     break;
      //   case '3':
      //     calculatedAmount = expense.usageLimit * expense.numberOfCaretakerApartments * expense.unitPrice;
      //     break;
      //   case '4':
      //     calculatedAmount = expense.usageLimit * expense.unitPrice;
      //     break;
      //   case '5':
      //     calculatedAmount = expense.amount * expense.unitPrice;
      //     break;
      //   case '6':
      //     calculatedAmount =
      //       expense.estimatedFuelCost *
      //       (expense.totalLandscapeArea / 1000) *
      //       expense.estimatedFuelConsumption *
      //       expense.scheduledDay;
      //     break;
      //   case '7':
      //     calculatedAmount = expense.numberofApartments * expense.pestControlAndLandscapingMaintenance;
      //     break;
      //   case '8':
      //     calculatedAmount =
      //       (expense.totalLandscapeArea / 1000) *
      //       expense.waterRequirementforLandscapeArea *
      //       expense.scheduledDay *
      //       expense.unitPrice *
      //       expense.calculationRate;
      //     break;
      //   case '9':
      //     calculatedAmount = expense.numberofBlocks * expense.estimatedWaterConsumptionLimit * expense.unitPrice;
      //     break;
      //   case '10':
      //     calculatedAmount = expense.amountIncludingVAT;
      //     break;
      //   default:
      //     calculatedAmount = expense.amount * expense.totalCost;
      //     break;
      // }

      const res = await this.ExpenseModel.create({
        input: [
          {
            amount: expense.amount,
            dueDate: expense.dueDate,
            mainCategory: expense.mainCategory,
            budgetSubUid: expense.budgetSubUid,
            category: expense.category,
            totalCost: calculatedAmount,
            unitPrice: expense.unitPrice,
            commonAreaTotalPower: expense.commonAreaTotalPower,
            dailyPowerConsumption: expense.dailyPowerConsumption,
            priceIncreaseRate: expense.priceIncreaseRate,
            scheduledDay: expense.scheduledDay,
            description: expense.description,
            numberOfCaretakerApartments: expense.numberOfCaretakerApartments,
            vacantCaretakerApartments: expense.vacantCaretakerApartments,
            vacantCaretakerApartmentConsumptionPercentage: expense.vacantCaretakerApartmentConsumptionPercentage,
            monthsForFuelUsage: expense.monthsForFuelUsage,
            estimatedFuelCost: expense.estimatedFuelCost,
            totalLandscapeArea: expense.totalLandscapeArea,
            estimatedFuelConsumption: expense.estimatedFuelConsumption,
            numberofApartments: expense.numberofApartments,
            pestControlAndLandscapingMaintenance: expense.pestControlAndLandscapingMaintenance,
            waterRequirementforLandscapeArea: expense.waterRequirementforLandscapeArea,
            calculationRate: expense.calculationRate,
            numberofBlocks: expense.numberofBlocks,
            estimatedWaterConsumptionLimit: expense.estimatedWaterConsumptionLimit,
            costType: expense.costType,
            amountIncludingVAT: expense.amountIncludingVAT,
            usageLimit: expense.usageLimit,

            Budget: { connect: [{ where: { node: { uid: expense.budgetUid } } }] },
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

  private calculateEquation(equation: string, data: any): number {
    try {
      // LaTeX formatını JavaScript formatına dönüştür
      let jsEquation = equation;

      // \frac{numerator}{denominator} -> (numerator)/(denominator)
      jsEquation = jsEquation.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)');

      // Diğer LaTeX operatörleri için dönüşümler
      jsEquation = jsEquation.replace(/\\times/g, '*');
      jsEquation = jsEquation.replace(/\\div/g, '/');
      jsEquation = jsEquation.replace(/\\cdot/g, '*');

      // Equation içindeki değişkenleri tespit et
      const variables = jsEquation.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];

      // Function parametrelerini oluştur
      const params = variables.filter((v, i, arr) => arr.indexOf(v) === i);
      const values = params.map((param) => data[param] || 0);

      // Function oluştur ve çalıştır
      const fn = new Function(...params, `return ${jsEquation}`);
      const result = fn(...values);

      return Number(result.toFixed(2));
    } catch (error) {
      console.error('Equation calculation error:', error);
      throw new Error(`Formula could not be calculated: ${error.message}`);
    }
  }
}
