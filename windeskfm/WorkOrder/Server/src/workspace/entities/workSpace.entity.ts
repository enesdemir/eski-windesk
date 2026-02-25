import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from "src/common/baseobject/base.workorder.object";


export class WorkSpace extends BaseWorkOrderObjectOgm{

    name: string;
    nodeType:string;
    category:string;
    isArchived=false;
    timezone:string;
    // isPinned= false;
    // isDefault= false;

}