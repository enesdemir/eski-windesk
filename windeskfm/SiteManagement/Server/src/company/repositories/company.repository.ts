import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import { CompanyModelClass } from '../model/company.model';
import { CreateCompanyInput } from 'src/graphql/gql-types';

@Injectable()
export class CompanyRepository extends CompanyModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(company: CreateCompanyInput, header) {
    try {
      const createdCompany = await this.CompanyModel.create({
        input: [
          {
            VKN_TCKN: company.VKN_TCKN,
            commercialTitle: company.commercialTitle,
            businessAddress: company.businessAddress,
            taxOffice: company.taxOffice,
            mersisNumber: company.mersisNumber,
            chamberRegistrationNumber: company.chamberRegistrationNumber,
            tradeRegistryNumber: company.tradeRegistryNumber,
            companyType: company.companyType,
            phone: company.phone,
            email: company.email,

            ...(company.document
              ? {
                  Document: {
                    create: company.document.map((doc) => ({
                      node: { name: doc.name, url: doc.url },
                    })),
                  },
                }
              : {}),
          },
        ],
      });

      return createdCompany;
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
