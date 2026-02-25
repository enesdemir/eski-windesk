import { LabelsDto } from 'src/facility-structures/dto/asset.relation.dto';

export interface FacilityInterface<T> {
  update(
    key: string,
    data: T | any,
    realm: string,
    label: string[],
    language: string,
    authorization?: any,
    files?: any,
  ): any;
  create(
    key: string,
    data: T | any,
    realm: string,
    language: string,
    authorization?: any,
    files?: any,
    siteKey?: string,
  ): any;

  getKey(buildingName: string[]): any;
  createSapStructure(
    key: string,
    data: T | any,
    realm: string,
    language: string,
    authorization?: any,
    files?: any,
  ): any;
  updateSapStructure(
    key: string,
    data: T | any,
    realm: string,
    label: string[],
    language: string,
    authorization?: any,
    files?: any,
  ): any;
  findOneNodeByKey(key: string, labelsDto: LabelsDto, realm: string, language: string): any;
  findOneNodeById(id: string, label: string[], realm: string, language: string): any;
  delete(id: string, realm: string, label: string[], language: string): any;
  changeNodeBranch(
    id: string,
    target_parent_id: string,
    label: string[],
    label_target: string[],
    realm: string,
    language: string,
  ): any;
  //findOneFirstLevelByRealm(label: string, realm: string, language: string): any;
  findChildrenByFacilityTypeNode(language: string, realm: string, typename: string): any;
  addPlanToFloor(key: string, realm: string, language: string): any;
  findOneNodeByIdThin(id: string, label: string[], realm: string, language: string): any;
}
