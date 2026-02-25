import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from './neo4j.label.enum';

export const createKafkaTopicArray = [
  {
    type: 'createdBy',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'manufacturer',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.MANUFACTURED_BY,
    relationNameForTargetDatabase: RelationName.MANUFACTURED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'warrantyGuarantorLabor',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'warrantyGuarantorParts',
    kafkaTopic: 'createContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'space',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.LOCATED_IN,
    relationNameForTargetDatabase: RelationName.HAS,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
    method: 'POST',
    virtualPropertyField: 'name',
  },
];

export const updateKafkaTopicArray = [
  {
    type: 'createdBy',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'manufacturer',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.MANUFACTURED_BY,
    relationNameForTargetDatabase: RelationName.MANUFACTURED_BY,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'warrantyGuarantorLabor',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_LABOR,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'warrantyGuarantorParts',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    relationNameForTargetDatabase: RelationName.WARRANTY_GUARANTOR_PARTS,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'email',
  },
  {
    type: 'space',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.LOCATED_IN,
    relationNameForTargetDatabase: RelationName.HAS,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
    method: 'POST',
    virtualPropertyField: 'name',
  },
];

export const virtualProps = ['createdBy', 'manufacturer', 'warrantyGuarantorLabor', 'warrantyGuarantorParts', 'space'];

export const sapTypeVirtualProps = ['type'];

export const sapTypeCreateKafkaTopicArray = [
  {
    type: 'type',
    kafkaTopic: 'createTypeRelation',
    relationNameForThisDatabase: RelationName.TYPE_OF,
    relationNameForTargetDatabase: RelationName.TYPE_OF,
    url: 'TYPE_URL',
    labels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
    virtualPropertyField: 'name',
  },
];

export const spareUpdateKafkaTopicArray = [
  {
    type: 'supplier',
    kafkaTopic: 'updateContactRelation',
    relationNameForThisDatabase: RelationName.SUPPLIER_OF,
    relationNameForTargetDatabase: RelationName.SUPPLIER_OF,
    url: 'CONTACT_URL',
    labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
    method: 'GET',
  },

  {
    type: 'space',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
    method: 'POST',
  },
];

export const typeVirtualProps = ['type'];

export const typeCreateKafkaTopicArray = [
  {
    type: 'type',
    kafkaTopic: 'createTypeRelation',
    relationNameForThisDatabase: RelationName.WD_RELATION,
    relationNameForTargetDatabase: RelationName.WD_RELATION,
    url: 'TYPE_URL',
    labels: [Neo4jLabelEnum.TYPE],
    method: 'GET',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'type_code',
  },
];

export const spareVirtualProps = ['spare'];

export const spareCreateKafkaTopicArray = [
  {
    type: 'spare',
    kafkaTopic: 'createSpareRelation',
    relationNameForThisDatabase: RelationName.SP_RELATION,
    relationNameForTargetDatabase: RelationName.SP_RELATION,
    url: 'SPARE_URL',
    labels: [Neo4jLabelEnum.SPARE],
    method: 'GET',
    virtualPropertyField: 'name',
    virtualPropertyFieldForTargetDatabase: 'type_code',
  },
];

// export const resourceUpdateKafkaTopicArray = [
//   {
//     type: 'space',
//     kafkaTopic: 'updateStructureRelation',
//     relationNameForThisDatabase: RelationName.STORED_IN,
//     relationNameForTargetDatabase: RelationName.STORED_IN,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
//     method: 'POST',
//   },
// ];

export const resourceVirtualProps = ['space'];

export const resourceCreateKafkaTopicArray = [
  {
    type: 'space',
    kafkaTopic: 'createStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
    method: 'POST',
    virtualPropertyField: 'name',
  },
];

export const resourceUpdateKafkaTopicArray = [
  {
    type: 'space',
    kafkaTopic: 'updateStructureRelation',
    relationNameForThisDatabase: RelationName.STORED_IN,
    relationNameForTargetDatabase: RelationName.STORED_IN,
    url: 'STRUCTURE_URL',
    labels: [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
    method: 'POST',
  },
];
