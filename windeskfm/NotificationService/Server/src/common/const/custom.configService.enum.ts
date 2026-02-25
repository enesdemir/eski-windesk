


export enum CustomConfigServiceError {

  NODE_NOT_FOUND = 10000,
  WRONG_FILE_TYPE=10001,
  OTHER_MICROSERVICE_ERROR = 9503,
  NOT_UPLOADED_SUCCESFULLY=10002

}

export function other_microservice_errors(message) {
  return {
    message,
    code: CustomConfigServiceError.OTHER_MICROSERVICE_ERROR,
  };
}
