import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Public, Resource } from 'nest-keycloak-connect';
import { WarehouseService } from './services/warehouse.service';
import { GraphQLError } from 'graphql';
import {
  CreateWarehouseInput,
  DeleteWarehouseInput,
  StockThresholdInput,
  UpdateWarehouseInput,
  WarehouseOperationInput,
} from 'src/graphql/gql-types';

@Resolver()
export class WarehouseResolver {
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

  @Resource('Warehouse')
  @Public()
  @Mutation('warehouseOperation')
  async warehouseOperation(
    @Args('input') input: WarehouseOperationInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.warehouseService.warehouseOperation(
        input,
        headers,
      );
      const returnValues = {
        data: result,
        success: true,
        message: 'Warehouse operation SUCCESS',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(err, 'Warehouse operation FAILED'),
        statusCode: -1,
      };
    }
  }

  @Resource('Warehouse')
  @Public()
  @Mutation('createWarehouse')
  async createWarehouse(
    @Args('input') input: CreateWarehouseInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.warehouseService.createWarehouse(
        input,
        headers,
      );
      const returnValues = {
        data: result.warehouses[0],
        success: true,
        message: 'Warehouse created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(err, 'Warehouse creation FAILED'),
        statusCode: -1,
      };
    }
  }
  @Resource('Warehouse')
  @Public()
  @Mutation('updateWarehouse')
  async updateWarehouse(
    @Args('input') input: UpdateWarehouseInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.warehouseService.updateWarehouse(
        input,
        headers,
      );
      const returnValues = {
        data: result.warehouses[0],
        success: true,
        message: 'Warehouse updated successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(err, 'Warehouse update FAILED'),
        statusCode: -1,
      };
    }
  }
  @Resource('Warehouse')
  @Public()
  @Mutation('deleteWarehouse')
  async deleteWarehouse(
    @Args('input') input: DeleteWarehouseInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.warehouseService.deleteWarehouse(
        input,
        headers,
      );
      const returnValues = {
        data: result.warehouses[0],
        success: true,
        message: 'Warehouse deleted successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(err, 'Warehouse deletion FAILED'),
        statusCode: -1,
      };
    }
  }
  @Resource('Warehouse')
  @Public()
  @Mutation('StockThreshold')
  async createStockThreshold(
    @Args('input') input: StockThresholdInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.warehouseService.createStockThreshold(
        input,
        headers,
      );
      const returnValues = {
        data: result.stockThresholds[0],
        success: true,
        message: 'StockThresholds successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(
          err,
          'StockThreshold creation FAILED',
        ),
        statusCode: -1,
      };
    }
  }
}
