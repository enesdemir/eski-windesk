import { BaseGraphObject, BaseVirtualGraphObject } from 'src/common/baseobject/base.graph.object'

export class Employee extends BaseGraphObject {

}

export class VirtualUser extends BaseVirtualGraphObject {

}

export class CardEmployee extends BaseGraphObject {
    cardNumber:String
}