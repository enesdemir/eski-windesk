export function findLastElementWithText(targetText: any) {
  const root = document.getElementById("root");

  let lastElement = null;

  // Depth-first search traversal
  function dfs(node: any) {
    // Check if the node contains the target text
    if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim() === targetText) {
      lastElement = node.parentNode; // Update last element found
    }

    // Recursively traverse child nodes
    node.childNodes.forEach(dfs);
  }

  dfs(root); // Start DFS traversal from the root

  return lastElement;
}

// export default function addAttributeToRelatedText(targetText: any, attributes: string[]) {

//     const lastElement = findLastElementWithText(targetText) as unknown as HTMLElement;

//     console.log(lastElement.setAttribute("automated-test-id", "demotest-myworks"));

//     attributes.forEach((attribute) => {
//         lastElement.setAttribute("data-testid", attribute);
//     });
// }

interface TargetAttributePairInterface {
  targetText: any;
  attribute: string;
}

export default function addAttributeToRelatedText(targetAttributePair: TargetAttributePairInterface[]) {
  targetAttributePair.forEach((item: any) => {
    const lastElement = findLastElementWithText(item.targetText) as unknown as HTMLElement;

    if (lastElement) {
      lastElement.setAttribute("automated-test-id", item?.attribute || "");
    } else {
      console.error("No element found for targetText:", item.targetText);
    }
  });
}
