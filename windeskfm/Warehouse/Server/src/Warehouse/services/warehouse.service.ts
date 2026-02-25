import { Injectable } from '@nestjs/common';
import {
  CreateWarehouseInput,
  DeleteWarehouseInput,
  StockThresholdInput,
  UpdateWarehouseInput,
  WarehouseOperationInput,
} from 'src/graphql/gql-types';
import { WarehouseRepository } from '../repositories/warehouse.repositories';
@Injectable()
export class WarehouseService {
  constructor(private readonly warehouseRepository: WarehouseRepository) {}

  async warehouseOperation(input: WarehouseOperationInput, headers) {
    return await this.warehouseRepository.warehouseOperation(input, headers);
  }
  async createWarehouse(input: CreateWarehouseInput, headers) {
    return await this.warehouseRepository.createWarehouse(input, headers);
  }
  async updateWarehouse(input: UpdateWarehouseInput, headers) {
    return await this.warehouseRepository.updateWarehouse(input, headers);
  }
  async deleteWarehouse(input: DeleteWarehouseInput, headers) {
    return await this.warehouseRepository.deleteWarehouse(input, headers);
  }
  async createStockThreshold(input: StockThresholdInput, headers) {
    return await this.warehouseRepository.createStockThreshold(input, headers);
  }
}
