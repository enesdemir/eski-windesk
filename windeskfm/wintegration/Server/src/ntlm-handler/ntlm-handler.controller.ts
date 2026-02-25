import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { NtlmHandlerService } from './ntlm-handler.service';
import { NtlmProxyRequestDto } from './dto/ntlm-proxy-request.dto';
import { Unprotected } from 'nest-keycloak-connect';

@Controller('ntlm-handler')
export class NtlmHandlerController {
  constructor(private readonly ntlmHandlerService: NtlmHandlerService) {}

  @Unprotected()
  @Post('proxy')
  async proxyRequest(@Body() proxyRequestDto: NtlmProxyRequestDto): Promise<any> {
    try {
      const response = await this.ntlmHandlerService.proxyRequest(
        proxyRequestDto.url,
        proxyRequestDto.method,
        proxyRequestDto.username,
        proxyRequestDto.password,
        proxyRequestDto.domain,
        proxyRequestDto.data,
        proxyRequestDto.headers,
      );

      return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
      };
    } catch (error) {
      throw new HttpException(
        {
          message: 'Failed to proxy NTLM request',
          error: error.message || 'Unknown error',
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
