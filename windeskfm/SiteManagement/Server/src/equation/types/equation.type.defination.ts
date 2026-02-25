import commonProps from '../../common/types/common.props.definition';
export default `#graphql

  type Equation  @node(labels: ["Equation"]) {
        ${commonProps}
    name: String
    equation: String
    isCanceled: Boolean
    isActive: Boolean
    minMaxMap: String # JSON string, you need to parse it in your application
    tanent: String

    formulaType: String
  }

`;
