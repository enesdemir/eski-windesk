export interface BaseLogDocument {
  timestamp: Date;
  status: string;
  error?: string;
}

export enum StatusNameEnum {
  SUCCESS = 'success',
  FAILED = 'failed',
  DELIVERED = 'delivered',
}

export interface WebLogDocument extends BaseLogDocument {
  taskId: string;
  url:string;
}



export interface EmailLogDocument extends BaseLogDocument {
  to: string[];
  from: string;
  provider: string;
  templateKey?: string;
  subject?: string;
  templateName?: string;
  replacements?: object;
  transactionId?: string;
  realm?: string;
}

export interface PushLogDocument extends BaseLogDocument {
  deviceToken?: string;
  app_version?: string;
  device_brand?: string;
  device_id?: string;
  device_ip?: string;
  device_model?: string;
  device_os?: string;
  device_os_version?: string;
  current_activity?: string;
  connected_ssid?: string;
  recipient?:string
  title:String
  description:String
  operationType?:String
}