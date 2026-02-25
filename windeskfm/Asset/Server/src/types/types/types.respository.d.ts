import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';

export interface GetRelatedNodesArgs {
  sourceNodeId: string;
  sourceNodeLabels: Neo4jLabelEnum[];
  targetNodeLabels: Neo4jLabelEnum[];
  relationLabel: RelationName;
}

export interface GetRelatedNodesBatchArgs {
  sourceNodeIds: string[];
  sourceNodeLabels: Neo4jLabelEnum[];
  targetNodeLabels: Neo4jLabelEnum[];
  relationLabel: RelationName;
  userLanguage?: string;
}

export interface RelatedNodesData {
  relationships: any;
  nodes: any;
}
