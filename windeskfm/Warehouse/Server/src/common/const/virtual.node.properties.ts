import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from './neo4j.label.enum';

export const createKafkaTopicArray = [
  // {
  //   type: 'createdBy',
  //   kafkaTopic: 'createContactRelation',
  //   relationNameForThisDatabase: RelationName.CREATED_BY,
  //   relationNameForTargetDatabase: RelationName.CREATED_BY,
  //   url: 'CONTACT_URL',
  //   labels: [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.VIRTUAL],
  // },
  {
    type: 'createdBy',
    kafkaTopic: 'createUserRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'USER_URL',
    labels: [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
  },
  {
    type: 'formBy',
    kafkaTopic: 'createTypeTaskRelation',
    relationNameForThisDatabase: RelationName.FORM_BY,
    relationNameForTargetDatabase: RelationName.FORM_BY,
    url: 'WINFORM_URL',
    labels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
  },
];

export const updateKafkaTopicArray = [
  // {
  //   type: 'createdBy',
  //   kafkaTopic: 'updateContactRelation',
  //   relationNameForThisDatabase: RelationName.CREATED_BY,
  //   relationNameForTargetDatabase: RelationName.CREATED_BY,
  //   url: 'CONTACT_URL',
  // },
  {
    type: 'createdBy',
    kafkaTopic: 'updateUserRelation',
    relationNameForThisDatabase: RelationName.CREATED_BY,
    relationNameForTargetDatabase: RelationName.CREATED_BY,
    url: 'USER_URL',
  },
  {
    type: 'formBy',
    kafkaTopic: 'updateTypeTaskRelation',
    relationNameForThisDatabase: RelationName.FORM_BY,
    relationNameForTargetDatabase: RelationName.FORM_BY,
    url: 'WINFORM_URL',
  },
];

export const virtualProps = ['createdBy','formBy'];
