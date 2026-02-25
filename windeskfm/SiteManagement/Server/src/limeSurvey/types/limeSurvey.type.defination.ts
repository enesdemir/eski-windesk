import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type LimeSurvey @node(labels: ["LimeSurvey"]) {
    gsid: String
    sid: String
    active: String
    startDate: LocalDateTime
    expires: LocalDateTime
    surveyls_title: String
    url: String
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
}



`;
