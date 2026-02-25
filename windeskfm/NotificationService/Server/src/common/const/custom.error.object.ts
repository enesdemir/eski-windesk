export function other_microservice_errors(message) {
  return {
    message,
    code: 9500,
  };
}