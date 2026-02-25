import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { catchError, map, firstValueFrom } from 'rxjs';

import { other_microservice_errors } from '../const/custom.error.object';
import { WrongIdProvided } from '../badRequestExceptions/bad.request.exception';
import { CustomAssetError } from '../const/custom.error.enum';
import * as http from 'http';
import * as https from 'https';

@Injectable()
export class HttpRequestHandler {
  constructor(private readonly httpService: HttpService) {}

  async get(url: string, headers) {
    try {
      const responsePronise = await this.httpService
        .get(url, {
          headers,httpAgent: new http.Agent({ keepAlive: true }),
          httpsAgent: new https.Agent({ keepAlive: true })
        })
        .pipe(
          catchError((error) => {
           // const { status, message } = error.response?.data;
           console.log(error);
           
            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          console.log(error);
          
          throw new HttpException({ message: error.response?.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async post(url: string, data, headers) {
    try {
      const responsePronise = await this.httpService
        .post(url, data, { headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            console.log(error);

            // const { status, message } = error.response?.data;

            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(
          map((response) => {
            return response.data;
          }),
        );

      const response = await firstValueFrom(responsePronise);

      return response;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async postForGetCookie(url: string, data, headers) {
    try {
      const responsePronise = await this.httpService
        .post(url, data, { headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            const { status, message } = error.response?.data;
            console.log(error);
            throw new HttpException(other_microservice_errors(message), 400);
          }),
        )
        .pipe(
          map((response) => {
            const setCookie = response.headers['set-cookie'];

            return { data: response.data, cookie: setCookie };
          }),
        );

      const response = await firstValueFrom(responsePronise);

      return response;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async patch(url: string, data, headers) {
    try {


      const responsePronise = await this.httpService
        .patch(url, data, { headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true })})
        .pipe(
          catchError((error) => {
            console.log(error);

            const { status, message } = error.response?.data;
            throw new HttpException(other_microservice_errors(message), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 9500 && code <= 9750) {

        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async delete(url: string, data, headers) {
    try {


      const responsePronise = await this.httpService
        .delete(url, { data,headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            console.log(error);

            const { status, message } = error.response?.data;
            throw new HttpException(other_microservice_errors(message), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 9500 && code <= 9750) {

        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
