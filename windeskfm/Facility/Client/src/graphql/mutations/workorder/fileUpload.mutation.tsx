import gql from "graphql-tag";

export const FILE_UPLOAD = gql`
  mutation UploadFile($fileUploadMetaInput: FileUploadMetaInput, $files: [Upload!])  @api(name: workspace) {
    uploadFile(fileUploadMetaInput: $fileUploadMetaInput, files: $files) {
      message

      status
    }
  }
`;
