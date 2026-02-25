import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser } from 'nest-keycloak-connect';
import {
  Controller,
  Headers,
  Post,
  Body,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { WarehouseService } from '../services/warehouse.service';

@ApiTags('fileUpload')
@ApiBearerAuth('JWT-auth')
@Controller('warehouse')
export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  private extractErrorMessage(err: any, defaultMessage: string): string {
    // err.errors.message.response.data.message (Axios error)
    if (err?.errors?.message?.response?.data?.message) {
      return err.errors.message.response.data.message;
    }
    // err.errors.message (string)
    if (typeof err?.errors?.message === 'string') {
      return err.errors.message;
    }
    // err.message (standard Error)
    if (typeof err?.message === 'string') {
      return err.message;
    }
    // err is string
    if (typeof err === 'string') {
      return err;
    }
    return defaultMessage;
  }

  @Post('warehouseOperation')
  async receiveItemToWarehouse(
    @AuthenticatedUser() user,
    @Body() body,
    @Headers() headers,
  ) {
    try {
      headers['user'] = { id: user?.sub };
      const result = await this.warehouseService.warehouseOperation(
        body,
        headers,
      );
      return {
        data: result,
        success: true,
        message: 'Warehouse operation SUCCESS',
        statusCode: 200,
      };
    } catch (err) {
      console.log('err', err);
      const errorMessage = this.extractErrorMessage(
        err,
        'Warehouse operation FAILED',
      );
      throw new HttpException(
        {
          data: null,
          success: false,
          message: errorMessage,
          statusCode: HttpStatus.BAD_REQUEST,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
