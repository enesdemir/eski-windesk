import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Warehouse @node(labels: ["Warehouse"]) {
    ${commonProps}
    code: String
    name: String
    type: String
    status: Boolean
    area: Float
    volume: Float
    openingTime: String
    closingTime: String
    description: String
    requestType: String
    Space: [VirtualSpace!]! @relationship(type: "PARENT_OF", direction: IN)
    Users: [VirtualUser!]! @relationship(type: "PARENT_OF", direction: IN)
    Assets: [VirtualAsset!]! @relationship(type: "PARENT_OF", direction: IN)
    WarehouseOperation: [WarehouseOperation!]! @relationship(type: "PARENT_OF", direction: IN)
    StockThreshold: [StockThreshold!]! @relationship(type: "PARENT_OF", direction: IN)
}
type VirtualSpace @node(labels: ["Space","Virtual"]) @mutation(operations: []) {
    ${commonProps}
    referenceId: String @unique
    Warehouse: [Warehouse!]! @relationship(type: "PARENT_OF", direction: OUT)
    WarehouseOperation: [WarehouseOperation!]! @relationship(type: "HAS", direction: OUT)
    Assets: [VirtualAsset!]! @relationship(type: "HAS", direction: OUT)
}
type VirtualUser @node(labels: ["User","Virtual"]) @mutation(operations: []) {
    ${commonProps}
    referenceId: String @unique

    Warehouse: [Warehouse!]! @relationship(type: "PARENT_OF", direction: OUT)
    WarehouseOperation: [WarehouseOperation!]! @relationship(type: "HAS", direction: OUT)
    Assets: [VirtualAsset!]! @relationship(type: "HAS", direction: OUT)

}
type VirtualAsset @node(labels: ["Asset","Virtual"]) @mutation(operations: []) {
    ${commonProps}
    referenceId: String 

    amount: Int
    LOT: String
    expireDate: LocalDateTime
    type: String
    serialNumber: String
    
    Warehouse: [Warehouse!]! @relationship(type: "PARENT_OF", direction: OUT)
    StockThreshold: [StockThreshold!]! @relationship(type: "PARENT_OF", direction: OUT)
    Users: [VirtualUser!]! @relationship(type: "HAS", direction: IN)
    Spaces: [VirtualSpace!]! @relationship(type: "HAS", direction: IN)
}

type WarehouseOperation @node(labels: ["WarehouseOperation"]) {
    ${commonProps}
    assetReferenceId: String
    assetType: String 
    assetLOT: String 
    assetSerialNumber: String
    assetExpiredDate: LocalDateTime 
    amount: Int
    description: String 
    name: String 
    tagNumber: String 
    isActive: Boolean 
    type: String 
    barCode: String 
    unit:String
    operationDate: LocalDateTime

    operationType: String
    warehouseUid: String
    fromWarehouseUid: String
    toWarehouseUid: String

    deliveryReason:String
    documentNo: String
    deliveryNoteNo: String
    purchaseRequestNo:String
    inventoryCountSlipNo: String

    delivererReferenceId:String
    deliveredByReferenceId:String

    spaceReferenceId:String


    supplierCompanyUID:String
    scrapReason:String

    Warehouse: [Warehouse!]! @relationship(type: "PARENT_OF", direction: OUT)
    Users: [VirtualUser!]! @relationship(type: "HAS", direction: IN)
    Spaces: [VirtualSpace!]! @relationship(type: "HAS", direction: IN)
    Documents: [Document!]! @relationship(type: "ATTACHED_DOCUMENTS", direction: OUT)
}

type StockThreshold @node(labels: ["StockThreshold"]) {
        ${commonProps}
        min: Int
        max: Int
        critic: Int
        alarm: Boolean
        Warehouse: [Warehouse!]! @relationship(type: "PARENT_OF", direction: OUT)
        Assets: [VirtualAsset!]! @relationship(type: "HAS", direction: OUT)
        AlarmSettings: [AlarmSetting!]! @relationship(type: "HAS_SETTING", direction: OUT)

}

type Document @node(labels: ["Document"]) {
    ${commonProps}
    url: String
    name: String
}
`;
