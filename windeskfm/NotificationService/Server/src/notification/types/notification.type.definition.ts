import commonPropsDefinition from '../../common/types/common.props.definition';

export default `#graphql

type DeviceMain {
    ${commonPropsDefinition}
    Device: [Device!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type Device {
    ${commonPropsDefinition}
    device_model: String
    device_brand: String
    device_ip: String
    device_os: String
    device_os_version: String
    app_version: String
    push_token: String @unique
    User: [VirtualUser!]! @relationship(type: "DEVICE_OF", direction: IN, properties: "ParentOfProperties")
    DeviceMain: DeviceMain @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
    `;
