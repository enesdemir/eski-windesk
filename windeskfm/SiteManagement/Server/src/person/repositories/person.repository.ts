import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { PersonModelClass } from '../model/person.model';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpService } from '@nestjs/axios';
import { CreatePeriodInput, CreatePersonInput } from 'src/graphql/gql-types';

@Injectable()
export class PersonRepository extends PersonModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async create(person: CreatePersonInput, header) {
    try {
      if (!header || !header.authorization) {
        throw new Error('Authorization header is required');
      }
      let response;

      let isExist = await this.httpService.axiosRef.post(
        process.env.VITE_API_USER + 'user/get/user/detail',
        {
          username: person.TCKN,
        },
        {
          headers: {
            Authorization: header.authorization,
            'content-type': 'application/json',
          },
          timeout: 50000,
        },
      );
      if (!isExist || !isExist.data || !isExist.data.length) {
        response = await this.httpService.axiosRef.post(
          process.env.VITE_API_USER + 'user/createUser',
          {
            username: person.TCKN,
            firstName: person.firstName,
            lastName: person.lastName,
            email: person.email,
            company: '',
            department: '',
            jobTitle: '',
            phone: '',
            newPassword: person.TCKN,
            tag: [],
            isActive: true,
            workSpaces: [],
          },
          {
            headers: {
              Authorization: header.authorization,
              'content-type': 'application/json',
            },
            timeout: 10000,
          },
        );
      }

      if (!person.periodUid) {
        throw new Error('Period UID is required to create a person.');
      }
      const res = await this.PersonModel.create({
        input: [
          {
            IBAN: person?.IBAN,
            email: person?.email,
            firstName: person?.firstName,
            lastName: person?.lastName,
            TCKN: person?.TCKN,
            notificationAddress: person?.notificationAddress,
            passportNo: person?.passportNo,
            residentialAddress: person?.residentialAddress,
            province: person?.province,
            profession: person?.profession,
            placeOfBirth: person?.placeOfBirth,
            phone: person?.phone,
            bloodType: person?.bloodType,
            dateOfBirth: person?.dateOfBirth,
            district: person?.district,
            education: person?.education,
            gender: person?.gender,
            emergencyContactFirstName: person?.emergencyContactFirstName,
            emergencyContactLastName: person?.emergencyContactLastName,
            emergencyContactPhone: person?.emergencyContactPhone,
            emergencyContactProfession: person?.emergencyContactProfession,
            emergencyContactRelation: person?.emergencyContactRelation,
            personType: person?.personType,
            user: {
              create: {
                node: {
                  userUid: isExist?.data[0]?.uid || response?.data?.uid || null,
                  userReferenceId: isExist?.data[0]?.referenceId || response?.data?.referenceId || null,
                  phone: person?.phone,
                  email: person?.email,
                  firstName: person?.firstName,
                  lastName: person?.lastName,
                  TCKN: person?.TCKN,
                },
              },
            },
            period: {
              connect: {
                where: {
                  node: {
                    uid: person?.periodUid,
                  },
                },
              },
            },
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
}
