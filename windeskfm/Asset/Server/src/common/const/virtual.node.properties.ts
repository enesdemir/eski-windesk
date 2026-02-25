import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from './neo4j.label.enum';

export const createKafkaTopicArray = [
  {
    type: 'createdBy',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'manufacturer',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.MANUFACTURED_BY,
    relationNameForTargetDatabase: RelationName.MANUFACTURED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'warrantyGuarantorLabor',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'warrantyGuarantorParts',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'structure',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.LOCATED_IN,
    relationNameForTargetDatabase: RelationName.HAS,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const updateKafkaTopicArray = [
  {
    type: 'createdBy',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'manufacturer',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.MANUFACTURED_BY,
    relationNameForTargetDatabase: RelationName.MANUFACTURED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'warrantyGuarantorLabor',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'warrantyGuarantorParts',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
  {
    type: 'structure',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.LOCATED_IN,
    relationNameForTargetDatabase: RelationName.HAS,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const virtualProps = [
  'createdBy',
  'manufacturer',
  'warrantyGuarantorLabor',
  'warrantyGuarantorParts',
  'structure',
];

export const spareVirtualProps = ['supplier', 'structure'];

export const spareCreateKafkaTopicArray = [
  {
    type: 'supplier',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.SUPPLIER_OF,
    relationNameForTargetDatabase: RelationName.SUPPLIER_OF,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'email',
    virtualPropertyFieldForTargetDatabase: 'name',
  },

  {
    type: 'structure',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const spareUpdateKafkaTopicArray = [
  {
    type: 'supplier',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.SUPPLIER_OF,
    relationNameForTargetDatabase: RelationName.SUPPLIER_OF,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT],
    method: 'GET',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },

  {
    type: 'structure',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const resourceVirtualProps = ['structure'];

export const resourceCreateKafkaTopicArray = [
  {
    type: 'structure',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const resourceUpdateKafkaTopicArray = [
  {
    type: 'structure',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const userVirtualProps = ['referenceId', 'username'];

export const userCreateKafkaTopicArray = [
  {
    type: 'user',
    kafkaTopic: 'createUserRelation',
    relationNameForThisDatabase: RelationName.PARENT_OF,
    relationNameForTargetDatabase: RelationName.MEMBER,
    url: 'USER_URL',
    labels: [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WORKSPACE],
    method: 'GET',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

// export const workSpaceGroupVirtualProps=['referenceId']

// export const workSpaceGroupCreateKafkaTopicArray = [
//   {
//     type: 'work',
//     kafkaTopic: 'createWorkSpaceGroupRelation',
//     relationNameForThisDatabase: RelationName.PARENT_OF,
//     relationNameForTargetDatabase: RelationName.MEMBER,
//     url: 'USER_URL',
//     labels: [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL,Neo4jLabelEnum.WORKSPACE],
//     method: 'GET',
//     virtualPropertyField: 'name',
//   },
// ];


export const consumptionVirtualProps = ['structure'];

export const consumptionCreateKafkaTopicArray = [
  {
    type: 'structure',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
    method: 'POST',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

