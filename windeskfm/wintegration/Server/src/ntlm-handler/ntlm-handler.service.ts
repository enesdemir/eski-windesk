import { Injectable } from '@nestjs/common';
import { NtlmClient, NtlmCredentials, AxiosResponse } from '@node-ntlm/axios';

@Injectable()
export class NtlmHandlerService {
  async proxyRequest(
    url: string,
    method: string,
    username: string,
    password: string,
    domain?: string,
    data?: any,
    headers?: Record<string, string>,
  ): Promise<AxiosResponse> {
    const credentials: NtlmCredentials = {
      username,
      password,
      domain: domain || '', // Use empty string as default if no domain provided
    };

    const axiosInstance = NtlmClient(credentials);

    try {
      const response = await axiosInstance({
        method: method.toUpperCase() as any,
        url,
        data,
        headers,
      });
      return response;
    } catch (error) {
      throw error;
    }
  }
}
