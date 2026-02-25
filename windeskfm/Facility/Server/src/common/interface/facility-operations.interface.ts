// import { LabelsDto } from 'src/facility-structures/dto/asset.relation.dto';

export interface FacilityOperationsInterface<T> {
  create(data,header): any;
  finishOperation(data,header): any;
}
