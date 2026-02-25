import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const spareRelationsForSearch = [
  {
    type: Neo4jLabelEnum.TYPE,
    relationName: 'BELONG_TO',
    labels: [Neo4jLabelEnum.TYPE],
    filters: { isDeleted: false },
  },
  {
    type: Neo4jLabelEnum.STRUCTURE,
    relationName: 'STORED_IN',
    labels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.STRUCTURE],
    filters: { isDeleted: false },
  },
];
