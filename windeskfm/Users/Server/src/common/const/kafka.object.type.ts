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