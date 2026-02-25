import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from './neo4j.label.enum';

// export const createKafkaTopicArray = [

  
//   {
//     type: 'structure',
//     kafkaTopic: 'createStructureRelation',
//     relationNameForThisDatabase: RelationName.LOCATED_IN,
//     relationNameForTargetDatabase: RelationName.HAS,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

// export const updateKafkaTopicArray = [

//   {
//     type: 'structure',
//     kafkaTopic: 'updateStructureRelation',
//     relationNameForThisDatabase: RelationName.LOCATED_IN,
//     relationNameForTargetDatabase: RelationName.HAS,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

// export const virtualProps = [
//   'structure',
// ];

// export const spareVirtualProps = ['supplier', 'structure'];

// export const spareCreateKafkaTopicArray = [
//   {
//     type: 'supplier',
//     kafkaTopic: 'createContactRelation',
//     relationNameForThisDatabase: RelationName.SUPPLIER_OF,
//     relationNameForTargetDatabase: RelationName.SUPPLIER_OF,
//     url: 'CONTACT_URL',
//     labels: [Neo4jLabelEnum.CONTACT],
//     method: 'GET',
//     virtualPropertyField: 'email',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },

//   {
//     type: 'structure',
//     kafkaTopic: 'createStructureRelation',
//     relationNameForThisDatabase: RelationName.STORED_IN,
//     relationNameForTargetDatabase: RelationName.STORED_IN,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

// export const spareUpdateKafkaTopicArray = [
//   {
//     type: 'supplier',
//     kafkaTopic: 'updateContactRelation',
//     relationNameForThisDatabase: RelationName.SUPPLIER_OF,
//     relationNameForTargetDatabase: RelationName.SUPPLIER_OF,
//     url: 'CONTACT_URL',
//     labels: [Neo4jLabelEnum.CONTACT],
//     method: 'GET',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },

//   {
//     type: 'structure',
//     kafkaTopic: 'updateStructureRelation',
//     relationNameForThisDatabase: RelationName.STORED_IN,
//     relationNameForTargetDatabase: RelationName.STORED_IN,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

// export const resourceVirtualProps = ['structure'];

// export const resourceCreateKafkaTopicArray = [
//   {
//     type: 'structure',
//     kafkaTopic: 'createStructureRelation',
//     relationNameForThisDatabase: RelationName.STORED_IN,
//     relationNameForTargetDatabase: RelationName.STORED_IN,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

// export const resourceUpdateKafkaTopicArray = [
//   {
//     type: 'structure',
//     kafkaTopic: 'updateStructureRelation',
//     relationNameForThisDatabase: RelationName.STORED_IN,
//     relationNameForTargetDatabase: RelationName.STORED_IN,
//     url: 'STRUCTURE_URL',
//     labels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
//     method: 'POST',
//     virtualPropertyField: 'name',
//     virtualPropertyFieldForTargetDatabase: 'name',
//   },
// ];

export const userVirtualProps = ['userReferenceId'];

//user tarafı
export const userCreateKafkaTopicArray = [
  {
    type: 'userReferenceId',
    kafkaTopic: 'createWareHouseRelation',
    relationNameForThisDatabase: RelationName.WAREHOUSE_OFFICER,
    relationNameForTargetDatabase: RelationName.WAREHOUSE_OFFICER,
    url: 'USER_URL',
    labels: [Neo4jLabelEnum.USER],
    method: 'GET',
    virtualPropertyField: 'username',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];

export const userUpdateKafkaTopicArray = [
  {
    type: 'userReferenceId',
    kafkaTopic: 'updateWareHouseRelation',
    relationNameForThisDatabase: RelationName.WAREHOUSE_OFFICER,
    relationNameForTargetDatabase: RelationName.WAREHOUSE_OFFICER,
    url: 'USER_URL',
    labels: [Neo4jLabelEnum.USER],
    method: 'GET',
    virtualPropertyField: 'username',
    virtualPropertyFieldForTargetDatabase: 'name',
  },
];