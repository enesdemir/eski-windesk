import { Node } from "@/interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import { SourceModule } from "@/Enums/Common/common.enum";

interface GetWorkorderClassificationsParams {
  classificationLabel: string;
  code: string | string[];
}

interface SimplifiedNode {
  id: string;
  code: string;
}

const sortChildrenRecursively = (children: any[]) => {
  return children
    .sort((a: any, b: any) => a.sortID - b.sortID)
    .map((child: any) => {
      if (child.children && Array.isArray(child.children)) {
        child.children = sortChildrenRecursively(child.children);
      }
      return child;
    });
};

const fixNodes = (nodes: Node[]) => {
  if (!nodes || nodes.length === 0) {
    return;
  }
  for (let i of nodes) {
    if (i.children && i.children.length > 0) {
      fixNodes(i.children);
    }
    i.label = i.name;
  }
};

const findNodeByCode = (nodes: Node[], targetCode: string | string[]): Node[] => {
  const targetCodes = Array.isArray(targetCode) ? targetCode : [targetCode];
  const foundNodes: Node[] = [];

  const searchInNodes = (nodeList: Node[]) => {
    for (const node of nodeList) {
      if (node.code && targetCodes.includes(node.code)) {
        foundNodes.push(node);
      }
      if (node.children && node.children.length > 0) {
        searchInNodes(node.children);
      }
    }
  };

  searchInNodes(nodes);
  return foundNodes;
};

const getAllNodesWithChildren = (nodes: Node[]): Node[] => {
  const allNodes: Node[] = [];
  
  const collectNodes = (nodeList: Node[]) => {
    for (const node of nodeList) {
      allNodes.push(node);
      if (node.children && node.children.length > 0) {
        collectNodes(node.children);
      }
    }
  };
  
  collectNodes(nodes);
  return allNodes;
};

const getWorkorderClassificationsWithChildren = async ({ 
  classificationLabel, 
  code 
}: GetWorkorderClassificationsParams): Promise<SimplifiedNode[]> => {
  try {
    const response = await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel],
    });

    let data = JSON.parse(JSON.stringify(response?.data?.root?.children?.[0]?.children || []));
    
    data = sortChildrenRecursively(data);
  
    fixNodes(data);

    const matchingNodes = findNodeByCode(data, code);

    const allNodesWithChildren = getAllNodesWithChildren(matchingNodes);

    const simplifiedNodes: SimplifiedNode[] = allNodesWithChildren.map(node => ({
      id: node._id?.low || node.id || node.key || '',
      code: node.code || ''
    }));
    
    return simplifiedNodes;
  } catch (error) {
    console.error('Error fetching workorder classifications:', error);
    return [];
  }
};

export default getWorkorderClassificationsWithChildren;
