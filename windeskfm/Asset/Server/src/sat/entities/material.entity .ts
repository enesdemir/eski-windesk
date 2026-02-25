import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import { SatMaterialStatus } from 'src/common/const/sat.material.status.enum';
export class Material extends BaseGraphObject {
  className: string = Material.name;
  status =  SatMaterialStatus.OLUSTURULDU;
  // props = { material: '1000000031', plant: 1100, purGroup: 'D10', vendMat: '', acctasscat: '', itemCat: '' };
}
