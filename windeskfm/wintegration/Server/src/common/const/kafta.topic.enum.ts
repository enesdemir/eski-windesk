/**
 * Kafka Topic Enum
 */
export enum AssetTopics {
  ASSET_LOGGER = 'ASSET_LOGGER',
  ASSET_EXCEPTIONS = 'ASSET_EXCEPTIONS',
  ASSET_ERROR = 'ASSET_ERROR',
  ASSET_OPERATION = 'ASSET_OPERATION',
}


export enum WintegrationTopics {
  INTEGRATION_LOG_TOPIC="integrationLogListener",
  INTEGRATION_LOG_TOPIC_SIEMENS="integrationLogSiemensListener"
  }