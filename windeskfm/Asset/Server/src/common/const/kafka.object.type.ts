import { StringSchema } from "joi";

export type CreateKafkaRelationObject = {
  referenceId: string;
  referenceLabel: string[];
  parentOfParentId: string;
  parentOfParentLabel: string[];
  parentId: string;
  parentLabel: string[];
  relationName: string;
  amount: number;
  url: string;
  trId?: string;
};
export type CreateKafkaRelationObjectExternalNode = {
  referenceId: string;
  referenceLabel: string[];
  parentOfParentId: string;
  parentOfParentLabel: string[];
  parentId: string;
  parentLabel: string[];
  externalNode: boolean,
  relationName: string;
  amount: number;
  url: string;
  trId?: string;
};
export type CreateKafkaObjectAmount = {
  referenceId: string;
  referenceLabel: string[];
  parentId: string;
  parentLabel: string[];
  url: string;
  relationName: string;
  virtualNodeLabels: string[];
  virtualPropertyFieldForTargetDatabase: string;
  name: string;
  amount?: number;
  trId?: string;
  reserved?: number;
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
  code?: string;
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
