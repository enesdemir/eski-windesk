import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable } from '@nestjs/common';
import { catchError, map, firstValueFrom } from 'rxjs';
import { other_microservice_errors } from '../const/custom.error.object';

import * as http from 'http';
import * as https from 'https';

@Injectable()
export class HttpRequestHandler {
  constructor(private readonly httpService: HttpService) {}

  async get(url: string, headers) {
    try {
      const responsePronise = await this.httpService
        .get(url, { headers, httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            if (error.response?.message) {
              throw new HttpException(other_microservice_errors(error.response?.message), 400);
            }

            if (error.response?.data?.message) {
              throw new HttpException(other_microservice_errors(error.response?.data?.message), 400);
            }

            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async post(url: string, data, headers) {
    try {
      const responsePronise = await this.httpService
        .post(url, data, { headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            if (error.response?.message) {
              throw new HttpException(other_microservice_errors(error.response?.message), 400);
            }

            if (error.response?.data?.message) {
              throw new HttpException(other_microservice_errors(error.response?.data?.message), 400);
            }

            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async put(url: string, data, headers) {
    try {
      const responsePronise = await this.httpService
        .put(url, data, { headers,httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            if (error.response?.message) {
              throw new HttpException(other_microservice_errors(error.response?.message), 400);
            }

            if (error.response?.data?.message) {
              throw new HttpException(other_microservice_errors(error.response?.data?.message), 400);
            }

            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async delete(url: string, headers, data?) {
    try {
      const responsePronise = await this.httpService
        .delete(url, { data, headers, httpAgent: new http.Agent({ keepAlive: true }),
        httpsAgent: new https.Agent({ keepAlive: true }) })
        .pipe(
          catchError((error) => {
            if (error.response?.message) {
              throw new HttpException(other_microservice_errors(error.response?.message), 400);
            }

            if (error.response?.data?.message) {
              throw new HttpException(other_microservice_errors(error.response?.data?.message), 400);
            }

            throw new HttpException(other_microservice_errors(error), 400);
          }),
        )
        .pipe(map((response) => response.data));

      const response = await firstValueFrom(responsePronise);
      return response;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  get axios() {
    return this.httpService;
  }
}