import { CheckListModel, CheckListValueModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

export interface CheckListsInterface<T> {
  //models
  CheckListModel: CheckListModel;
  CheckListValueModel: CheckListValueModel;
  /**
   * Create method  for Repository
   */
  create(data: T | any, header): any;

  create(data: T | any, header): any;

  update(id: string, data: T | any, header);

  delete(id: string, header);

  addRelation(
    mainNodeInfo: { mainNodeId: string; mainNodeLabel: string[]; mainNodeProps },
    idArray,
    nodeArrayProps,
    relationName: string,
    relationProperties,
    header,
  ): any;

  updateRelation(
    mainNodeInfo: { mainNodeId: string; mainNodeLabel: string[]; mainNodeProps },
    idArray,
    nodeArrayProps,
    relationName: string,
    relationProperties,
    updateRelationProperties,
    header,
  ): any;

  getCheckItems(id: string, header): any;

  // ComponentVirtualTaskModel;
  // FacilityStructureVirtualTaskModel;

}
