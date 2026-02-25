import { CheckItemModel, CheckItemValueModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

export interface CheckItemsInterface<T> {
  /**
   * Create method  for Repository
   */
  CheckItemModel: CheckItemModel;
  CheckItemValueModel: CheckItemValueModel;

  create(data: T | any, header): any;

  update(id: string, data: T | any, header);
  delete(id: string, header);
  find(id: string, header);
}
