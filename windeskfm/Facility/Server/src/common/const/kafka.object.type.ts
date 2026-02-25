export type CreateKafkaObjectWithTrId = {
  referenceId: string;
  referenceLabel: string[];
  parentId: string;
  parentLabel: string[];
  url: string;
  urlType: string,
  relationName: string;
  virtualNodeLabels: string[];
  virtualPropertyFieldForTargetDatabase: string;
  name: string;
  amount: number;
  reserved: number;
  trId?: string;
  
};

export type CreateKafkaObject = {
  referenceId: string;
  referenceLabel: string[];
  parentId: string;
  parentLabel: string[];
  url: string;
  relationName: string;
  virtualNodeLabels: string[];
  virtualPropertyFieldForTargetDatabase: string;
  name: string;
  trId?: string;
};

export type UpdateKafkaObject = {
  referenceId: string;
  exParentId: string;
  newParentId: string;
  exParentLabel: string[];
  newParentLabel: string[];
  url: string;
  relationName: string;
  virtualNodeLabels: string[];
  trId?: string;
};

export type UpdateKafka = {
  kafkaTopic: string;
  relationNameForThisDatabase: string;
  relationNameForTargetDatabase: string;
  url: string;
  newParentId: string;
};

export type CreateKafka = {
  type: string;
  kafkaTopic: string;
  referenceId: string;
  referenceLabel: string[];
  parentId: string;
  parentLabel: string[];
  url: string;
  relationNameForThisDatabase: string;
  relationNameForTargetDatabase: string;
  labels: string[];
  virtualPropertyField: string;
  urlType: string;
  virtualPropertyFieldForTargetDatabase: string;
  name: string;
};

export type kafkaTopicArrayType = {
  type: string;
  kafkaTopic: string;
  relationNameForThisDatabase: string;
  relationNameForTargetDatabase: string;
  url: string;
  labels: string[];
  method: string;
};
