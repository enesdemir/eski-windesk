import { Injectable } from "@nestjs/common";
import { SlaInterface } from "src/common/interface/sla.interface";
import { OgmService } from "src/ogm/ogm.service";
import { Sla } from "./entities/sla.entity";
import { SlaModelClass } from "./model/sla.model";

@Injectable()
export class SlaRepository extends SlaModelClass implements SlaInterface<Sla>  {

  constructor(
    protected readonly ogmService: OgmService,
  ) {super(ogmService);
     }
  
     async addExtendedTimeNodeToSubSlaNode(header, currentSla,newExtendedTimeNodeId) {
      try {
         
         await this.subSlaModel.update({
          where: {id: +currentSla},
          connect:{
            subSlaExtendedTime:[{
              where: {node: {id: +newExtendedTimeNodeId}
             },
             edge: {isDeleted: false, isCanceled: false}               
            }]
          }
         })
  
      }
      catch (error) {
        throw error;
      }  
     }
  


}
