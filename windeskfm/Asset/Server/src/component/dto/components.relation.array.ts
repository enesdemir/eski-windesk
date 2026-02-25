import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const componentRelationsForSearch = [
  {
    type: Neo4jLabelEnum.TYPE,
    relationName: 'PARENT_OF',
    labels: [Neo4jLabelEnum.TYPE],
    filters: { isDeleted: false },
  },
  {
    type: Neo4jLabelEnum.STRUCTURE,
    relationName: 'LOCATED_IN',
    labels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.STRUCTURE],
    filters: { isDeleted: false },
  },
];
