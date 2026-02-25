import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export interface GetRelatedNodesArgs {
  sourceNodeId?: string;
  sourceNodeLabels: Neo4jLabelEnum[];
  targetNodeLabels: Neo4jLabelEnum[];
  relationLabel: RelationName;
  isReverseQuery: boolean = false;
  isSourceNodeIdAReference: boolean = false;
}

export interface RelatedNodesData {
  relationships: any;
  nodes: any;
}

export interface DeleteNodeArgs {
  id: string;
  labels: string[];
}
