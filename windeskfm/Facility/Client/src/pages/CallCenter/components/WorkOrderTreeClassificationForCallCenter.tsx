import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Node } from "@/interfaces/node";
import WorkOrderClassificationService from "@/services/workorderclassifications";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import { SourceModule } from "@/Enums/Common/common.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  fieldLabel?: string;
  name: string;
  placeholder: string;
  setCode?: any;
  data?: any;
  classificationLabel: string;
  className?: string;
  required?: string;
  onlyLeafSelect?: boolean;
  disabled?: boolean;
  moduleType?: string;
  sourceModule?: string;
  setSelectedTreeItem?: (node: any) => void; // Callback to set selected tree item
}

const WorkOrderTreeClassificationForCallCenter = ({
  fieldLabel,
  placeholder,
  setCode,
  data,
  classificationLabel,
  className,
  required,
  onlyLeafSelect,
  disabled,
  moduleType,
  sourceModule,
  setSelectedTreeItem,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [classifationData, setClassificationData] = useState<Node[]>([]);
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedPath, setSelectedPath] = useState("");

  const onlyLeafIssueRequestType = useFeatureFlag("only_leaf_issue_request_type_selection");
  const onlyLeafFaultRequestType = useFeatureFlag("only_leaf_fault_request_type_selection");
  const onlyLeafAdditionalSupportRequestType = useFeatureFlag("only_leaf_additional_support_request_type_selection");
  const onlyLeafRootCause = useFeatureFlag("only_leaf_root_cause_selection");

  const isOnlyLeafSelectionRequired = () => {
    switch (classificationLabel) {
      case "IssueRequestType":
        return onlyLeafIssueRequestType;
      case "RequestType":
        return onlyLeafFaultRequestType;
      case "AdditionalSupportRequestType":
        return onlyLeafAdditionalSupportRequestType;
      case "RootCause":
        return onlyLeafRootCause;
      default:
        return false; // Default: allow all levels
    }
  };

  useEffect(() => {
    getClassification();
  }, [
    classificationLabel,
    onlyLeafIssueRequestType,
    onlyLeafFaultRequestType,
    onlyLeafAdditionalSupportRequestType,
    onlyLeafRootCause,
  ]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }

    const onlyLeafRequired = isOnlyLeafSelectionRequired();

    for (let i of nodes) {
      if (i.children && i.children.length > 0) {
        fixNodes(i.children);

        if (onlyLeafRequired) {
          i.selectable = false;
        }
      }
      i.label = i.name;
    }
  };

  useEffect(() => {
    if (data) {
      setSelectedKey(data);
      const path = findPathByKey(classifationData, data).join(" >> ");
      setSelectedPath(path);
    }
  }, [data, classifationData]);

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
  const normalizeText = (text: string) => {
    // for Turkish characters, please don't change this function :)
    return text
      .toLowerCase()
      .replace(/i̇/g, "i")
      .replace(/İ/g, "i")
      .replace(/ı/g, "i")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c");
  };

  function filterTreeByCode(nodes: Node[], codesToFind: Set<string>): Node[] {
    const result: Node[] = [];
    for (const node of nodes) {
      // If this is a top-level node and its code matches, include it with all its children
      if (node.code && codesToFind.has(node.code)) {
        // Include the target node with all its children
        result.push(node);
        continue;
      }

      // For non-matching nodes, check their children
      if (node.children && node.children.length > 0) {
        const filteredChildren = filterTreeByCode(node.children, codesToFind);
        if (filteredChildren.length > 0) {
          const parentNode = { ...node, children: filteredChildren };
          result.push(parentNode);
        }
      }
    }
    return result;
  }

  const getClassification = async () => {
    await WorkOrderClassificationService.findSelectedClassification({
      label: [classificationLabel],
    }).then((res) => {
      let temp;
      if (
        (env.VITE_API_CUSTOMER_CODE === Customers.DEMO || env.VITE_API_CUSTOMER_CODE === Customers.AlHakeem) &&
        moduleType === "endUser"
      ) {
        //if client is demo or alhakeem and user is endUser only first level of tree is shown
        temp = res?.data?.root?.children?.[0]?.children?.map((child: any) => {
          const { children, ...rest } = child;
          return rest;
        });
      } else {
        temp = JSON.parse(JSON.stringify(res?.data?.root?.children?.[0]?.children || []));
      }
      temp = sortChildrenRecursively(temp);
      fixNodes(temp);

      setClassificationData(temp);
    });
  };

  const handleSelectionChange = (e: any) => {
    setSelectedKey(e.value);
    const path = findPathByKey(classifationData, e.value).join(" >> ");
    setSelectedPath(path);
  };

  const findPathByKey: any = (nodes: any, key: any, path = []) => {
    for (const node of nodes) {
      const newPath = [...path, node.label];
      if (node.key === key) {
        return newPath;
      }
      if (node.children) {
        const result = findPathByKey(node.children, key, newPath);
        if (result.length) return result;
      }
    }
    return [];
  };

  return (
    <>
      {fieldLabel && (
        <h5 className={className} style={{ marginBottom: "0.5em" }}>
          {t(fieldLabel)}
        </h5>
      )}

      <TreeSelect
        value={selectedKey}
        options={classifationData}
        onNodeSelect={(e: any) => {
          // Path bilgisini hesapla
          const path = findPathByKey(classifationData, e.node.key).join(" >> ");
          // Seçilen node'a path bilgisini de ekle
          const nodeWithPath = {
            ...e.node,
            selectedPath: path,
          };
          setSelectedTreeItem && setSelectedTreeItem(nodeWithPath);
        }}
        onChange={(e) => {
          handleSelectionChange(e);
        }}
        filter
        placeholder={t(placeholder)}
        style={{ width: "100%" }}
        className={required}
        valueTemplate={() => selectedPath || t(placeholder)}
        disabled={disabled}
      />
    </>
  );
};

export default WorkOrderTreeClassificationForCallCenter;
