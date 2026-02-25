import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type AlarmSetting @node(labels: ["AlarmSetting"]) {
    ${commonProps}
    emailFlag: Boolean
    smsFlag: Boolean
    notificationFlag: Boolean

    thresholdType: String

    emailUserUids: [String]
    smsUserUids: [String]
    notificationUserUids: [String]

    StockThreshold: [StockThreshold!]! @relationship(type: "HAS_SETTING", direction: IN)
}



`;
