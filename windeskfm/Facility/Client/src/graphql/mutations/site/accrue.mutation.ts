import gql from "graphql-tag";

export const GENERATE_ACCRUAL = gql`
  mutation GenerateAccrual($input: AccrualInput) @api(name: site) {
    generateAccrual(input: $input) {
      message
    }
  }
`;
export const GENERATE_ACCRUAL_PDF = gql`
  mutation GenerateAccrualPDF($input: AccrualPDFInput) @api(name: site) {
    generateAccrualPDF(input: $input) {
      message
    }
  }
`;
